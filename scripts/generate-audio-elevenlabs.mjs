#!/usr/bin/env node
/**
 * Generate voice lines and sound effects via ElevenLabs REST API (native fetch, zero SDK bloat),
 * and optionally route institutional PA speech through local ffmpeg bandpass + reverb DSP.
 * Supports --dry-run and --only <id>. Reads ELEVENLABS_API_KEY strictly from environment.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const onlyIdx = args.indexOf('--only');
const ONLY_ID = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

const manifest = JSON.parse(readFileSync(resolve(ROOT, 'assets/manifest.json'), 'utf8'));
const targets = ONLY_ID
  ? manifest.audio.filter((item) => item.id === ONLY_ID)
  : manifest.audio;

if (targets.length === 0) {
  console.error(`No matching audio entries found${ONLY_ID ? ` for --only ${ONLY_ID}` : ''}.`);
  process.exit(1);
}

const PA_FILTER =
  'highpass=f=300,lowpass=f=3200,acompressor=threshold=-18dB:ratio=4,aecho=0.8:0.7:45:0.25';

async function fetchWithRetry(url, init, attempt = 0) {
  const response = await fetch(url, init);
  if (response.status === 429 && attempt < 3) {
    const retryAfter = Number(response.headers.get('retry-after') || 2);
    await new Promise((r) => setTimeout(r, retryAfter * 1000 * (attempt + 1)));
    return fetchWithRetry(url, init, attempt + 1);
  }
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`ElevenLabs HTTP ${response.status}: ${body}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

function applyPaFilter(rawFile, outFile) {
  const res = spawnSync(
    'ffmpeg',
    ['-y', '-i', rawFile, '-af', PA_FILTER, '-b:a', '128k', outFile],
    { stdio: 'pipe', encoding: 'utf8' },
  );
  if (res.status !== 0) {
    throw new Error(`ffmpeg PA filter failed: ${res.stderr}`);
  }
}

async function run() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!DRY_RUN && !apiKey) {
    console.error('Missing ELEVENLABS_API_KEY environment variable.');
    process.exit(1);
  }

  for (const clip of targets) {
    const outPath = resolve(ROOT, clip.outputPath);
    const rawPath = clip.rawPath ? resolve(ROOT, clip.rawPath) : outPath;

    if (DRY_RUN) {
      if (clip.kind === 'tts') {
        console.log(
          `[dry-run] ElevenLabs TTS (${clip.modelId}, voice=${clip.voiceId}, paFilter=${Boolean(clip.paFilter)}) -> ${clip.outputPath}`,
        );
      } else {
        console.log(
          `[dry-run] ElevenLabs SFX (${clip.durationSeconds}s, influence=${clip.promptInfluence}) -> ${clip.outputPath}`,
        );
      }
      continue;
    }

    mkdirSync(dirname(outPath), { recursive: true });
    mkdirSync(dirname(rawPath), { recursive: true });

    let audioBytes;
    if (clip.kind === 'tts') {
      audioBytes = await fetchWithRetry(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(clip.voiceId)}`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          body: JSON.stringify({
            text: clip.text,
            model_id: clip.modelId || 'eleven_v3',
            voice_settings: {
              stability: clip.voiceSettings?.stability ?? 0.35,
              similarity_boost: clip.voiceSettings?.similarity_boost ?? 0.82,
              style: clip.voiceSettings?.style ?? 0.42,
              use_speaker_boost: true,
            },
          }),
        },
      );
      writeFileSync(rawPath, audioBytes);
      if (clip.paFilter) {
        applyPaFilter(rawPath, outPath);
      }
    } else {
      audioBytes = await fetchWithRetry('https://api.elevenlabs.io/v1/sound-generation', {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: clip.prompt,
          duration_seconds: clip.durationSeconds,
          prompt_influence: clip.promptInfluence ?? 0.45,
        }),
      });
      writeFileSync(outPath, audioBytes);
    }

    console.log(`Generated ${clip.id} -> ${clip.outputPath}`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

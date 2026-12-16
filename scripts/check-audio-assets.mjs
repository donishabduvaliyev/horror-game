#!/usr/bin/env node
/**
 * Scan `public/assets/audio` for real recorded .mp3/.ogg/.wav files, write `public/assets/audio/available.json`
 * (used by SpatialAudioEngine so missing drop-in files never trigger 404 console errors),
 * and print a checklist of present vs missing ElevenLabs narration & free CC0/Pixabay SFX files.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { relative, resolve, extname } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const AUDIO_DIR = resolve(ROOT, 'public/assets/audio');
const INDEX_PATH = resolve(AUDIO_DIR, 'available.json');
const AUDIO_EXTS = new Set(['.mp3', '.ogg', '.wav']);

function walkAudioFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkAudioFiles(full));
    } else if (entry.isFile() && AUDIO_EXTS.has(extname(entry.name).toLowerCase())) {
      const rel = relative(AUDIO_DIR, full).split('\\').join('/');
      out.push(`/assets/audio/${rel}`);
    }
  }
  return out.sort();
}

const EXPECTED_NARRATION = Array.from({ length: 16 }, (_, idx) => {
  const n = String(idx + 1).padStart(2, '0');
  const slugs = [
    'apartment',
    'gate',
    'reception',
    'corridor_first',
    'room204_entry',
    'chair_anomaly',
    'corridor_shifted',
    'hesitation',
    'room205_peek',
    'exit_lie',
    'exit_mock',
    'infinite_wing',
    'loop_reset',
    'pre_grab',
    'hall_entry',
    'register_final',
  ];
  return `nar_${n}_${slugs[idx]}`;
});

const EXPECTED_SFX = [
  'amb_rain_window',
  'amb_school_hallway',
  'amb_school_deep',
  'amb_dread_drone',
  'amb_fluorescent_hum',
  'footstep',
  'door',
  'pickup',
  'shutter',
  'pa_chime',
  'pa_voice',
  'chair_scrape',
  'chair_scrape_02',
  'chalk_scratch',
  'heartbeat',
  'stinger',
  'stinger_02',
  'fluorescent_buzz',
  'fluorescent_buzz_02',
  'fluorescent_buzz_03',
  'fluorescent_buzz_04',
  'distant_knock',
  'shoulder_grab',
  'substitute_breath',
  'substitute_rasp',
  'blackout',
  'child_laugh_01',
  'child_laugh_02',
  'child_laugh_03',
  'child_laugh_04',
  'child_scream_01',
  'child_scream_02',
];

mkdirSync(resolve(AUDIO_DIR, 'narration'), { recursive: true });
mkdirSync(resolve(AUDIO_DIR, 'narration/uz'), { recursive: true });
mkdirSync(resolve(AUDIO_DIR, 'sfx'), { recursive: true });

const files = walkAudioFiles(AUDIO_DIR);
writeFileSync(INDEX_PATH, `${JSON.stringify({ files }, null, 2)}\n`, 'utf8');

const presentSet = new Set(files.map((f) => f.replace(/\.(mp3|ogg|wav)$/i, '')));
const presentNar = EXPECTED_NARRATION.filter((id) => presentSet.has(`/assets/audio/narration/${id}`));
const missingNar = EXPECTED_NARRATION.filter((id) => !presentSet.has(`/assets/audio/narration/${id}`));
const presentNarUz = EXPECTED_NARRATION.filter((id) => presentSet.has(`/assets/audio/narration/uz/${id}`));
const missingNarUz = EXPECTED_NARRATION.filter((id) => !presentSet.has(`/assets/audio/narration/uz/${id}`));
const presentSfx = EXPECTED_SFX.filter((id) => presentSet.has(`/assets/audio/sfx/${id}`));
const missingSfx = EXPECTED_SFX.filter((id) => !presentSet.has(`/assets/audio/sfx/${id}`));

console.log(`Updated ${relative(ROOT, INDEX_PATH)} (${files.length} audio file(s) indexed).`);
console.log(`ElevenLabs Narration (EN): ${presentNar.length}/${EXPECTED_NARRATION.length} present`);
if (missingNar.length) console.log(`  Missing EN narration: ${missingNar.join(', ')}`);
console.log(`ElevenLabs Narration (UZ): ${presentNarUz.length}/${EXPECTED_NARRATION.length} present`);
if (missingNarUz.length) console.log(`  Missing UZ narration: ${missingNarUz.join(', ')}`);
console.log(`Real Free SFX:             ${presentSfx.length}/${EXPECTED_SFX.length} present`);
if (missingSfx.length) console.log(`  Missing SFX:          ${missingSfx.join(', ')}`);
console.log('Guides: docs/AUDIO_AND_NARRATION_GUIDE.md | docs/AUDIO_AND_NARRATION_GUIDE_UZ.md');

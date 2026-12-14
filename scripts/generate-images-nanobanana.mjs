#!/usr/bin/env node
/**
 * Generate 2D archival art, registers, and flat-lit PBR textures via Nano Banana (gemini-api image).
 * Supports --dry-run and --only <id>. Reads credentials solely from GEMINI_API_KEY or gemini-api keychain.
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const onlyIdx = args.indexOf('--only');
const ONLY_ID = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

const manifest = JSON.parse(readFileSync(resolve(ROOT, 'assets/manifest.json'), 'utf8'));
const targets = ONLY_ID
  ? manifest.images.filter((item) => item.id === ONLY_ID)
  : manifest.images;

if (targets.length === 0) {
  console.error(`No matching image entries found${ONLY_ID ? ` for --only ${ONLY_ID}` : ''}.`);
  process.exit(1);
}

if (!DRY_RUN) {
  const probe = spawnSync('which', ['gemini-api'], { encoding: 'utf8' });
  if (probe.status !== 0) {
    console.error(
      'gemini-api CLI not found. Install via:\n' +
      '  curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash\n' +
      'Then configure: gemini-api configure --api-key "<KEY>" (or export GEMINI_API_KEY).',
    );
    process.exit(1);
  }
}

for (const img of targets) {
  const outPath = resolve(ROOT, img.outputPath);
  const cmdArgs = [
    'image',
    img.prompt,
    '-m',
    img.model || 'gemini-nano-banana-3',
    '--aspect-ratio',
    img.aspectRatio || '1:1',
    '--image-size',
    img.imageSize || '2K',
    '--output-mime-type',
    img.mimeType || 'image/jpeg',
    '--out',
    outPath,
  ];

  if (DRY_RUN) {
    console.log(`[dry-run] gemini-api ${cmdArgs.map((a) => (a.includes(' ') ? `"${a}"` : a)).join(' ')}`);
    continue;
  }

  mkdirSync(dirname(outPath), { recursive: true });
  console.log(`Generating ${img.id} -> ${img.outputPath}...`);
  const res = spawnSync('gemini-api', cmdArgs, { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error(`Failed generating ${img.id}`);
    process.exit(res.status ?? 1);
  }
}

console.log(`Processed ${targets.length} Nano Banana image asset(s).`);

#!/usr/bin/env node
/**
 * Import a custom Meshy/Tripo3D/Mixamo Substitute (.glb or .fbx) via Blender 5.3,
 * add the 1994 D. MERCER badge + JawOpen morph + horror animations, and write public/assets/models/the_substitute.glb.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const BLENDER_CANDIDATES = [
  process.env.BLENDER_BIN,
  '/Applications/Blender.app/Contents/MacOS/Blender',
  'blender',
].filter(Boolean);

function findBlender() {
  for (const candidate of BLENDER_CANDIDATES) {
    if (candidate.startsWith('/') && existsSync(candidate)) return candidate;
    const probe = spawnSync('which', [candidate], { encoding: 'utf8' });
    if (probe.status === 0 && probe.stdout.trim()) return probe.stdout.trim();
  }
  return null;
}

const blenderBin = findBlender();
if (!blenderBin) {
  console.error('Blender executable not found. Install via: brew install --cask blender');
  process.exit(1);
}

const passthroughArgs = process.argv.slice(2);
const hasExplicitInput = passthroughArgs.includes('--input');
const defaultRawCandidates = [
  resolve(ROOT, 'assets/custom/the_substitute_raw.glb'),
  resolve(ROOT, 'assets/custom/the_substitute_raw.fbx'),
];

if (!hasExplicitInput && !defaultRawCandidates.some((p) => existsSync(p))) {
  console.error(
    [
      'No custom Substitute model found yet.',
      'Save your Meshy/Tripo3D rigged export to:',
      '  assets/custom/the_substitute_raw.glb  (or .fbx)',
      'Or run: npm run substitute:import -- --input <path-to-model.glb>',
      'Guide: docs/SUBSTITUTE_CUSTOM_ASSET_GUIDE.md',
    ].join('\n'),
  );
  process.exit(1);
}

console.log(`Using Blender: ${blenderBin}`);
const res = spawnSync(
  blenderBin,
  [
    '--background',
    '--factory-startup',
    '--python-exit-code',
    '1',
    '--python',
    resolve(ROOT, 'blender/import_custom_substitute.py'),
    '--',
    ...passthroughArgs,
  ],
  { cwd: ROOT, stdio: 'inherit' },
);

process.exit(res.status ?? 1);

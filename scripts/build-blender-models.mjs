#!/usr/bin/env node
/**
 * Build all Blender 3D models into assets/raw/models/*.glb and public/assets/models/*.glb.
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

console.log(`Using Blender: ${blenderBin}`);
const res = spawnSync(
  blenderBin,
  ['--background', '--factory-startup', '--python', resolve(ROOT, 'blender/build_all.py')],
  { cwd: ROOT, stdio: 'inherit' },
);

process.exit(res.status ?? 1);

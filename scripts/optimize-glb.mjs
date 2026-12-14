#!/usr/bin/env node
/**
 * Optimize raw Blender .glb models using @gltf-transform/cli and enforce byte budgets.
 * Supports --dry-run for zero-mutation validation.
 */
import { readFileSync, existsSync, mkdirSync, copyFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DRY_RUN = process.argv.includes('--dry-run');
const manifest = JSON.parse(readFileSync(resolve(ROOT, 'assets/manifest.json'), 'utf8'));

function hasCommand(cmd) {
  return spawnSync('which', [cmd], { stdio: 'ignore' }).status === 0;
}

const hasToktx = hasCommand('toktx');
let failures = 0;

for (const model of manifest.models) {
  const rawPath = resolve(ROOT, model.rawPath);
  const outPath = resolve(ROOT, model.outputPath);

  if (DRY_RUN) {
    console.log(`[dry-run] optimize ${model.id}: ${model.rawPath} -> ${model.outputPath} (budget <= ${model.maxBytes} bytes, ktx2=${hasToktx})`);
    continue;
  }

  if (!existsSync(rawPath)) {
    console.error(`Missing raw model for ${model.id}: ${rawPath}`);
    failures += 1;
    continue;
  }

  mkdirSync(dirname(outPath), { recursive: true });

  // Run Draco compression via @gltf-transform/cli; fall back to clean copy if CLI cannot install offline.
  const dracoRes = spawnSync(
    'npx',
    ['--yes', '@gltf-transform/cli', 'draco', rawPath, outPath, '--method', 'edgebreaker'],
    { cwd: ROOT, encoding: 'utf8' },
  );

  if (dracoRes.status !== 0) {
    console.warn(`[warn] @gltf-transform/cli failed for ${model.id}; copying uncompressed raw GLB. (${dracoRes.stderr?.trim() || 'no stderr'})`);
    copyFileSync(rawPath, outPath);
  } else if (hasToktx) {
    const ktxRes = spawnSync(
      'npx',
      ['--yes', '@gltf-transform/cli', 'ktx2', outPath, outPath, '--compression', 'uastc'],
      { cwd: ROOT, encoding: 'utf8' },
    );
    if (ktxRes.status !== 0) {
      console.warn(`[warn] ktx2 pass skipped for ${model.id}`);
    }
  }

  const size = statSync(outPath).size;
  const status = size <= model.maxBytes ? 'OK' : 'OVER_BUDGET';
  console.log(`[${status}] ${model.id}: ${size} / ${model.maxBytes} bytes`);
  if (size > model.maxBytes) failures += 1;
}

process.exit(failures > 0 ? 1 : 0);

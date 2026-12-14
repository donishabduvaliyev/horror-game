#!/usr/bin/env node
/**
 * Builds all 14 metric multi-part .glb models via Three.js GLTFExporter
 * (identical dimensions, pivots, and materials to blender/*.py) so the Desktop
 * Vertical Slice runs with real .glb assets while Blender finishes installing.
 */
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Minimal Node FileReader shim for Three.js GLTFExporter binary mode
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.();
      });
    }
  };
}

const ROOT = resolve(import.meta.dirname, '..');
const RAW_DIR = resolve(ROOT, 'assets/raw/models');
const PUB_DIR = resolve(ROOT, 'public/assets/models');
mkdirSync(RAW_DIR, { recursive: true });
mkdirSync(PUB_DIR, { recursive: true });

const mats = {
  oak: new THREE.MeshStandardMaterial({ color: 0x47301c, roughness: 0.58 }),
  ply: new THREE.MeshStandardMaterial({ color: 0x6b4f30, roughness: 0.52 }),
  door: new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x1f2124, roughness: 0.42, metalness: 0.82 }),
  locker: new THREE.MeshStandardMaterial({ color: 0x3d4547, roughness: 0.46, metalness: 0.65 }),
  alum: new THREE.MeshStandardMaterial({ color: 0x94999e, roughness: 0.35, metalness: 0.85 }),
  brass: new THREE.MeshStandardMaterial({ color: 0x9e7a35, roughness: 0.34, metalness: 0.88 }),
  slate: new THREE.MeshStandardMaterial({ color: 0x0f1a14, roughness: 0.86 }),
  chalk: new THREE.MeshStandardMaterial({ color: 0xd9d9d1, roughness: 0.95 }),
  clock: new THREE.MeshStandardMaterial({ color: 0xd6d1c2, roughness: 0.65 }),
  troffer: new THREE.MeshStandardMaterial({ color: 0xb8bab8, roughness: 0.5, metalness: 0.25 }),
  fluoro: new THREE.MeshStandardMaterial({ color: 0xdbf0f5, emissive: 0xd1edf5, emissiveIntensity: 2.2, roughness: 0.2 }),
  lampGlow: new THREE.MeshStandardMaterial({ color: 0xf2d18f, emissive: 0xffc770, emissiveIntensity: 2.4, roughness: 0.25 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.72 }),
  paper: new THREE.MeshStandardMaterial({ color: 0xd1c7a8, roughness: 0.88 }),
  pencil: new THREE.MeshStandardMaterial({ color: 0xa31c1a, roughness: 0.52 }),
  dslr: new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.45, metalness: 0.25 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x080f1a, roughness: 0.08, metalness: 0.15 }),
  wireGlass: new THREE.MeshStandardMaterial({ color: 0x8c9e99, roughness: 0.18, metalness: 0.1 }),
  subCardigan: new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.82 }),
  subShirt: new THREE.MeshStandardMaterial({ color: 0x9e998f, roughness: 0.75 }),
  subTrousers: new THREE.MeshStandardMaterial({ color: 0x0f0f12, roughness: 0.78 }),
  subSkin: new THREE.MeshStandardMaterial({ color: 0x6b5e57, roughness: 0.72 }),
  subHair: new THREE.MeshStandardMaterial({ color: 0x120f0f, roughness: 0.85 }),
};

function box(w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function cyl(r, h, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

function buildModels() {
  const student_desk = new THREE.Group();
  student_desk.add(
    box(0.68, 0.028, 0.48, 0, 0.726, 0, mats.ply),
    box(0.58, 0.014, 0.36, 0, 0.57, 0, mats.steel),
    box(0.58, 0.09, 0.014, 0, 0.615, -0.18, mats.steel),
  );
  for (const sx of [-0.28, 0.28]) {
    for (const sz of [-0.19, 0.19]) student_desk.add(cyl(0.014, 0.71, sx, 0.355, sz, mats.steel));
  }

  const classroom_chair = new THREE.Group();
  classroom_chair.add(
    box(0.42, 0.022, 0.40, 0, 0.44, 0, mats.ply),
    box(0.41, 0.24, 0.022, 0, 0.72, -0.195, mats.ply),
  );
  for (const sx of [-0.18, 0.18]) {
    classroom_chair.add(
      cyl(0.012, 0.43, sx, 0.215, 0.16, mats.steel),
      cyl(0.012, 0.80, sx, 0.40, -0.175, mats.steel),
    );
  }

  const teacher_desk = new THREE.Group();
  teacher_desk.add(
    box(1.52, 0.042, 0.78, 0, 0.74, 0, mats.oak),
    box(0.44, 0.64, 0.70, 0.50, 0.40, 0, mats.oak),
    box(1.42, 0.48, 0.028, 0, 0.46, -0.34, mats.oak),
    box(0.12, 0.02, 0.02, 0.50, 0.56, 0.36, mats.brass),
    box(0.12, 0.02, 0.02, 0.50, 0.32, 0.36, mats.brass),
    box(0.045, 0.72, 0.045, -0.70, 0.36, -0.33, mats.steel),
    box(0.045, 0.72, 0.045, -0.70, 0.36, 0.33, mats.steel),
  );

  const wall_clock = new THREE.Group();
  wall_clock.add(
    cyl(0.19, 0.06, 0, 0, 0, mats.alum, Math.PI / 2, 0, 0),
    cyl(0.165, 0.012, 0, 0, 0.028, mats.clock, Math.PI / 2, 0, 0),
    box(0.014, 0.095, 0.008, 0.03, 0.03, 0.038, mats.steel),
    box(0.01, 0.135, 0.008, -0.02, 0.055, 0.042, mats.steel),
  );

  const fluorescent_troffer = new THREE.Group();
  fluorescent_troffer.add(
    box(1.24, 0.065, 0.32, 0, 0, 0, mats.troffer),
    cyl(0.018, 1.16, 0, -0.022, -0.07, mats.fluoro, 0, 0, Math.PI / 2),
    cyl(0.018, 1.16, 0, -0.022, 0.07, mats.fluoro, 0, 0, Math.PI / 2),
  );

  const pa_speaker = new THREE.Group();
  pa_speaker.add(
    box(0.28, 0.24, 0.11, 0, 0, 0, mats.locker),
    box(0.22, 0.18, 0.018, 0, 0, 0.052, mats.steel),
  );

  const chalkboard = new THREE.Group();
  chalkboard.add(
    box(3.2, 1.24, 0.025, 0, 0, 0, mats.slate),
    box(3.28, 0.045, 0.05, 0, 0.64, 0.01, mats.oak),
    box(3.28, 0.045, 0.11, 0, -0.64, 0.04, mats.oak),
    box(0.045, 1.28, 0.05, -1.62, 0, 0.01, mats.oak),
    box(0.045, 1.28, 0.05, 1.62, 0, 0.01, mats.oak),
    box(0.14, 0.036, 0.048, -0.8, -0.60, 0.06, mats.steel),
    cyl(0.006, 0.065, -0.55, -0.61, 0.06, mats.chalk, 0, 0, Math.PI / 2),
  );

  const locker_bank = new THREE.Group();
  locker_bank.add(box(1.05, 1.88, 0.42, 0, 0.94, 0, mats.locker));
  for (const x of [-0.34, 0, 0.34]) {
    locker_bank.add(
      box(0.31, 1.74, 0.02, x, 0.95, 0.21, mats.locker),
      box(0.025, 0.09, 0.022, x + 0.10, 1.02, 0.225, mats.steel),
    );
  }

  const attendance_register = new THREE.Group();
  attendance_register.add(
    box(0.24, 0.012, 0.33, -0.125, 0.006, 0, mats.leather),
    box(0.24, 0.012, 0.33, 0.125, 0.006, 0, mats.leather),
    box(0.22, 0.018, 0.31, -0.12, 0.02, 0, mats.paper),
    box(0.22, 0.018, 0.31, 0.12, 0.02, 0, mats.paper),
    cyl(0.005, 0.17, 0.28, 0.006, -0.02, mats.pencil, Math.PI / 2, 0.22, 0),
  );

  const apartment_desk = new THREE.Group();
  apartment_desk.add(box(1.35, 0.036, 0.68, 0, 0.74, 0, mats.oak));
  for (const sx of [-0.62, 0.62]) {
    for (const sz of [-0.28, 0.28]) apartment_desk.add(box(0.045, 0.72, 0.045, sx, 0.36, sz, mats.oak));
  }

  const desk_lamp = new THREE.Group();
  desk_lamp.add(
    cyl(0.095, 0.024, 0, 0.012, 0, mats.steel),
    cyl(0.011, 0.34, 0, 0.18, -0.02, mats.brass, 0.18, 0, 0),
    cyl(0.085, 0.13, 0, 0.35, 0.06, mats.steel, 0.55, 0, 0),
    cyl(0.028, 0.04, 0, 0.32, 0.075, mats.lampGlow),
  );

  const dslr_camera = new THREE.Group();
  dslr_camera.add(
    box(0.145, 0.105, 0.068, 0, 0.0525, 0, mats.dslr),
    box(0.062, 0.032, 0.056, 0, 0.118, 0, mats.dslr),
    cyl(0.034, 0.065, 0, 0.054, 0.062, mats.dslr, Math.PI / 2, 0, 0),
    cyl(0.027, 0.008, 0, 0.054, 0.093, mats.glass, Math.PI / 2, 0, 0),
    cyl(0.014, 0.012, -0.048, 0.11, -0.006, mats.alum),
  );

  const school_door = new THREE.Group();
  school_door.add(
    box(0.16, 2.08, 0.046, 0.08, 1.04, 0, mats.door),
    box(0.16, 2.08, 0.046, 0.82, 1.04, 0, mats.door),
    box(0.58, 1.18, 0.046, 0.45, 0.59, 0, mats.door),
    box(0.58, 0.22, 0.046, 0.45, 1.97, 0, mats.door),
    box(0.56, 0.66, 0.012, 0.45, 1.52, 0, mats.wireGlass),
    box(0.12, 0.022, 0.032, 0.78, 1.02, 0.045, mats.brass),
    box(0.12, 0.022, 0.032, 0.78, 1.02, -0.045, mats.brass),
  );

  const door_frame = new THREE.Group();
  door_frame.add(
    box(0.065, 2.55, 0.24, -0.50, 1.275, 0, mats.steel),
    box(0.065, 2.55, 0.24, 0.50, 1.275, 0, mats.steel),
    box(1.065, 0.065, 0.24, 0, 2.5175, 0, mats.steel),
    box(0.94, 0.055, 0.22, 0, 2.12, 0, mats.steel),
    box(0.92, 0.34, 0.016, 0, 2.31, 0, mats.wireGlass),
  );

  const corridor_window = new THREE.Group();
  corridor_window.add(
    box(1.92, 0.055, 0.26, 0, 0.0275, 0.02, mats.alum),
    box(1.80, 0.07, 0.20, 0, 1.465, 0, mats.steel),
    box(0.07, 1.43, 0.20, -0.865, 0.75, 0, mats.steel),
    box(0.07, 1.43, 0.20, 0.865, 0.75, 0, mats.steel),
    box(1.66, 1.36, 0.014, 0, 0.75, 0, mats.glass),
    box(0.032, 1.36, 0.05, 0, 0.75, 0, mats.alum),
  );

  const wall_radiator = new THREE.Group();
  wall_radiator.add(
    box(1.06, 0.04, 0.04, 0, 0.56, 0, mats.steel),
    box(1.06, 0.04, 0.04, 0, 0.12, 0, mats.steel),
  );
  for (let i = 0; i < 10; i++) {
    wall_radiator.add(box(0.038, 0.52, 0.14, -0.45 + i * 0.10, 0.34, 0, mats.steel));
  }

  const exit_sign = new THREE.Group();
  const exitGlow = new THREE.MeshStandardMaterial({ color: 0xd91414, emissive: 0xf21712, emissiveIntensity: 2.8, roughness: 0.22 });
  exit_sign.add(
    box(0.38, 0.20, 0.08, 0, -0.15, 0, mats.alum),
    box(0.33, 0.15, 0.012, 0, -0.15, 0.042, exitGlow),
    box(0.33, 0.15, 0.012, 0, -0.15, -0.042, exitGlow),
  );

  const bulletin_board = new THREE.Group();
  bulletin_board.add(
    box(1.32, 0.92, 0.04, 0, 0, 0, mats.oak),
    box(1.23, 0.83, 0.022, 0, 0, 0.01, mats.ply),
    box(0.26, 0.34, 0.005, -0.36, 0.12, 0.024, mats.paper),
    box(0.28, 0.22, 0.005, 0.05, 0.15, 0.024, mats.paper),
  );

  const school_gate = new THREE.Group();
  school_gate.add(
    box(0.36, 2.35, 0.36, -1.65, 1.175, 0, mats.alum),
    box(0.36, 2.35, 0.36, 1.65, 1.175, 0, mats.alum),
  );
  for (let p = 0; p < 5; p++) {
    school_gate.add(
      cyl(0.014, 1.98, -1.25 + p * 0.20, 1.08, 0.08 * p, mats.dslr),
      cyl(0.014, 1.98, 1.25 - p * 0.20, 1.08, 0.08 * p, mats.dslr),
    );
  }

  const key_ring = new THREE.Group();
  key_ring.add(
    cyl(0.022, 0.005, 0, 0.003, 0, mats.alum),
    box(0.036, 0.007, 0.056, -0.036, 0.004, -0.022, mats.leather),
    box(0.048, 0.0035, 0.009, 0.036, 0.004, 0.012, mats.brass),
    box(0.048, 0.0035, 0.009, 0.032, 0.006, -0.012, mats.brass),
  );

  const the_substitute = new THREE.Group();
  the_substitute.add(
    box(0.10, 0.07, 0.25, -0.105, 0.035, 0.04, mats.dslr),
    box(0.10, 0.07, 0.25, 0.105, 0.035, 0.04, mats.dslr),
    cyl(0.072, 0.96, -0.105, 0.55, 0, mats.subTrousers),
    cyl(0.072, 0.96, 0.105, 0.55, 0, mats.subTrousers),
    box(0.34, 0.16, 0.19, 0, 1.07, 0, mats.subTrousers),
    box(0.32, 0.58, 0.18, 0, 1.44, 0.01, mats.subShirt),
    box(0.39, 0.66, 0.21, 0, 1.42, -0.01, mats.subCardigan),
    box(0.13, 0.66, 0.22, -0.135, 1.42, 0, mats.subCardigan),
    box(0.13, 0.66, 0.22, 0.135, 1.42, 0, mats.subCardigan),
    cyl(0.056, 0.11, 0, 1.77, 0, mats.subSkin),
    cyl(0.095, 0.23, 0, 1.94, 0.01, mats.subSkin),
    box(0.20, 0.11, 0.21, 0, 2.02, -0.005, mats.subHair),
    cyl(0.048, 0.72, -0.245, 1.35, 0, mats.subCardigan),
    cyl(0.048, 0.72, 0.245, 1.35, 0, mats.subCardigan),
    box(0.045, 0.14, 0.08, -0.25, 0.92, 0.01, mats.subSkin),
    box(0.045, 0.14, 0.08, 0.25, 0.92, 0.01, mats.subSkin),
  );

  return {
    student_desk,
    classroom_chair,
    teacher_desk,
    wall_clock,
    fluorescent_troffer,
    pa_speaker,
    chalkboard,
    locker_bank,
    attendance_register,
    apartment_desk,
    desk_lamp,
    dslr_camera,
    school_door,
    door_frame,
    corridor_window,
    wall_radiator,
    exit_sign,
    bulletin_board,
    school_gate,
    key_ring,
    the_substitute,
  };
}

const exporter = new GLTFExporter();
const models = buildModels();

for (const [id, group] of Object.entries(models)) {
  const glbBuffer = await new Promise((resolvePromise, rejectPromise) => {
    exporter.parse(
      group,
      (res) => resolvePromise(Buffer.from(res)),
      (err) => rejectPromise(err),
      { binary: true },
    );
  });
  const rawOut = resolve(RAW_DIR, `${id}.glb`);
  const pubOut = resolve(PUB_DIR, `${id}.glb`);
  writeFileSync(rawOut, glbBuffer);
  copyFileSync(rawOut, pubOut);
  console.log(`Built fallback GLB ${id}.glb (${glbBuffer.length} bytes)`);
}

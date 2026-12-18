/**
 * Seamless 15.6m × 14.4m 5-zone Night-Shift Reception Hub (docs/nightshift/02_MAP_LIGHTING_AND_VISUAL_SYSTEMS.md).
 * Exports pure collider math so Node/Vitest can verify 2-loop navgrid reachability without Three.js DOM.
 */
import * as THREE from 'three';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import type { LightingMood, NightShiftHubHandles, NightShiftLightsBundle } from '../../nightshift/types.ts';
import type { BoxCollider } from '../CollisionSystem.ts';
import type { InteractableTarget, RoomBuildResult, RoomFactory } from '../RoomFactory.ts';

export interface NamedCollider {
  readonly id: string;
  readonly box: BoxCollider;
}

/** Exact 28 canonical colliders verified in docs/nightshift/02_MAP_LIGHTING_AND_VISUAL_SYSTEMS.md Section 2. */
export const NIGHT_SHIFT_NAMED_COLLIDERS: readonly NamedCollider[] = [
  { id: 'wall_west_outer', box: { minX: -7.9, maxX: -7.7, minZ: -6.8, maxZ: 7.6 } },
  { id: 'wall_east_outer', box: { minX: 7.7, maxX: 7.9, minZ: -6.8, maxZ: 7.6 } },
  { id: 'wall_north_w', box: { minX: -7.8, maxX: -1.0, minZ: -6.9, maxZ: -6.7 } },
  { id: 'wall_north_e', box: { minX: 1.0, maxX: 7.8, minZ: -6.9, maxZ: -6.7 } },
  { id: 'entry_b_door_blocker', box: { minX: -1.0, maxX: 1.0, minZ: -6.9, maxZ: -6.7 } },
  { id: 'wall_south_w', box: { minX: -7.8, maxX: -1.0, minZ: 7.5, maxZ: 7.7 } },
  { id: 'wall_south_e', box: { minX: 1.0, maxX: 7.8, minZ: 7.5, maxZ: 7.7 } },
  { id: 'entry_a_door_blocker', box: { minX: -1.0, maxX: 1.0, minZ: 7.5, maxZ: 7.7 } },
  { id: 'vestibule_wall_w', box: { minX: -4.3, maxX: -4.1, minZ: 1.4, maxZ: 7.6 } },
  { id: 'vestibule_wall_e', box: { minX: 4.1, maxX: 4.3, minZ: 1.4, maxZ: 7.6 } },
  { id: 'booth_back_wall_w', box: { minX: -7.8, maxX: -1.2, minZ: 1.3, maxZ: 1.5 } },
  { id: 'booth_back_wall_e', box: { minX: 1.2, maxX: 7.8, minZ: 1.3, maxZ: 1.5 } },
  { id: 'booth_glass_counter', box: { minX: -4.1, maxX: 1.9, minZ: 4.1, maxZ: 4.3 } },
  { id: 'booth_side_door', box: { minX: 1.9, maxX: 4.1, minZ: 4.1, maxZ: 4.3 } },
  { id: 'desk_counter', box: { minX: -1.7, maxX: 1.3, minZ: 3.3, maxZ: 3.95 } },
  { id: 'west_room_n_l', box: { minX: -7.7, maxX: -5.4, minZ: -4.7, maxZ: -4.5 } },
  { id: 'west_room_n_r', box: { minX: -3.2, maxX: -1.1, minZ: -4.7, maxZ: -4.5 } },
  { id: 'west_room_s_l', box: { minX: -7.7, maxX: -3.6, minZ: -0.9, maxZ: -0.7 } },
  { id: 'west_room_e', box: { minX: -1.4, maxX: -1.1, minZ: -4.7, maxZ: -0.7 } },
  { id: 'east_room_n_l', box: { minX: 1.1, maxX: 3.2, minZ: -4.7, maxZ: -4.5 } },
  { id: 'east_room_n_r', box: { minX: 5.4, maxX: 7.7, minZ: -4.7, maxZ: -4.5 } },
  { id: 'east_room_s_r', box: { minX: 3.6, maxX: 7.7, minZ: -0.9, maxZ: -0.7 } },
  { id: 'east_room_w', box: { minX: 1.1, maxX: 1.4, minZ: -4.7, maxZ: -0.7 } },
  { id: 'locker_1_box', box: { minX: -7.65, maxX: -6.95, minZ: -4.25, maxZ: -3.15 } },
  { id: 'locker_2_box', box: { minX: 6.95, maxX: 7.65, minZ: -4.25, maxZ: -3.15 } },
  { id: 'uv_crate_box', box: { minX: -7.6, maxX: -6.9, minZ: -2.15, maxZ: -1.45 } },
  { id: 'snare_table_box', box: { minX: 5.8, maxX: 6.8, minZ: -2.1, maxZ: -1.4 } },
  { id: 'plank_stack_box', box: { minX: -6.2, maxX: -5.3, minZ: -1.65, maxZ: -1.0 } },
];

export function getActiveNightShiftColliders(opts: {
  readonly entryABreached: boolean;
  readonly entryBBreached: boolean;
  readonly sideDoorOpen: boolean;
}): BoxCollider[] {
  return NIGHT_SHIFT_NAMED_COLLIDERS.filter((item) => {
    if (opts.entryABreached && item.id === 'entry_a_door_blocker') return false;
    if (opts.entryBBreached && item.id === 'entry_b_door_blocker') return false;
    if (opts.sideDoorOpen && item.id === 'booth_side_door') return false;
    return true;
  }).map((item) => item.box);
}

function own<T extends THREE.Object3D>(obj: T): T {
  obj.userData.ownedByRoom = true;
  return obj;
}

function addWallSeg(
  parent: THREE.Group,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  height: number,
  mat: THREE.Material,
  yBottom = 0,
): THREE.Mesh {
  const sx = maxX - minX;
  const sz = maxZ - minZ;
  const sy = height - yBottom;
  const mesh = own(new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat));
  mesh.position.set((minX + maxX) / 2, yBottom + sy / 2, (minZ + maxZ) / 2);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createHandprintsTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, c.width, c.height);

  const drawHand = (cx: number, cy: number, scale: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(18, 22, 24, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    const fingers: Array<[number, number, number]> = [
      [-18, -22, -0.22],
      [-7, -34, -0.06],
      [6, -36, 0.05],
      [18, -28, 0.18],
      [-28, 4, -0.75],
    ];
    for (const [fx, fy, fr] of fingers) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(fr);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Downward wet smear streaks
    ctx.fillStyle = 'rgba(20, 26, 28, 0.32)';
    ctx.fillRect(-14, 30, 7, 36);
    ctx.fillRect(6, 32, 6, 48);
    ctx.restore();
  };

  drawHand(175, 165, 1.05, -0.18);
  drawHand(325, 145, 0.96, 0.14);
  drawHand(250, 235, 0.88, -0.06);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createCrackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, c.width, c.height);
  const cx = 256;
  const cy = 192;
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.88)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    let rx = cx;
    let ry = cy;
    for (let s = 1; s <= 4; s++) {
      const len = 34 + (i % 4) * 14;
      rx += Math.cos(a + (s % 2 === 0 ? 0.12 : -0.1)) * len;
      ry += Math.sin(a + (s % 2 === 0 ? -0.09 : 0.11)) * len;
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createChalkboardTexture(lines: readonly string[]): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#1b2620';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(225,232,226,0.08)';
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = 'rgba(210,220,212,0.03)';
    ctx.fillRect(0, i * 22, 512, 10);
  }
  ctx.fillStyle = 'rgba(232, 229, 218, 0.86)';
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.textAlign = 'center';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 256, 98 + idx * 42);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export async function buildNightShiftHubRoom(
  factory: RoomFactory,
  materials: {
    readonly terrazzoMat: THREE.Material;
    readonly wallMat: THREE.Material;
    readonly ceilMat: THREE.Material;
  },
  placeFramedDoor: (
    factory: RoomFactory,
    parent: THREE.Group,
    pos: [number, number, number],
    rotY: number,
  ) => Promise<THREE.Group>,
  lang: Language,
): Promise<RoomBuildResult> {
  const root = new THREE.Group();
  root.name = 'night_shift_hub';
  const interactables: InteractableTarget[] = [];
  const t = getTranslations(lang);
  const np = t.nightShift.prompts;

  const { terrazzoMat, wallMat, ceilMat } = materials;

  // Floor & Ceiling shells (x: -7.8..7.8 = 15.6m, z: -6.8..7.6 = 14.4m)
  const floor = own(new THREE.Mesh(new THREE.PlaneGeometry(15.6, 14.4), terrazzoMat));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.4);
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = own(new THREE.Mesh(new THREE.PlaneGeometry(15.6, 14.4), ceilMat));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.15, 0.4);
  root.add(ceiling);

  // Vestibule lowered soffit (y = 2.85m so 1.58x Ceiling Walker scrapes it!)
  const soffit = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 0.3, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x202629, roughness: 0.92 }),
    ),
  );
  soffit.position.set(0, 3.0, 5.9);
  root.add(soffit);

  // Solid architectural walls matching NIGHT_SHIFT_NAMED_COLLIDERS
  for (const nc of NIGHT_SHIFT_NAMED_COLLIDERS) {
    if (
      nc.id.startsWith('wall_') ||
      nc.id.startsWith('vestibule_wall_') ||
      nc.id.startsWith('booth_back_wall_') ||
      nc.id.startsWith('west_room_') ||
      nc.id.startsWith('east_room_')
    ) {
      addWallSeg(root, nc.box.minX, nc.box.maxX, nc.box.minZ, nc.box.maxZ, 3.15, wallMat);
    }
  }

  // Headers above doorways (Entry A/B, Booth rear door, booth side door, arch lintels)
  addWallSeg(root, -1.0, 1.0, 7.5, 7.7, 3.15, wallMat, 2.25);
  addWallSeg(root, -1.0, 1.0, -6.9, -6.7, 3.15, wallMat, 2.25);
  addWallSeg(root, -1.2, 1.2, 1.3, 1.5, 3.15, wallMat, 2.35);
  addWallSeg(root, 1.9, 4.1, 4.1, 4.3, 3.15, wallMat, 2.25);
  addWallSeg(root, -5.4, -3.2, -4.7, -4.5, 3.15, wallMat, 2.45);
  addWallSeg(root, -3.6, -1.4, -0.9, -0.7, 3.15, wallMat, 2.45);
  addWallSeg(root, 3.2, 5.4, -4.7, -4.5, 3.15, wallMat, 2.45);
  addWallSeg(root, 1.4, 3.6, -0.9, -0.7, 3.15, wallMat, 2.45);

  // Dark concrete lower knee-wall under reception glass (x: -4.1..1.9, z: 4.1..4.3, y: 0..0.95)
  const kneeMat = new THREE.MeshStandardMaterial({ color: 0x262d30, roughness: 0.88 });
  addWallSeg(root, -4.1, 1.9, 4.1, 4.3, 0.96, kneeMat, 0);
  addWallSeg(root, -4.1, 1.9, 4.1, 4.3, 3.15, kneeMat, 2.75);
  addWallSeg(root, -4.1, -3.2, 4.1, 4.3, 2.75, kneeMat, 0.96);
  addWallSeg(root, 1.4, 1.9, 4.1, 4.3, 2.75, kneeMat, 0.96);

  // Steel mullion trim framing the glass
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x383e42, metalness: 0.65, roughness: 0.45 });
  const glassFrameTop = own(new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 0.24), steelMat));
  glassFrameTop.position.set(-0.9, 2.75, 4.2);
  const glassFrameBot = own(new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 0.26), steelMat));
  glassFrameBot.position.set(-0.9, 0.96, 4.2);
  root.add(glassFrameTop, glassFrameBot);

  // Reception Glass Plane (subtle transparent physical glass)
  const glassMesh = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.76),
      new THREE.MeshStandardMaterial({
        color: 0x99b3be,
        transparent: true,
        opacity: 0.14,
        roughness: 0.12,
        metalness: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  glassMesh.position.set(-0.9, 1.855, 4.2);
  root.add(glassMesh);
  interactables.push({
    id: 'glass_smudge',
    prompt: np.wipeGlass,
    object: glassMesh,
    kind: 'glass_smudge',
  });

  // Additive reflection overlay quad driven by GlassReflectionController (512x256 RenderTarget)
  const reflectionOverlay = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.76),
      new THREE.MeshBasicMaterial({
        color: 0xd8e4ea,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    ),
  );
  reflectionOverlay.position.set(-0.9, 1.855, 4.185);
  reflectionOverlay.rotation.y = Math.PI; // faces -Z toward Daniel inside booth
  root.add(reflectionOverlay);

  // Wet Handprints & Glass Crack Decals
  const hpTex = createHandprintsTexture();
  const handprintsDecal = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.45),
      new THREE.MeshBasicMaterial({
        map: hpTex ?? undefined,
        color: hpTex ? 0xffffff : 0x1a1d1f,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    ),
  );
  handprintsDecal.position.set(-0.2, 1.62, 4.23);
  handprintsDecal.rotation.y = Math.PI;
  root.add(handprintsDecal);

  const crackTex = createCrackTexture();
  const crackDecal = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.7),
      new THREE.MeshBasicMaterial({
        map: crackTex ?? undefined,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    ),
  );
  crackDecal.position.set(-0.2, 1.72, 4.17);
  crackDecal.rotation.y = Math.PI;
  root.add(crackDecal);

  // Rolling Steel Containment Shutter (open y=3.62 -> closed y=1.84)
  const shutterMat = new THREE.MeshStandardMaterial({
    color: 0x3b4146,
    metalness: 0.72,
    roughness: 0.48,
  });
  const shutterMesh = own(new THREE.Mesh(new THREE.BoxGeometry(4.75, 1.86, 0.08), shutterMat));
  shutterMesh.position.set(-0.9, 3.62, 4.15);
  root.add(shutterMesh);

  // Reception Desk + Extension + CRT + Lamp + Phone + Shutter Button
  await factory.placeProp(root, 'teacher_desk', [-0.2, 0, 3.62], Math.PI, 1.15);
  const deskExt = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.76, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x3a2e22, roughness: 0.78 }),
    ),
  );
  deskExt.position.set(0.85, 0.38, 3.62);
  root.add(deskExt);

  const crtObj = await factory.placeProp(root, 'archive_terminal', [0.85, 0.76, 3.55], Math.PI + 0.32, 1.0);
  interactables.push({
    id: 'desk_crt',
    prompt: np.inspectCrt,
    object: crtObj,
    kind: 'desk_crt',
  });

  const lampObj = await factory.placeProp(root, 'desk_lamp', [-1.25, 0.76, 3.52], 0.45, 1.0);
  interactables.push({
    id: 'booth_lamp',
    prompt: np.toggleLamp,
    object: lampObj,
    kind: 'light_switch',
  });

  // Procedural rotary desk telephone
  const phoneGroup = own(new THREE.Group());
  phoneGroup.position.set(-0.82, 0.8, 3.56);
  phoneGroup.rotation.y = 0.15;
  const phoneBase = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.09, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.48 }),
    ),
  );
  const handset = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.05, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.4 }),
    ),
  );
  handset.position.set(0, 0.075, -0.02);
  const phoneDial = own(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.015, 14),
      new THREE.MeshStandardMaterial({ color: 0xc8c0ae, roughness: 0.6 }),
    ),
  );
  phoneDial.position.set(0, 0.045, 0.045);
  phoneDial.rotation.x = 0.35;
  phoneGroup.add(phoneBase, handset, phoneDial);
  root.add(phoneGroup);
  interactables.push({
    id: 'desk_phone',
    prompt: np.answerPhone,
    object: phoneGroup,
    kind: 'desk_phone',
  });

  // Red shutter control button
  const btnGroup = own(new THREE.Group());
  btnGroup.position.set(0.32, 0.81, 3.45);
  const btnHousing = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x2b2f33, metalness: 0.6, roughness: 0.5 }),
    ),
  );
  const btnCap = own(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.046, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0xc93a3a, emissive: 0x551212, roughness: 0.35 }),
    ),
  );
  btnCap.position.y = 0.04;
  btnGroup.add(btnHousing, btnCap);
  root.add(btnGroup);
  interactables.push({
    id: 'shutter_button',
    prompt: np.quarantineShutter,
    object: btnGroup,
    kind: 'shutter_button',
  });

  // Framed doors (Entry A, Entry B, Staff Side Door)
  const entryADoorPivot = own(new THREE.Group());
  entryADoorPivot.position.set(0, 0, 7.5);
  root.add(entryADoorPivot);
  const doorA = await placeFramedDoor(factory, entryADoorPivot, [0, 0, 0], 0);
  interactables.push({
    id: 'entry_a',
    prompt: np.plankEntry,
    object: doorA,
    kind: 'entry_point',
  });

  const entryBDoorPivot = own(new THREE.Group());
  entryBDoorPivot.position.set(0, 0, -6.75);
  root.add(entryBDoorPivot);
  const doorB = await placeFramedDoor(factory, entryBDoorPivot, [0, 0, 0], Math.PI);
  interactables.push({
    id: 'entry_b',
    prompt: np.boltEntryB,
    object: doorB,
    kind: 'entry_point',
  });

  const sideDoorPivot = own(new THREE.Group());
  sideDoorPivot.position.set(2.05, 0, 4.2);
  root.add(sideDoorPivot);
  await placeFramedDoor(factory, sideDoorPivot, [0.95, 0, 0], 0);

  // Wooden planks nailed over Entry A & B (hidden until nailed)
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x6f4e2d, roughness: 0.88 });
  const makePlankPair = (z: number): [THREE.Mesh, THREE.Mesh] => {
    const p1 = own(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.06), plankMat));
    p1.position.set(0, 1.05, z);
    p1.rotation.z = 0.08;
    p1.visible = false;
    const p2 = own(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, 0.06), plankMat));
    p2.position.set(0, 1.48, z);
    p2.rotation.z = -0.09;
    p2.visible = false;
    root.add(p1, p2);
    return [p1, p2];
  };
  const entryAPlanks = makePlankPair(7.32);
  const entryBPlanks = makePlankPair(-6.58);

  // Hiding Lockers #1 (West) & #2 (East)
  const locker1 = await factory.placeProp(root, 'locker_bank', [-7.3, 0, -3.7], Math.PI / 2, 1.0);
  interactables.push({
    id: 'locker_1',
    prompt: np.enterLocker,
    object: locker1,
    kind: 'locker',
  });

  const locker2 = await factory.placeProp(root, 'locker_bank', [7.3, 0, -3.7], -Math.PI / 2, 1.0);
  interactables.push({
    id: 'locker_2',
    prompt: np.enterLocker,
    object: locker2,
    kind: 'locker',
  });

  // West Utility Breaker Box + LED
  const breakerGroup = own(new THREE.Group());
  breakerGroup.position.set(-7.55, 1.45, -2.5);
  breakerGroup.rotation.y = Math.PI / 2;
  const breakerCab = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.78, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x3b4248, metalness: 0.55, roughness: 0.5 }),
    ),
  );
  const breakerLed = own(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38d068,
        emissive: 0x26b850,
        emissiveIntensity: 1.6,
      }),
    ),
  );
  breakerLed.position.set(0.18, 0.24, 0.12);
  breakerGroup.add(breakerCab, breakerLed);
  root.add(breakerGroup);
  interactables.push({
    id: 'west_breaker',
    prompt: np.restoreBreaker,
    object: breakerGroup,
    kind: 'breaker',
  });

  // Halcyon UV Cartridge Crate (West Utility)
  const crateGroup = own(new THREE.Group());
  crateGroup.position.set(-7.25, 0.42, -1.8);
  const crateBox = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.34, 0.48),
      new THREE.MeshStandardMaterial({ color: 0x2f3831, roughness: 0.72, metalness: 0.22 }),
    ),
  );
  const flareCartridgeMesh = own(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12),
      new THREE.MeshStandardMaterial({
        color: 0x9b6cff,
        emissive: 0x7c4dff,
        emissiveIntensity: 1.8,
        roughness: 0.25,
      }),
    ),
  );
  flareCartridgeMesh.position.set(0, 0.22, 0);
  flareCartridgeMesh.rotation.z = Math.PI / 2;
  crateGroup.add(crateBox, flareCartridgeMesh);
  root.add(crateGroup);
  interactables.push({
    id: 'flare_crate',
    prompt: np.pickupUv,
    object: crateGroup,
    kind: 'flare_crate',
  });

  // Wood Plank Stack (West Utility, 4 meshes)
  const plankStackGroup = own(new THREE.Group());
  plankStackGroup.position.set(-5.75, 0.05, -1.32);
  plankStackGroup.rotation.y = 0.18;
  const plankStackMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const b = own(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.26), plankMat));
    b.position.set((i % 2) * 0.04, 0.05 + i * 0.095, (i % 2 === 0 ? -0.05 : 0.05));
    plankStackGroup.add(b);
    plankStackMeshes.push(b);
  }
  root.add(plankStackGroup);
  interactables.push({
    id: 'plank_stack',
    prompt: np.pickupPlank,
    object: plankStackGroup,
    kind: 'plank_stack',
  });

  // East Detention Snare Table + Crate + Center Floor Marker
  const snareTable = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.76, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x3b2f23, roughness: 0.78 }),
    ),
  );
  snareTable.position.set(6.3, 0.38, -1.75);
  root.add(snareTable);

  const snareCrateMesh = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.16, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x8f7a53, roughness: 0.65 }),
    ),
  );
  snareCrateMesh.position.set(6.3, 0.84, -1.75);
  root.add(snareCrateMesh);
  interactables.push({
    id: 'snare_crate',
    prompt: np.pickupSnare,
    object: snareCrateMesh,
    kind: 'snare_crate',
  });

  // Chalk/Salt snare floor ring at Center Spine
  const snareMarkerMesh = own(
    new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 28),
      new THREE.MeshBasicMaterial({
        color: 0xb89e69,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
    ),
  );
  snareMarkerMesh.rotation.x = -Math.PI / 2;
  snareMarkerMesh.position.set(0, 0.02, -0.6);
  snareMarkerMesh.visible = false;
  root.add(snareMarkerMesh);
  interactables.push({
    id: 'snare_spot_center',
    prompt: np.placeSnare,
    object: snareMarkerMesh,
    kind: 'snare_spot',
  });

  const snareFloorMesh = own(new THREE.Group());
  snareFloorMesh.position.set(0, 0.03, -0.6);
  const snareRing = own(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.028, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0xebe6db, roughness: 0.95 }),
    ),
  );
  snareRing.rotation.x = Math.PI / 2;
  const snareWire = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.015, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x999d9f, metalness: 0.8, roughness: 0.3 }),
    ),
  );
  snareFloorMesh.add(snareRing, snareWire);
  snareFloorMesh.visible = false;
  root.add(snareFloorMesh);

  // Corridor Light Switch (East wall near South arch)
  const swObj = own(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.22, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd0c6b3, roughness: 0.5 }),
    ),
  );
  swObj.position.set(3.9, 1.32, -0.95);
  root.add(swObj);
  interactables.push({
    id: 'corridor_switch',
    prompt: np.toggleCorridorLights,
    object: swObj,
    kind: 'light_switch',
  });

  // East Chalkboard w/ Night 1 clue text
  await factory.placeProp(root, 'chalkboard', [6.1, 1.55, -0.94], Math.PI, 1.0);
  const chalkTex = createChalkboardTexture(t.nightShift.chalkboard.night1Lines);
  const chalkboardMesh = own(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 1.04),
      new THREE.MeshBasicMaterial({ map: chalkTex ?? undefined, color: chalkTex ? 0xffffff : 0x1b2620 }),
    ),
  );
  chalkboardMesh.position.set(6.1, 1.55, -0.975);
  chalkboardMesh.rotation.y = Math.PI;
  root.add(chalkboardMesh);

  // Architectural dressing props (verified GLBs)
  await factory.placeProp(root, 'wall_clock', [-2.6, 2.55, 4.08], 0, 1.0);
  await factory.placeProp(root, 'exit_sign', [0, 2.65, 7.22], 0, 1.0);
  await factory.placeProp(root, 'exit_sign', [0, 2.65, -6.48], Math.PI, 1.0);
  for (const [lx, lz] of [
    [0, 2.6],
    [0, 0.2],
    [0, -2.7],
    [-4.5, -2.7],
    [4.5, -2.7],
  ] as const) {
    await factory.placeProp(root, 'fluorescent_troffer', [lx, 3.12, lz], 0, 1.0);
  }
  await factory.placeProp(root, 'bulletin_board', [-2.6, 1.55, 1.54], Math.PI, 1.0);
  await factory.placeProp(root, 'pa_speaker', [2.5, 2.75, 1.54], Math.PI, 1.0);
  await factory.placeProp(root, 'wall_radiator', [-7.55, 0, -5.8], Math.PI / 2, 1.0);
  await factory.placeProp(root, 'wall_radiator', [7.55, 0, -5.8], -Math.PI / 2, 1.0);
  await factory.placeProp(root, 'corridor_window', [-3.98, 1.55, 5.85], Math.PI / 2, 1.0);
  await factory.placeProp(root, 'corridor_window', [3.98, 1.55, 5.85], -Math.PI / 2, 1.0);

  // Readable Dark & Moody Modern Lighting (doc 02 Section 5)
  const ambient = new THREE.AmbientLight(0x16202a, 0.11);
  const hemi = new THREE.HemisphereLight(0x2a3b48, 0x0d0b0a, 0.18);

  const deskLamp = new THREE.SpotLight(0xffcf8f, 8.5, 7.5, Math.PI / 3.2, 0.5, 1.5);
  deskLamp.position.set(-1.25, 1.32, 3.52);
  deskLamp.castShadow = true;
  deskLamp.shadow.mapSize.set(512, 512);
  const deskTarget = own(new THREE.Object3D());
  deskTarget.position.set(-0.2, 0.72, 3.65);
  deskLamp.target = deskTarget;

  const boothOverhead = new THREE.PointLight(0xcfdde3, 2.6, 8.5, 1.7);
  boothOverhead.position.set(0, 2.9, 2.4);

  const vestibuleKey = new THREE.SpotLight(0xcbe0eb, 11.5, 7.5, Math.PI / 3.6, 0.55, 1.4);
  vestibuleKey.position.set(-0.2, 2.75, 5.25);
  const vestTarget = own(new THREE.Object3D());
  vestTarget.position.set(-0.2, 1.35, 4.95);
  vestibuleKey.target = vestTarget;

  const vestibuleRim = own(new THREE.PointLight(0x88b0c4, 3.6, 6.0, 1.5));
  vestibuleRim.position.set(-0.2, 2.15, 6.05);
  root.add(vestibuleRim);

  const corridorCenter = new THREE.PointLight(0xbdd4d0, 3.8, 11.0, 1.6);
  corridorCenter.position.set(0, 2.9, -2.5);

  const westUtility = new THREE.PointLight(0x9fb8b6, 2.8, 9.0, 1.7);
  westUtility.position.set(-4.5, 2.9, -2.7);

  const eastDetention = new THREE.PointLight(0x9fb8b6, 2.8, 9.0, 1.7);
  eastDetention.position.set(4.5, 2.9, -2.7);

  const emergencyRed = new THREE.PointLight(0xd92e2e, 0, 12.0, 1.6);
  emergencyRed.position.set(0, 2.6, 0.3);

  const crtGlow = new THREE.PointLight(0x4be37d, 0.85, 2.4, 1.8);
  crtGlow.position.set(0.85, 1.15, 3.25);

  root.add(deskTarget, vestTarget);
  const lights: THREE.Light[] = [
    ambient,
    hemi,
    deskLamp,
    boothOverhead,
    vestibuleKey,
    corridorCenter,
    westUtility,
    eastDetention,
    emergencyRed,
    crtGlow,
  ];
  for (const l of lights) root.add(l);

  const lightsBundle: NightShiftLightsBundle = {
    ambient,
    hemi,
    deskLamp,
    boothOverhead,
    vestibuleKey,
    corridorCenter,
    westUtility,
    eastDetention,
    emergencyRed,
    crtGlow,
  };

  const applyLightingMood = (mood: LightingMood, timeSec: number): void => {
    const moodMap: Record<LightingMood, [number, number, number, number, number]> = {
      normal_lamp_on: [1.0, 1.0, 1.0, 1.0, 0.0],
      normal_lamp_off: [0.85, 0.0, 1.15, 0.9, 0.0],
      breaker_out: [0.35, 0.0, 0.45, 0.0, 0.6],
      corridor_switch_off: [0.7, 1.0, 1.0, 0.15, 0.0],
      lockdown_prep_red: [0.45, 0.3, 0.5, 0.18, 2.2 + 1.8 * Math.sin(timeSec * 4.0)],
      lockdown_hunt: [0.28, 0.1, 0.3, 0.08, 1.2 + 1.2 * Math.sin(timeSec * 2.4)],
      flare_flash: [1.0, 1.0, 1.0, 1.0, 0.0],
      jumpscare_rim: [0.1, 0.0, 0.0, 0.0, 0.8],
    };
    const [ambM, lampM, vestM, corrM, redVal] = moodMap[mood];
    ambient.intensity = 0.11 * ambM;
    hemi.intensity = 0.18 * ambM;
    deskLamp.intensity = 8.5 * lampM;
    vestibuleKey.intensity = 11.5 * vestM;
    vestibuleRim.intensity = 3.6 * vestM;
    boothOverhead.intensity = 2.6 * (mood === 'breaker_out' ? 0.0 : corrM);
    corridorCenter.intensity = 3.8 * corrM;
    westUtility.intensity = 2.8 * corrM;
    eastDetention.intensity = 2.8 * corrM;
    emergencyRed.intensity = Math.max(0, redVal);
    crtGlow.intensity = mood === 'breaker_out' ? 0.15 : 0.85;
  };

  const nightShiftHub: NightShiftHubHandles = {
    lights: lightsBundle,
    shutterMesh,
    glassMesh,
    reflectionOverlay,
    handprintsDecal,
    crackDecal,
    sideDoorPivot,
    entryADoorPivot,
    entryBDoorPivot,
    entryAPlanks,
    entryBPlanks,
    plankStackMeshes,
    snareCrateMesh,
    snareFloorMesh,
    snareMarkerMesh,
    flareCartridgeMesh,
    breakerLed,
    chalkboardMesh,
    applyLightingMood,
    getCollidersForState: getActiveNightShiftColliders,
  };

  return {
    root,
    colliders: getActiveNightShiftColliders({
      entryABreached: false,
      entryBBreached: false,
      sideDoorOpen: false,
    }),
    interactables,
    spawn: new THREE.Vector3(-0.2, 1.65, 2.55),
    spawnYaw: Math.PI, // Faces +Z reception glass & Entry A
    lights,
    nightShiftHub,
  };
}

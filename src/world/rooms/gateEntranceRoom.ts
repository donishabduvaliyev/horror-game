/** Lightweight rainy night street and 2-story exterior of Alderbrook Municipal School No. 14. */
import * as THREE from 'three';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { ProceduralTextures } from '../ProceduralTextures.ts';
import type { RoomBuildResult, RoomFactory, InteractableTarget } from '../RoomFactory.ts';
import type { BoxCollider } from '../CollisionSystem.ts';

type FramedDoorFn = (
  factory: RoomFactory,
  parent: THREE.Group,
  pos: [number, number, number],
  rotY: number,
) => Promise<THREE.Group>;

function own<T extends THREE.Object3D>(parent: THREE.Group, obj: T): T {
  obj.userData.ownedByRoom = true;
  parent.add(obj);
  return obj;
}

function addBox(
  parent: THREE.Group,
  size: [number, number, number],
  pos: [number, number, number],
  mat: THREE.Material,
  rot?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  return own(parent, mesh);
}

function addCylinder(
  parent: THREE.Group,
  radius: number,
  height: number,
  pos: [number, number, number],
  mat: THREE.Material,
  segments = 12,
  rot?: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, segments), mat);
  mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  return own(parent, mesh);
}

export async function buildGateEntranceRoom(
  factory: RoomFactory,
  placeFramedDoor: FramedDoorFn,
  lang: Language = 'en',
): Promise<RoomBuildResult> {
  const t = getTranslations(lang);
  const root = new THREE.Group();
  root.name = 'Room_gate_entrance';
  const colliders: BoxCollider[] = [];
  const interactables: InteractableTarget[] = [];
  const lights: THREE.Light[] = [];

  // Shared exterior materials (all disposed via RoomFactory.disposeRoomGroup on room exit)
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: ProceduralTextures.createAsphaltRoad(10, 1),
    roughness: 0.34,
    metalness: 0.08,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: ProceduralTextures.createSidewalkConcrete(14, 1),
    roughness: 0.68,
  });
  const walkwayMat = new THREE.MeshStandardMaterial({
    map: ProceduralTextures.createSidewalkConcrete(1, 3),
    roughness: 0.64,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x5c6064, roughness: 0.84 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x151d17, roughness: 0.96 });
  const brickMat = new THREE.MeshStandardMaterial({
    map: ProceduralTextures.createExteriorBrick(7, 3),
    roughness: 0.88,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.52, metalness: 0.72 });
  const aluminumMat = new THREE.MeshStandardMaterial({ color: 0x62676b, roughness: 0.42, metalness: 0.7 });
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x0a1017, roughness: 0.14, metalness: 0.15 });
  const litWindowMat = new THREE.MeshStandardMaterial({
    color: 0x5e7d80,
    emissive: 0x6e9a9c,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const darkBuildingMat = new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: 0.94 });

  // 1. Street, sidewalk, curb, school lawn & opposite neighborhood silhouettes
  const road = new THREE.Mesh(new THREE.PlaneGeometry(56, 9.0), asphaltMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, 10.1);
  own(root, road);

  const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(56, 3.9), sidewalkMat);
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(0, 0.02, 3.55);
  own(root, sidewalk);
  addBox(root, [56, 0.14, 0.24], [0, 0.05, 5.62], concreteMat); // front curb

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(48, 7.8), lawnMat);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, 0, -2.3);
  own(root, lawn);

  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.6), walkwayMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.025, -2.2);
  own(root, walkway);

  addBox(root, [56, 0.14, 3.2], [0, 0.05, 16.2], concreteMat); // far sidewalk
  for (const [bx, bh, bw] of [[-16, 7.2, 6.2], [-8, 8.6, 6.0], [0, 6.8, 6.4], [8, 9.0, 5.8], [16, 7.4, 6.2]] as const) {
    addBox(root, [bw, bh, 5.2], [bx, bh / 2, 19.6], darkBuildingMat);
  }

  // 2. Perimeter brick/concrete fence + instanced iron pickets + gate + demolition notice
  await factory.placeProp(root, 'school_gate', [0, 0, 1.6], 0);

  for (const cx of [-10.915, 10.915]) {
    addBox(root, [18.17, 0.52, 0.24], [cx, 0.26, 1.6], concreteMat);
    addBox(root, [18.17, 0.045, 0.05], [cx, 0.72, 1.6], ironMat);
    addBox(root, [18.17, 0.045, 0.05], [cx, 1.78, 1.6], ironMat);
  }
  const piers = [-15.2, -10.7, -6.2, 6.2, 10.7, 15.2];
  for (const px of piers) {
    addBox(root, [0.36, 1.96, 0.36], [px, 0.98, 1.6], concreteMat);
    addBox(root, [0.42, 0.07, 0.42], [px, 1.98, 1.6], concreteMat);
  }

  const picketXs: number[] = [];
  for (const [start, end] of [[-19.5, -2.05], [2.05, 19.5]] as const) {
    for (let x = start; x <= end; x += 0.28) {
      if (piers.some((px) => Math.abs(x - px) < 0.26)) continue;
      picketXs.push(x);
    }
  }
  const pickets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, 1.24, 0.026), ironMat, picketXs.length);
  const dummy = new THREE.Object3D();
  picketXs.forEach((px, idx) => {
    dummy.position.set(px, 1.22, 1.6);
    dummy.updateMatrix();
    pickets.setMatrixAt(idx, dummy.matrix);
  });
  pickets.instanceMatrix.needsUpdate = true;
  own(root, pickets);

  // Municipal closure / demolition sign beside the right gate pillar
  addBox(root, [0.05, 1.55, 0.05], [2.25, 0.775, 1.82], ironMat);
  addBox(root, [0.82, 0.62, 0.03], [2.25, 1.28, 1.85], concreteMat);
  const noticeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.57),
    new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createClosureNotice(t.world3d.closureNotice),
      roughness: 0.72,
    }),
  );
  noticeFace.position.set(2.25, 1.28, 1.87);
  own(root, noticeFace);

  // 3. Two sodium-vapor streetlamps along sidewalk curb
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd28a,
    emissive: 0xffa83e,
    emissiveIntensity: 3.4,
    roughness: 0.2,
  });
  for (const sx of [-5.2, 5.6]) {
    addCylinder(root, 0.07, 5.0, [sx, 2.5, 5.38], ironMat, 10);
    addBox(root, [0.07, 0.07, 1.35], [sx, 5.06, 5.95], ironMat, [-0.16, 0, 0]);
    addBox(root, [0.28, 0.10, 0.44], [sx, 5.14, 6.55], aluminumMat);
    addBox(root, [0.22, 0.03, 0.34], [sx, 5.08, 6.55], lampGlowMat);

    const sodium = new THREE.PointLight(0xffb45a, 8.5, 18.0, 1.45);
    sodium.position.set(sx, 4.85, 6.45);
    root.add(sodium);
    lights.push(sodium);
  }

  // 4. Compact low-poly parked sedan at West curb (zero lights, outside bounds)
  const carPaintMat = new THREE.MeshStandardMaterial({ color: 0x1b2633, roughness: 0.36, metalness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.88 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x8f1a1a, emissive: 0xb51c1c, emissiveIntensity: 1.4 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffe4b3, emissive: 0xffd792, emissiveIntensity: 1.1 });

  addBox(root, [4.1, 0.56, 1.72], [-4.6, 0.50, 7.1], carPaintMat);
  addBox(root, [2.05, 0.48, 1.48], [-4.75, 1.00, 7.1], carPaintMat);
  addBox(root, [2.08, 0.36, 1.50], [-4.75, 1.00, 7.1], darkGlassMat);
  for (const wx of [-5.88, -3.32]) {
    for (const wz of [6.30, 7.90]) {
      addCylinder(root, 0.30, 0.22, [wx, 0.30, wz], tireMat, 12, [Math.PI / 2, 0, 0]);
    }
  }
  for (const lz of [6.52, 7.68]) {
    addBox(root, [0.05, 0.14, 0.24], [-6.66, 0.58, lz], tailMat);
    addBox(root, [0.05, 0.14, 0.24], [-2.54, 0.56, lz], headMat);
  }

  // 5. Two-story exterior of Alderbrook Municipal School No. 14
  addBox(root, [28.0, 8.4, 8.0], [0, 4.2, -10.0], brickMat);
  addBox(root, [28.3, 0.72, 8.2], [0, 0.36, -10.0], concreteMat); // plinth
  addBox(root, [28.3, 0.24, 8.2], [0, 4.18, -10.0], concreteMat); // belt course
  addBox(root, [28.5, 0.36, 8.4], [0, 8.48, -10.0], concreteMat); // parapet cornice

  // Entrance Portico & Sign
  addBox(root, [4.6, 0.06, 1.85], [0, 0.03, -5.08], concreteMat);
  addBox(root, [5.0, 0.56, 2.1], [0, 3.30, -5.0], concreteMat);
  addBox(root, [0.38, 3.04, 0.38], [-2.15, 1.54, -4.22], concreteMat);
  addBox(root, [0.38, 3.04, 0.38], [2.15, 1.54, -4.22], concreteMat);

  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.50),
    new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createSchoolSign(t.world3d.schoolSign),
      roughness: 0.65,
    }),
  );
  signPlane.position.set(0, 3.30, -3.94);
  own(root, signPlane);

  for (const sx of [-0.82, 0.82]) {
    addBox(root, [0.40, 2.08, 0.05], [sx, 1.25, -5.97], darkGlassMat);
    addBox(root, [0.44, 0.05, 0.07], [sx, 0.20, -5.96], aluminumMat);
    addBox(root, [0.44, 0.05, 0.07], [sx, 2.30, -5.96], aluminumMat);
  }

  // Portico overhead lamp
  addBox(root, [0.42, 0.08, 0.42], [0, 2.98, -4.95], new THREE.MeshStandardMaterial({
    color: 0xd9eef5,
    emissive: 0xcbe5ee,
    emissiveIntensity: 2.6,
    roughness: 0.2,
  }));
  const entryLight = new THREE.PointLight(0xd2e4ee, 4.8, 11.5, 1.45);
  entryLight.position.set(0, 2.84, -4.85);
  root.add(entryLight);
  lights.push(entryLight);

  // Symmetrical 2-story windows (1 cold glowing classroom window at [+4.4, 5.95])
  const winXs = [-10.8, -7.6, -4.4, 4.4, 7.6, 10.8];
  const winSpecs: Array<[number, number, boolean]> = [];
  for (const wx of winXs) {
    winSpecs.push([wx, 2.0, false]);
    winSpecs.push([wx, 5.95, wx === 4.4]);
  }
  for (const wx of [-1.7, 0, 1.7]) {
    winSpecs.push([wx, 5.95, false]);
  }
  for (const [wx, wy, isLit] of winSpecs) {
    addBox(root, [1.80, 1.65, 0.05], [wx, wy, -5.98], isLit ? litWindowMat : darkGlassMat);
    addBox(root, [1.96, 0.10, 0.14], [wx, wy - 0.86, -5.94], concreteMat); // sill
    addBox(root, [1.96, 0.14, 0.10], [wx, wy + 0.88, -5.95], concreteMat); // lintel
    addBox(root, [0.05, 1.65, 0.07], [wx, wy, -5.95], aluminumMat);
    addBox(root, [1.80, 0.05, 0.07], [wx, wy + 0.15, -5.95], aluminumMat);
  }

  // Night atmosphere fill
  lights.push(new THREE.HemisphereLight(0x2d3f58, 0x101318, 0.42));
  lights.push(new THREE.AmbientLight(0x1b2430, 0.28));

  // Single interactable door at school portico
  const entryDoor = await placeFramedDoor(factory, root, [0, 0, -5.90], 0);
  interactables.push({
    id: 'school_main_doors',
    prompt: t.prompts.gateUnlock,
    object: entryDoor,
    kind: 'door',
    doorId: 'school_main_doors',
  });

  // Tight movement bounds to limit exterior traversal & load
  colliders.push({ minX: -5.0, maxX: 5.0, minZ: 5.40, maxZ: 6.2 }); // sidewalk curb edge
  colliders.push({ minX: -14.0, maxX: 14.0, minZ: -7.0, maxZ: -5.80 }); // school facade
  colliders.push({ minX: -4.5, maxX: -3.1, minZ: -6.5, maxZ: 6.0 }); // West approach limit
  colliders.push({ minX: 3.1, maxX: 4.5, minZ: -6.5, maxZ: 6.0 }); // East approach limit
  colliders.push({ minX: -4.0, maxX: -1.42, minZ: 1.38, maxZ: 1.82 }); // West fence & pillar
  colliders.push({ minX: 1.42, maxX: 4.0, minZ: 1.38, maxZ: 1.82 }); // East fence & pillar
  colliders.push({ minX: -2.35, maxX: -1.95, minZ: -4.45, maxZ: -4.00 }); // West portico pillar
  colliders.push({ minX: 1.95, maxX: 2.35, minZ: -4.45, maxZ: -4.00 }); // East portico pillar

  return {
    root,
    colliders,
    interactables,
    spawn: new THREE.Vector3(0, 1.65, 4.9),
    spawnYaw: 0,
    lights,
  };
}

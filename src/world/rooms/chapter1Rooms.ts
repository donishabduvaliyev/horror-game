/** Builders for all 6 Chapter I spaces using sculpted Blender architectural & prop GLBs. */
import * as THREE from 'three';
import type { RoomId } from '../../core/GameState.ts';
import type { RoomVariantDelta } from '../../directors/MemoryDirector.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { ProceduralTextures } from '../ProceduralTextures.ts';
import type { RoomBuildResult, RoomFactory, InteractableTarget } from '../RoomFactory.ts';
import type { BoxCollider } from '../CollisionSystem.ts';
import { buildGateEntranceRoom } from './gateEntranceRoom.ts';
import { addDoorPlaque, buildExpandedSchoolRoom } from './expandedSchoolRooms.ts';
import { buildNightShiftHubRoom } from './nightShiftHubRoom.ts';

function addFluorescentPool(
  parent: THREE.Group,
  lights: THREE.Light[],
  x: number,
  y: number,
  z: number,
  intensity: number,
  color = 0xd6ecee,
): THREE.PointLight {
  const pt = new THREE.PointLight(color, intensity, 10.5, 1.8);
  pt.position.set(x, y, z);
  parent.add(pt);
  lights.push(pt);
  return pt;
}

async function placeFramedDoor(
  factory: RoomFactory,
  parent: THREE.Group,
  pos: [number, number, number],
  rotY: number,
): Promise<THREE.Group> {
  await factory.placeProp(parent, 'door_frame', pos, rotY);
  // Hinge sits 0.45m left of frame center in local frame coordinates
  const offset = new THREE.Vector3(-0.45, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  return factory.placeProp(parent, 'school_door', [pos[0] + offset.x, pos[1], pos[2] + offset.z], rotY);
}

export async function buildChapter1Room(
  roomId: RoomId,
  factory: RoomFactory,
  delta: RoomVariantDelta,
  stateFlags: { pickedUpKeys: boolean; pickedUpCamera: boolean },
  fromDoorId: string | null = null,
  lang: Language = 'en',
  activePeriod = 1,
  epilogueMode?: 'departure' | 'continuity',
): Promise<RoomBuildResult> {
  const t = getTranslations(lang);
  const root = new THREE.Group();
  root.name = `Room_${roomId}`;
  const colliders: BoxCollider[] = [];
  const interactables: InteractableTarget[] = [];
  const lights: THREE.Light[] = [];

  const loader = factory.getLoader();

  if (roomId === 'apartment') {
    const [woodPbr, plasterPbr] = await Promise.all([
      loader.loadPbrSet('wood', 3, 3),
      loader.loadPbrSet('plaster', 3, 2),
    ]);

    const floorMat = woodPbr
      ? new THREE.MeshStandardMaterial({
          map: woodPbr.map,
          normalMap: woodPbr.normalMap,
          normalScale: new THREE.Vector2(0.7, 0.7),
          roughnessMap: woodPbr.roughnessMap,
          roughness: 0.78,
        })
      : new THREE.MeshStandardMaterial({
          map: ProceduralTextures.createWoodFloor(3, 3),
          roughness: 0.68,
        });
    const wallMat = plasterPbr
      ? new THREE.MeshStandardMaterial({
          color: 0x8c7f70,
          map: plasterPbr.map,
          normalMap: plasterPbr.normalMap,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughnessMap: plasterPbr.roughnessMap,
          roughness: 0.9,
        })
      : new THREE.MeshStandardMaterial({
          map: ProceduralTextures.createApartmentWall(2, 1),
          roughness: 0.86,
        });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.92 });
    factory.createBoxShell(root, colliders, 5.4, 2.8, 5.4, floorMat, wallMat, ceilMat, true);

    // Rain-frosted window + cast-iron radiator below it
    await factory.placeProp(root, 'corridor_window', [-0.95, 0.72, -2.59], Math.PI);
    const rainGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 1.32),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createRainWindowTexture(),
        emissive: 0x101c2b,
        emissiveIntensity: 0.75,
        roughness: 0.12,
      }),
    );
    rainGlass.position.set(-0.95, 1.47, -2.58);
    rainGlass.userData.ownedByRoom = true;
    root.add(rainGlass);
    await factory.placeProp(root, 'wall_radiator', [-0.95, 0, -2.50], Math.PI);

    // Apartment desk, articulated lamp, sculpted key ring, DSLR camera
    await factory.placeProp(root, 'apartment_desk', [0.92, 0, -2.18], Math.PI);
    colliders.push({ minX: 0.22, maxX: 1.62, minZ: -2.54, maxZ: -1.82 });

    await factory.placeProp(root, 'desk_lamp', [0.38, 0.76, -2.32], Math.PI - 0.55);
    const warmLamp = new THREE.PointLight(0xffb869, 6.2, 8.2, 1.8);
    warmLamp.position.set(0.55, 1.20, -2.12);
    warmLamp.castShadow = true;
    warmLamp.shadow.bias = -0.0004;
    root.add(warmLamp);
    lights.push(warmLamp);

    const windowFill = new THREE.PointLight(0x4c6b8a, 1.35, 5.8, 1.7);
    windowFill.position.set(-0.95, 1.48, -1.9);
    root.add(windowFill);
    lights.push(windowFill);

    const hemi = new THREE.HemisphereLight(0x3a4a5c, 0x241b14, 0.35);
    root.add(hemi);
    lights.push(hemi);

    const amb = new THREE.AmbientLight(0x4d4339, 0.38);
    root.add(amb);
    lights.push(amb);

    if (epilogueMode === 'departure') {
      const epilogueSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.006, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.72 }),
      );
      epilogueSheet.position.set(0.92, 0.768, -2.06);
      epilogueSheet.rotation.y = 0.14;
      epilogueSheet.userData.ownedByRoom = true;
      root.add(epilogueSheet);

      const ruledInk = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.36),
        new THREE.MeshBasicMaterial({
          map: ProceduralTextures.createHiddenClueOverlay(
            ['ALDERBROOK NO. 14 — ATTENDANCE', '21. _____________________'],
            '#22252a',
          ),
          transparent: true,
        }),
      );
      ruledInk.rotation.x = -Math.PI / 2;
      ruledInk.rotation.z = 0.14;
      ruledInk.position.set(0.92, 0.772, -2.06);
      ruledInk.userData.ownedByRoom = true;
      root.add(ruledInk);
    } else if (epilogueMode === 'continuity') {
      await factory.placeProp(root, 'attendance_register', [0.92, 0.765, -2.06], 0.18);
    } else {
      if (!stateFlags.pickedUpKeys) {
        const keysObj = await factory.placeProp(root, 'key_ring', [1.06, 0.762, -1.98], 0.4, 1.6);
        interactables.push({
          id: 'apt_keys',
          prompt: t.prompts.aptKeys,
          object: keysObj,
          kind: 'keys',
        });
      }

      if (!stateFlags.pickedUpCamera) {
        const camObj = await factory.placeProp(root, 'dslr_camera', [0.76, 0.76, -2.12], Math.PI + 0.32);
        interactables.push({
          id: 'apt_camera',
          prompt: t.prompts.aptCamera,
          object: camObj,
          kind: 'camera',
        });
      }
    }

    const frontDoor = await placeFramedDoor(factory, root, [0, 0, 2.59], 0);
    interactables.push({
      id: 'apt_front_door',
      prompt: t.prompts.aptDrive,
      object: frontDoor,
      kind: 'door',
      doorId: 'apt_front_door',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(0, 1.65, 1.1),
      spawnYaw: 0,
      lights,
    };
  }

  if (roomId === 'gate_entrance') {
    return buildGateEntranceRoom(factory, placeFramedDoor, lang);
  }

  // Shared School PBR Materials (ambientCG photogrammetry scans with procedural fallback)
  const floorTileX = roomId === 'main_corridor' ? 2 : roomId === 'archive_door' ? 2 : 4;
  const floorTileY = roomId === 'main_corridor' ? 13 : roomId === 'archive_door' ? 2 : 4;
  const wallTileX = roomId === 'main_corridor' ? 10 : 4;

  const [terrazzoPbr, plasterPbr, ceilingPbr] = await Promise.all([
    loader.loadPbrSet('terrazzo', floorTileX, floorTileY),
    loader.loadPbrSet('plaster', wallTileX, 2),
    loader.loadPbrSet('ceiling', floorTileX, floorTileY),
  ]);

  const terrazzoMat = terrazzoPbr
    ? new THREE.MeshStandardMaterial({
        map: terrazzoPbr.map,
        normalMap: terrazzoPbr.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: terrazzoPbr.roughnessMap,
        roughness: 0.75,
        metalness: 0.04,
      })
    : new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createTerrazzo(floorTileX, floorTileY),
        roughnessMap: ProceduralTextures.createTerrazzoRoughness(floorTileX, floorTileY),
        roughness: 0.52,
        metalness: 0.04,
      });

  const wallMat = plasterPbr
    ? new THREE.MeshStandardMaterial({
        color: 0x9aa89b,
        map: plasterPbr.map,
        normalMap: plasterPbr.normalMap,
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughnessMap: plasterPbr.roughnessMap,
        roughness: 0.88,
      })
    : new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createCinderblockSage(wallTileX, 2),
        bumpMap: ProceduralTextures.createCinderblockBump(wallTileX, 2),
        bumpScale: 0.015,
        roughness: 0.84,
      });

  const ceilMat = ceilingPbr
    ? new THREE.MeshStandardMaterial({
        map: ceilingPbr.map,
        normalMap: ceilingPbr.normalMap,
        normalScale: new THREE.Vector2(0.5, 0.5),
        roughnessMap: ceilingPbr.roughnessMap,
        roughness: 0.9,
      })
    : new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createAcousticCeiling(floorTileX, floorTileY),
        roughness: 0.9,
      });

  if (roomId === 'night_shift_hub') {
    return buildNightShiftHubRoom(factory, { terrazzoMat, wallMat, ceilMat }, placeFramedDoor, lang);
  }

  if (
    roomId === 'classroom_205' ||
    roomId === 'classroom_206' ||
    roomId === 'faculty_office' ||
    roomId === 'infinite_corridor' ||
    roomId === 'infinite_classroom' ||
    roomId === 'attendance_hall'
  ) {
    return buildExpandedSchoolRoom(
      roomId,
      factory,
      delta,
      { terrazzoMat, wallMat, ceilMat },
      placeFramedDoor,
      addFluorescentPool,
      fromDoorId,
      lang,
      activePeriod,
    );
  }

  if (roomId === 'reception') {
    factory.createBoxShell(root, colliders, 8.2, 3.2, 7.6, terrazzoMat, wallMat, ceilMat, true);

    await factory.placeProp(root, 'fluorescent_troffer', [0, 3.16, -1.2], 0);
    await factory.placeProp(root, 'fluorescent_troffer', [0, 3.16, 1.6], 0);
    addFluorescentPool(root, lights, 0, 2.95, -1.0, 3.1);
    addFluorescentPool(root, lights, 0, 2.95, 1.6, 2.1);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.18));
    lights.push(new THREE.AmbientLight(0x2a3234, 0.14));

    await factory.placeProp(root, 'teacher_desk', [-1.85, 0, -0.8], Math.PI / 2);
    await factory.placeProp(root, 'classroom_chair', [-2.52, 0, -0.82], -Math.PI / 2 + 0.12);
    colliders.push({ minX: -2.80, maxX: -1.35, minZ: -1.6, maxZ: 0.0 });
    await factory.placeProp(root, 'wall_clock', [-2.3, 2.45, -3.66], Math.PI);
    await factory.placeProp(root, 'bulletin_board', [2.2, 1.55, -3.67], Math.PI);
    await factory.placeProp(root, 'wall_radiator', [3.88, 0, 0.2], Math.PI / 2);
    await factory.placeProp(root, 'exit_sign', [0, 3.16, -3.45], 0);

    const regObj = await factory.placeProp(root, 'attendance_register', [-1.72, 0.764, -0.55], -Math.PI / 2 + 0.15);
    interactables.push({
      id: 'attendance_register',
      prompt: t.prompts.inspectRegister,
      object: regObj,
      kind: 'register',
    });

    // Reception CRT Archive Terminal on east side table
    const recTable = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.76, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x3b2f23, roughness: 0.75 }),
    );
    recTable.position.set(2.95, 0.38, -2.1);
    recTable.userData.ownedByRoom = true;
    root.add(recTable);
    colliders.push({ minX: 2.48, maxX: 3.42, minZ: -2.45, maxZ: -1.75 });
    const recTerminal = await factory.placeProp(root, 'archive_terminal', [2.95, 0.76, -2.1], Math.PI - 0.35);
    const recCrtGlow = new THREE.PointLight(0x4be37d, 0.55, 2.2, 1.5);
    recCrtGlow.position.set(2.8, 1.15, -1.75);
    root.add(recCrtGlow);
    lights.push(recCrtGlow);
    interactables.push({
      id: 'reception_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: recTerminal,
      kind: 'archive_terminal',
    });

    const hallDoor = await placeFramedDoor(factory, root, [0, 0, -3.68], 0);
    interactables.push({
      id: 'to_main_corridor',
      prompt: t.prompts.enterMainCorridor,
      object: hallDoor,
      kind: 'door',
      doorId: 'to_main_corridor',
    });

    const frontExitDoor = await placeFramedDoor(factory, root, [0, 0, 3.68], Math.PI);
    interactables.push({
      id: 'reception_exit_door',
      prompt: delta.receptionExitTrapped ? t.prompts.tryFrontExitDoors : t.prompts.exitToGate,
      object: frontExitDoor,
      kind: 'door',
      doorId: 'reception_exit_door',
    });

    const spawnPos =
      fromDoorId === 'back_to_reception'
        ? new THREE.Vector3(0, 1.65, -2.4)
        : new THREE.Vector3(0, 1.65, 2.5);
    const spawnYaw = fromDoorId === 'back_to_reception' ? Math.PI : 0;

    return {
      root,
      colliders,
      interactables,
      spawn: spawnPos,
      spawnYaw,
      lights,
      crtCameraTarget: {
        position: new THREE.Vector3(2.68, 1.14, -1.37),
        lookAt: new THREE.Vector3(2.95, 1.13, -2.10),
      },
      shotTargetZone: { id: 'reception', center: new THREE.Vector3(-0.8, 1.2, -1.0) },
      hallucinationAnchors: [
        {
          id: 'reception_ne_corner',
          position: [2.8, 0, -2.7],
          yaw: Math.PI - 0.5,
          allowedModes: ['corner_stare'],
        },
        {
          id: 'reception_door_peek',
          position: [0.95, 0, -3.05],
          yaw: Math.PI - 0.35,
          allowedModes: ['doorway_peek'],
          recoilOffset: [-0.7, 0, 0.65],
        },
      ],
    };
  }

  if (roomId === 'main_corridor') {
    factory.createBoxShell(root, colliders, 3.8, 3.1, 26.0, terrazzoMat, wallMat, ceilMat, true);

    const dimFactor = delta.lightingPreset === 'blackout' ? 0 : delta.lightingPreset === 'flicker_dim' ? 0.72 : 1.0;
    let flickerLight: THREE.PointLight | undefined;
    for (const z of [9.0, 2.5, -4.0, -10.0]) {
      await factory.placeProp(root, 'fluorescent_troffer', [0, 3.06, z], Math.PI / 2);
      // Leave z = -4.0 tube dead so a deep shadow gap separates the player from the far corridor
      if (z === -4.0) continue;
      const baseIntensity = z === -10.0 ? 2.2 : 2.9;
      const pl = addFluorescentPool(root, lights, 0, 2.85, z, baseIntensity * dimFactor);
      if (z === -10.0) flickerLight = pl;
    }
    lights.push(new THREE.HemisphereLight(0x4c5d63, 0x0e1011, 0.18 * Math.max(0.1, dimFactor)));
    lights.push(new THREE.AmbientLight(0x262e30, 0.14 * Math.max(0.1, dimFactor)));

    // Haunting red EXIT glow rim behind The Substitute at the far end
    await factory.placeProp(root, 'exit_sign', [0, 3.08, -12.55], 0);
    const exitRim = new THREE.PointLight(0xd92626, 2.2 * Math.max(0.35, dimFactor), 7.5, 1.6);
    exitRim.position.set(0, 2.55, -12.1);
    root.add(exitRim);
    lights.push(exitRim);

    await factory.placeProp(root, 'pa_speaker', [1.74, 2.55, 6.2], Math.PI / 2);
    await factory.placeProp(root, 'wall_clock', [-1.76, 2.38, 3.2], -Math.PI / 2);
    await factory.placeProp(root, 'bulletin_board', [1.77, 1.55, 8.2], Math.PI / 2);
    await factory.placeProp(root, 'wall_radiator', [1.70, 0, -1.0], Math.PI / 2);
    await factory.placeProp(root, 'corridor_window', [1.78, 0.85, -1.0], Math.PI / 2);
    await factory.placeProp(root, 'locker_bank', [-1.58, 0, 5.2], -Math.PI / 2);
    colliders.push({ minX: -1.82, maxX: -1.35, minZ: 4.65, maxZ: 5.75 });

    if (delta.extraLockerBank) {
      await factory.placeProp(root, 'locker_bank', [-1.58, 0, -3.2], -Math.PI / 2);
      colliders.push({ minX: -1.82, maxX: -1.35, minZ: -3.75, maxZ: -2.65 });
    }

    const backDoor = await placeFramedDoor(factory, root, [0, 0, 12.88], 0);
    interactables.push({
      id: 'back_to_reception',
      prompt: t.prompts.returnReception,
      object: backDoor,
      kind: 'door',
      doorId: 'back_to_reception',
    });

    const door204 = await placeFramedDoor(factory, root, [1.78, 0, 3.5], -Math.PI / 2);
    addDoorPlaque(root, '204', [1.69, 1.85, 4.18], -Math.PI / 2);
    interactables.push({
      id: 'door_204',
      prompt: t.prompts.enter204,
      object: door204,
      kind: 'door',
      doorId: 'door_204',
    });

    const door205 = await placeFramedDoor(factory, root, [-1.78, 0, 1.0], Math.PI / 2);
    addDoorPlaque(root, '205', [-1.69, 1.85, 0.32], Math.PI / 2);
    interactables.push({
      id: 'door_205',
      prompt: t.prompts.enter205,
      object: door205,
      kind: 'door',
      doorId: 'door_205',
    });

    const door206 = await placeFramedDoor(factory, root, [1.78, 0, -5.5], -Math.PI / 2);
    addDoorPlaque(root, '206', [1.69, 1.85, -4.82], -Math.PI / 2);
    interactables.push({
      id: 'door_206',
      prompt: t.prompts.enter206,
      object: door206,
      kind: 'door',
      doorId: 'door_206',
    });

    const doorFaculty = await placeFramedDoor(factory, root, [-1.78, 0, -8.0], Math.PI / 2);
    addDoorPlaque(root, t.world3d.plaqueFaculty, [-1.69, 1.85, -8.68], Math.PI / 2, 0.48, 0.14);
    interactables.push({
      id: 'door_faculty',
      prompt: t.prompts.enterFaculty,
      object: doorFaculty,
      kind: 'door',
      doorId: 'door_faculty',
    });

    const archiveDoor = await placeFramedDoor(factory, root, [0, 0, -12.88], 0);
    addDoorPlaque(root, t.world3d.plaqueArchive, [0.8, 1.85, -12.78], 0, 0.46, 0.14);
    interactables.push({
      id: 'stair_archive_door',
      prompt: t.prompts.checkArchiveStairwell,
      object: archiveDoor,
      kind: 'door',
      doorId: 'stair_archive_door',
    });

    let spawnPos = new THREE.Vector3(0, 1.65, 11.2);
    let spawnYaw = 0;
    let substituteAnchor: [number, number, number] = [0, 0, -10.8];

    if (fromDoorId === 'exit_204') {
      spawnPos = new THREE.Vector3(0.85, 1.65, 3.5);
      spawnYaw = Math.PI * 0.5;
    } else if (fromDoorId === 'exit_205') {
      spawnPos = new THREE.Vector3(-0.85, 1.65, 1.0);
      spawnYaw = -Math.PI * 0.5;
    } else if (fromDoorId === 'exit_206') {
      spawnPos = new THREE.Vector3(0.85, 1.65, -5.5);
      spawnYaw = Math.PI * 0.5;
    } else if (fromDoorId === 'exit_faculty') {
      spawnPos = new THREE.Vector3(-0.85, 1.65, -8.0);
      spawnYaw = -Math.PI * 0.5;
    } else if (fromDoorId === 'back_from_archive') {
      spawnPos = new THREE.Vector3(0, 1.65, -11.2);
      spawnYaw = Math.PI;
      // Place The Substitute at the opposite south end so it never spawns behind/on top of the player
      substituteAnchor = [0, 0, 10.2];
    }

    return {
      root,
      colliders,
      interactables,
      spawn: spawnPos,
      spawnYaw,
      lights,
      flickerLight,
      substituteAnchor,
      shotTargetZone: { id: 'main_corridor', center: new THREE.Vector3(0, 1.4, -2.0) },
      hallucinationAnchors: [
        {
          id: 'corridor_north_end',
          position: [0, 0, -10.8],
          yaw: Math.PI,
          allowedModes: ['lunge_fakeout', 'corner_stare'],
        },
        {
          id: 'corridor_south_end',
          position: [0, 0, 10.2],
          yaw: 0,
          allowedModes: ['lunge_fakeout', 'corner_stare'],
        },
        {
          id: 'corridor_205_peek',
          position: [-1.15, 0, 1.0],
          yaw: -Math.PI / 2,
          allowedModes: ['doorway_peek'],
          recoilOffset: [0, 0, 0.72],
        },
        {
          id: 'corridor_206_peek',
          position: [1.15, 0, -5.5],
          yaw: Math.PI / 2,
          allowedModes: ['doorway_peek'],
          recoilOffset: [0, 0, 0.72],
        },
      ],
    };
  }

  if (roomId === 'classroom_204') {
    factory.createBoxShell(root, colliders, 9.0, 3.2, 8.6, terrazzoMat, wallMat, ceilMat, true);

    for (const [fx, fz] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.8], [1.8, 1.8]] as const) {
      await factory.placeProp(root, 'fluorescent_troffer', [fx, 3.16, fz], 0);
    }
    addFluorescentPool(root, lights, -1.5, 2.95, -1.2, 3.0);
    addFluorescentPool(root, lights, 1.5, 2.95, 1.8, 1.45);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.18));
    lights.push(new THREE.AmbientLight(0x283030, 0.15));

    await factory.placeProp(root, 'chalkboard', [0.4, 1.65, -4.16], Math.PI);
    const chalkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.1),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createChalkboardOverlay(delta.blackboardText),
        roughness: 0.9,
      }),
    );
    chalkPlane.position.set(0.4, 1.65, -4.142);
    chalkPlane.userData.ownedByRoom = true;
    root.add(chalkPlane);

    await factory.placeProp(root, 'teacher_desk', [0.4, 0, -3.10], 0);
    await factory.placeProp(root, 'classroom_chair', [0.4, 0, -3.62], Math.PI);
    colliders.push({ minX: -0.38, maxX: 1.18, minZ: -3.52, maxZ: -2.68 });
    await factory.placeProp(root, 'wall_clock', [3.2, 2.48, -4.16], Math.PI);

    // West wall windows + radiators
    await factory.placeProp(root, 'corridor_window', [-4.38, 0.85, -1.5], -Math.PI / 2);
    await factory.placeProp(root, 'wall_radiator', [-4.30, 0, -1.5], -Math.PI / 2);

    const studentChairs: THREE.Object3D[] = [];
    await factory.placeClassroomDeskGrid(root, colliders, 4, 5, { chairsOut: studentChairs });

    // 1994 CRT Archive Terminal on North-West side table
    const crtTable = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.76, 0.66),
      new THREE.MeshStandardMaterial({ color: 0x3a2e22, roughness: 0.76 }),
    );
    crtTable.position.set(-3.45, 0.38, -2.95);
    crtTable.userData.ownedByRoom = true;
    root.add(crtTable);
    colliders.push({ minX: -3.95, maxX: -2.95, minZ: -3.32, maxZ: -2.58 });
    const crt204 = await factory.placeProp(root, 'archive_terminal', [-3.45, 0.76, -2.95], Math.PI + 0.25);
    const crtGlow = new THREE.PointLight(0x4be37d, 0.7, 2.6, 1.5);
    crtGlow.position.set(-3.32, 1.15, -2.55);
    root.add(crtGlow);
    lights.push(crtGlow);
    interactables.push({
      id: 'room204_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: crt204,
      kind: 'archive_terminal',
    });

    // 6 Inspectable Desk Notebooks & Seated NPC Coordinates + DSLR Subject Targets
    const seatSpecs: ReadonlyArray<{
      npcId: string;
      name: string;
      deskPos: readonly [number, number];
      npcPos: readonly [number, number, number];
    }> = [
      { npcId: 'stu_204_oliver', name: 'Oliver Hayes', deskPos: [-2.0, -1.55], npcPos: [-2.0, 0, -1.13] },
      { npcId: 'stu_204_maya', name: 'Maya Alvarez', deskPos: [0.7, -1.55], npcPos: [0.7, 0, -1.13] },
      { npcId: 'stu_204_thomas', name: 'Thomas Bennett', deskPos: [3.4, -1.55], npcPos: [3.4, 0, -1.13] },
      { npcId: 'stu_204_evelyn', name: 'Evelyn Chen', deskPos: [-0.65, -0.13], npcPos: [-0.65, 0, 0.29] },
      { npcId: 'stu_204_caleb', name: 'Caleb Dawson', deskPos: [2.05, -0.13], npcPos: [2.05, 0, 0.29] },
      { npcId: 'stu_204_hannah', name: 'Hannah Ellis', deskPos: [0.7, 1.29], npcPos: [0.7, 0, 1.71] },
    ];

    const nbMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb4, roughness: 0.85 });
    const nbCoverMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.8 });
    const dslrSubjects: Array<{ npcId: string; center: THREE.Vector3; anomalyObj?: THREE.Object3D }> = [];

    // Camera-only gaunt silhouette behind Oliver Hayes (Seat 1)
    const oliverShadowGroup = new THREE.Group();
    const shadowMat = new THREE.MeshStandardMaterial({
      color: 0x101114,
      roughness: 0.9,
      transparent: true,
      opacity: 0.88,
    });
    const shadowTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.45, 10), shadowMat);
    shadowTorso.position.y = 1.02;
    const shadowHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), shadowMat);
    shadowHead.position.y = 1.94;
    shadowHead.scale.set(0.9, 1.25, 0.9);
    oliverShadowGroup.add(shadowTorso, shadowHead);
    oliverShadowGroup.position.set(-2.0, 0, -0.62);
    oliverShadowGroup.visible = false;
    oliverShadowGroup.userData.ownedByRoom = true;
    root.add(oliverShadowGroup);

    for (const s of seatSpecs) {
      const nbGroup = new THREE.Group();
      const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.30), nbMat);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.305), nbCoverMat);
      spine.position.x = -0.11;
      page.userData.ownedByRoom = true;
      spine.userData.ownedByRoom = true;
      nbGroup.add(page, spine);
      nbGroup.position.set(s.deskPos[0] + 0.04, 0.752, s.deskPos[1] + 0.02);
      nbGroup.rotation.y = s.npcId === 'stu_204_oliver' ? 0.08 : -0.06;
      root.add(nbGroup);
      interactables.push({
        id: `notebook_${s.npcId}`,
        npcId: s.npcId,
        prompt: t.investigation.prompts.inspectNotebook(s.name),
        object: nbGroup,
        kind: 'notebook',
      });
      dslrSubjects.push({
        npcId: s.npcId,
        center: new THREE.Vector3(s.npcPos[0], 1.12, s.npcPos[2]),
        ...(s.npcId === 'stu_204_oliver' ? { anomalyObj: oliverShadowGroup } : {}),
      });
    }
    dslrSubjects.push({
      npcId: 'tch_204_vance',
      center: new THREE.Vector3(1.75, 1.45, -3.1),
    });

    // Hidden camera-only Anomaly Chair beside the Teacher's Desk
    const anomalyChair = await factory.placeProp(root, 'classroom_chair', [-0.85, 0, -3.05], Math.PI - 0.45);
    anomalyChair.visible = false;

    const exitDoor = await placeFramedDoor(factory, root, [-4.38, 0, 2.6], Math.PI / 2);
    interactables.push({
      id: 'exit_204',
      prompt: t.prompts.exitToMainCorridor,
      object: exitDoor,
      kind: 'door',
      doorId: 'exit_204',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(-3.45, 1.65, 2.6),
      spawnYaw: -0.60,
      lights,
      anomalyChairAnchor: anomalyChair,
      shotTargetZone: { id: 'classroom_204', center: new THREE.Vector3(0.2, 1.2, -2.8) },
      occlusionSwap: {
        zoneCenter: new THREE.Vector3(0.6, 0.8, 0.5),
        chairs: studentChairs,
        triggered: false,
      },
      photoOnlyClue: {
        id: 'clue_204_chair',
        object: anomalyChair,
        center: new THREE.Vector3(-0.85, 0.8, -3.05),
        caption: t.world3d.hiddenClues.room204Caption,
      },
      npcPlacements: [
        ...seatSpecs.map((s) => ({ npcId: s.npcId, position: s.npcPos, rotY: 0 })),
        { npcId: 'tch_204_vance', position: [1.75, 0, -2.95], rotY: Math.PI - 0.22 },
      ],
      dslrSubjects,
      crtCameraTarget: {
        position: new THREE.Vector3(-3.26, 1.14, -2.19),
        lookAt: new THREE.Vector3(-3.45, 1.13, -2.95),
      },
      hallucinationAnchors: [
        {
          id: 'r204_front_right',
          position: [3.35, 0, -3.25],
          yaw: Math.PI - 0.55,
          allowedModes: ['corner_stare', 'lunge_fakeout'],
        },
        {
          id: 'r204_back_right',
          position: [3.35, 0, 3.1],
          yaw: -0.65,
          allowedModes: ['corner_stare'],
        },
      ],
    };
  }

  // archive_door landing
  factory.createBoxShell(root, colliders, 4.2, 3.1, 4.6, terrazzoMat, wallMat, ceilMat, true);
  await factory.placeProp(root, 'fluorescent_troffer', [0, 3.06, 0], 0);
  addFluorescentPool(root, lights, 0, 2.85, 0, 2.0);
  lights.push(new THREE.HemisphereLight(0x485860, 0x0e1011, 0.16));
  lights.push(new THREE.AmbientLight(0x202628, 0.14));

  await factory.placeProp(root, 'bulletin_board', [-1.97, 1.55, -0.4], -Math.PI / 2);
  await factory.placeProp(root, 'exit_sign', [0, 3.08, 1.95], 0);
  const northWingDoor = await placeFramedDoor(factory, root, [0, 0, -2.18], Math.PI);
  addDoorPlaque(root, t.world3d.plaqueNorthWing, [0.82, 1.85, -2.12], 0, 0.54, 0.14);
  interactables.push({
    id: 'enter_infinite_wing',
    prompt: t.prompts.enterNorthWing,
    object: northWingDoor,
    kind: 'door',
    doorId: 'enter_infinite_wing',
  });

  const regLanding = await factory.placeProp(root, 'attendance_register', [1.2, 0.9, -1.2], Math.PI + 0.45);
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.9, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x3b2d21, roughness: 0.7 }),
  );
  podium.position.set(1.2, 0.45, -1.2);
  podium.userData.ownedByRoom = true;
  root.add(podium);
  colliders.push({ minX: 0.85, maxX: 1.55, minZ: -1.5, maxZ: -0.9 });

  interactables.push({
    id: 'archive_register',
    prompt: t.prompts.inspectRegister,
    object: regLanding,
    kind: 'register',
  });

  const backCorridor = await placeFramedDoor(factory, root, [0, 0, 2.18], 0);
  interactables.push({
    id: 'back_from_archive',
    prompt: t.prompts.returnMainCorridor,
    object: backCorridor,
    kind: 'door',
    doorId: 'back_from_archive',
  });

  return {
    root,
    colliders,
    interactables,
    spawn: new THREE.Vector3(0, 1.65, 1.2),
    spawnYaw: 0,
    lights,
    shotTargetZone: { id: 'archive_door', center: new THREE.Vector3(0, 1.3, -1.8) },
    hallucinationAnchors: [
      {
        id: 'archive_north_peek',
        position: [-0.35, 0, -1.65],
        yaw: Math.PI,
        allowedModes: ['doorway_peek', 'corner_stare'],
        recoilOffset: [0, 0, 0.65],
      },
    ],
  };
}

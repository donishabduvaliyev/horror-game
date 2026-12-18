/** Modular builders for expanded school rooms (205, 206, Faculty Office), Infinite Wing, and Attendance Hall. */
import * as THREE from 'three';
import type { RoomId } from '../../core/GameState.ts';
import type { RoomVariantDelta } from '../../directors/MemoryDirector.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { ProceduralTextures } from '../ProceduralTextures.ts';
import type { RoomBuildResult, RoomFactory, InteractableTarget } from '../RoomFactory.ts';
import type { BoxCollider } from '../CollisionSystem.ts';

export type FramedDoorFn = (
  factory: RoomFactory,
  parent: THREE.Group,
  pos: [number, number, number],
  rotY: number,
) => Promise<THREE.Group>;

export type FluorescentPoolFn = (
  parent: THREE.Group,
  lights: THREE.Light[],
  x: number,
  y: number,
  z: number,
  intensity: number,
  color?: number,
) => THREE.PointLight;

export interface SharedSchoolMaterials {
  readonly terrazzoMat: THREE.Material;
  readonly wallMat: THREE.Material;
  readonly ceilMat: THREE.Material;
}

export function addDoorPlaque(
  parent: THREE.Group,
  label: string,
  pos: [number, number, number],
  rotY: number,
  width = 0.36,
  height = 0.135,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createDoorPlaque(label),
      roughness: 0.45,
      metalness: 0.25,
    }),
  );
  mesh.position.set(...pos);
  mesh.rotation.y = rotY;
  mesh.userData.ownedByRoom = true;
  parent.add(mesh);
  return mesh;
}

export async function buildExpandedSchoolRoom(
  roomId: Extract<
    RoomId,
    | 'classroom_205'
    | 'classroom_206'
    | 'faculty_office'
    | 'infinite_corridor'
    | 'infinite_classroom'
    | 'attendance_hall'
  >,
  factory: RoomFactory,
  delta: RoomVariantDelta,
  mats: SharedSchoolMaterials,
  placeFramedDoor: FramedDoorFn,
  addFluorescentPool: FluorescentPoolFn,
  fromDoorId: string | null = null,
  lang: Language = 'en',
  activePeriod = 1,
): Promise<RoomBuildResult> {
  const t = getTranslations(lang);
  const root = new THREE.Group();
  root.name = `Room_${roomId}`;
  const colliders: BoxCollider[] = [];
  const interactables: InteractableTarget[] = [];
  const lights: THREE.Light[] = [];

  if (roomId === 'classroom_205') {
    factory.createBoxShell(root, colliders, 8.6, 3.2, 8.2, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);
    for (const [fx, fz] of [[-1.7, -1.1], [1.7, -1.1], [-1.7, 1.7], [1.7, 1.7]] as const) {
      await factory.placeProp(root, 'fluorescent_troffer', [fx, 3.16, fz], 0);
    }
    addFluorescentPool(root, lights, 0, 2.95, -1.1, 2.8);
    addFluorescentPool(root, lights, 0, 2.95, 1.7, 1.8);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.18));
    lights.push(new THREE.AmbientLight(0x283030, 0.15));

    await factory.placeProp(root, 'chalkboard', [0, 1.65, -3.96], Math.PI);
    const chalkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.1),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createChalkboardOverlay(delta.blackboardText),
        roughness: 0.9,
      }),
    );
    chalkPlane.position.set(0, 1.65, -3.942);
    chalkPlane.userData.ownedByRoom = true;
    root.add(chalkPlane);

    await factory.placeProp(root, 'teacher_desk', [0, 0, -2.95], 0);
    await factory.placeProp(root, 'classroom_chair', [0, 0, -3.45], Math.PI);
    colliders.push({ minX: -0.78, maxX: 0.78, minZ: -3.35, maxZ: -2.55 });
    await factory.placeProp(root, 'wall_clock', [2.8, 2.45, -3.96], Math.PI);
    await factory.placeProp(root, 'bulletin_board', [-2.8, 1.55, -3.97], Math.PI);
    await factory.placeProp(root, 'corridor_window', [4.18, 0.85, -0.4], Math.PI / 2);
    await factory.placeProp(root, 'wall_radiator', [4.08, 0, -0.4], Math.PI / 2);

    const studentChairs: THREE.Object3D[] = [];
    await factory.placeClassroomDeskGrid(root, colliders, 3, 3, {
      layout: 'seminar',
      chairsOut: studentChairs,
    });

    // Camera-only hidden clue on chalkboard
    const clue205 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 0.92),
      new THREE.MeshBasicMaterial({
        map: ProceduralTextures.createHiddenClueOverlay(t.world3d.hiddenClues.room205Lines),
        transparent: true,
      }),
    );
    clue205.position.set(0, 1.65, -3.925);
    clue205.visible = false;
    clue205.userData.ownedByRoom = true;
    root.add(clue205);

    // Physical CRT Archive Terminal (Front-Left Corner)
    const crtTable205 = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.76, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x4b3a2b, roughness: 0.78 }),
    );
    crtTable205.position.set(-3.45, 0.38, -2.95);
    crtTable205.castShadow = true;
    crtTable205.receiveShadow = true;
    crtTable205.userData.ownedByRoom = true;
    root.add(crtTable205);
    colliders.push({ minX: -3.95, maxX: -2.95, minZ: -3.32, maxZ: -2.58 });
    const crt205 = await factory.placeProp(root, 'archive_terminal', [-3.45, 0.76, -2.95], Math.PI + 0.25);
    const crtGlow205 = new THREE.PointLight(0x4be37d, 0.7, 2.6, 1.5);
    crtGlow205.position.set(-3.32, 1.15, -2.55);
    root.add(crtGlow205);
    lights.push(crtGlow205);
    interactables.push({
      id: 'room205_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: crt205,
      kind: 'archive_terminal',
    });

    const npcPlacements205: Array<{ npcId: string; position: [number, number, number]; rotY: number }> = [];
    const dslrSubjects205: Array<{ npcId: string; center: THREE.Vector3; anomalyObj?: THREE.Object3D }> = [];

    if (activePeriod === 2) {
      const nbMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb4, roughness: 0.85 });
      const nbCoverMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.8 });

      const samShadowGroup = new THREE.Group();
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
      samShadowGroup.add(shadowTorso, shadowHead);
      samShadowGroup.position.set(0.0, 0, 3.28);
      samShadowGroup.visible = false;
      samShadowGroup.userData.ownedByRoom = true;
      root.add(samShadowGroup);

      const p2Room205Seats: ReadonlyArray<{
        npcId: string;
        name: string;
        deskPos: readonly [number, number];
        npcPos: [number, number, number];
      }> = [
        { npcId: 'stu_205_nora', name: 'Nora Lind', deskPos: [-1.2, 2.35], npcPos: [-1.2, 0, 2.77] },
        { npcId: 'stu_205_sam', name: 'Samuel Ortiz', deskPos: [0.0, 2.35], npcPos: [0.0, 0, 2.77] },
        { npcId: 'stu_205_claire', name: 'Claire Sato', deskPos: [1.2, 2.35], npcPos: [1.2, 0, 2.77] },
      ];

      for (const s of p2Room205Seats) {
        const nbGroup = new THREE.Group();
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.3), nbMat);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.305), nbCoverMat);
        spine.position.x = -0.11;
        page.userData.ownedByRoom = true;
        spine.userData.ownedByRoom = true;
        nbGroup.add(page, spine);
        nbGroup.position.set(s.deskPos[0] + 0.04, 0.752, s.deskPos[1] + 0.02);
        nbGroup.rotation.y = s.npcId === 'stu_205_sam' ? 0.06 : -0.05;
        root.add(nbGroup);
        interactables.push({
          id: `notebook_${s.npcId}`,
          npcId: s.npcId,
          prompt: t.investigation.prompts.inspectNotebook(s.name),
          object: nbGroup,
          kind: 'notebook',
        });
        npcPlacements205.push({ npcId: s.npcId, position: s.npcPos, rotY: 0 });
        dslrSubjects205.push({
          npcId: s.npcId,
          center: new THREE.Vector3(s.npcPos[0], 1.12, s.npcPos[2]),
          ...(s.npcId === 'stu_205_sam' ? { anomalyObj: samShadowGroup } : {}),
        });
      }
      npcPlacements205.push({
        npcId: 'tch_205_hale',
        position: [1.55, 0, -2.95],
        rotY: Math.PI,
      });
      dslrSubjects205.push({
        npcId: 'tch_205_hale',
        center: new THREE.Vector3(1.55, 1.45, -2.95),
      });
    }

    const exitDoor = await placeFramedDoor(factory, root, [4.18, 0, 2.5], -Math.PI / 2);
    interactables.push({
      id: 'exit_205',
      prompt: t.prompts.exit205,
      object: exitDoor,
      kind: 'door',
      doorId: 'exit_205',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(3.15, 1.65, 2.5),
      spawnYaw: 0.62,
      lights,
      crtCameraTarget: {
        position: new THREE.Vector3(-3.35, 1.24, -2.02),
        lookAt: new THREE.Vector3(-3.45, 1.12, -2.95),
      },
      npcPlacements: npcPlacements205,
      dslrSubjects: dslrSubjects205,
      occlusionSwap: {
        zoneCenter: new THREE.Vector3(0, 0.8, 0.6),
        chairs: studentChairs,
        triggered: false,
      },
      photoOnlyClue: {
        id: 'clue_205_chalk',
        object: clue205,
        center: new THREE.Vector3(0, 1.65, -3.925),
        caption: t.world3d.hiddenClues.room205Caption,
      },
      windowPeekAnchor: {
        position: [4.85, 0, -0.4],
        yaw: Math.PI / 2,
        windowCenter: new THREE.Vector3(4.18, 1.5, -0.4),
      },
      hallucinationAnchors: [
        {
          id: 'r205_front_left',
          position: [-3.25, 0, -3.0],
          yaw: Math.PI + 0.55,
          allowedModes: ['corner_stare', 'lunge_fakeout'],
        },
        {
          id: 'r205_back_left',
          position: [-3.25, 0, 2.8],
          yaw: 0.65,
          allowedModes: ['corner_stare'],
        },
      ],
    };
  }

  if (roomId === 'classroom_206') {
    factory.createBoxShell(root, colliders, 8.4, 3.2, 8.4, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);
    for (const [fx, fz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.6], [1.6, 1.6]] as const) {
      await factory.placeProp(root, 'fluorescent_troffer', [fx, 3.16, fz], 0);
    }
    addFluorescentPool(root, lights, 0, 2.95, -1.2, 2.7);
    addFluorescentPool(root, lights, 0, 2.95, 1.8, 1.5);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.18));
    lights.push(new THREE.AmbientLight(0x283030, 0.14));

    await factory.placeProp(root, 'chalkboard', [0.3, 1.65, -4.06], Math.PI);
    const chalkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.1),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createChalkboardOverlay(delta.blackboardText),
        roughness: 0.9,
      }),
    );
    chalkPlane.position.set(0.3, 1.65, -4.042);
    chalkPlane.userData.ownedByRoom = true;
    root.add(chalkPlane);

    await factory.placeProp(root, 'teacher_desk', [0.3, 0, -3.05], 0);
    await factory.placeProp(root, 'classroom_chair', [0.3, 0, -3.55], Math.PI);
    colliders.push({ minX: -0.48, maxX: 1.08, minZ: -3.45, maxZ: -2.65 });
    await factory.placeProp(root, 'wall_clock', [-2.8, 2.45, -4.06], Math.PI);

    // Back-wall storage lockers facing North (-Z)
    await factory.placeProp(root, 'locker_bank', [-0.8, 0, 3.88], 0);
    await factory.placeProp(root, 'locker_bank', [0.35, 0, 3.88], 0);
    colliders.push({ minX: -1.4, maxX: 0.95, minZ: 3.62, maxZ: 4.15 });

    const studentChairs: THREE.Object3D[] = [];
    await factory.placeClassroomDeskGrid(root, colliders, 4, 2, {
      layout: 'exam',
      chairsOut: studentChairs,
    });

    // Camera-only hidden clue etched above the South lockers
    const clue206 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.95),
      new THREE.MeshBasicMaterial({
        map: ProceduralTextures.createHiddenClueOverlay(t.world3d.hiddenClues.room206Lines),
        transparent: true,
      }),
    );
    clue206.position.set(0, 2.35, 3.85);
    clue206.rotation.y = Math.PI;
    clue206.visible = false;
    clue206.userData.ownedByRoom = true;
    root.add(clue206);

    const npcPlacements206: Array<{ npcId: string; position: [number, number, number]; rotY: number }> = [];
    const dslrSubjects206: Array<{ npcId: string; center: THREE.Vector3 }> = [];

    if (activePeriod === 2) {
      const nbMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb4, roughness: 0.85 });
      const nbCoverMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.8 });
      const p2Room206Seats: ReadonlyArray<{
        npcId: string;
        name: string;
        deskPos: readonly [number, number];
        npcPos: [number, number, number];
      }> = [
        { npcId: 'stu_206_lucas', name: 'Lucas Vance', deskPos: [-1.6, -1.55], npcPos: [-1.6, 0, -1.13] },
        { npcId: 'stu_206_iris', name: 'Iris Kowalski', deskPos: [1.8, -1.55], npcPos: [1.8, 0, -1.13] },
        { npcId: 'stu_206_devon', name: 'Devon Brooks', deskPos: [-1.6, -0.13], npcPos: [-1.6, 0, 0.29] },
      ];

      for (const s of p2Room206Seats) {
        const nbGroup = new THREE.Group();
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.3), nbMat);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.305), nbCoverMat);
        spine.position.x = -0.11;
        page.userData.ownedByRoom = true;
        spine.userData.ownedByRoom = true;
        nbGroup.add(page, spine);
        nbGroup.position.set(s.deskPos[0] + 0.04, 0.752, s.deskPos[1] + 0.02);
        nbGroup.rotation.y = -0.06;
        root.add(nbGroup);
        interactables.push({
          id: `notebook_${s.npcId}`,
          npcId: s.npcId,
          prompt: t.investigation.prompts.inspectNotebook(s.name),
          object: nbGroup,
          kind: 'notebook',
        });
        npcPlacements206.push({ npcId: s.npcId, position: s.npcPos, rotY: 0 });
        dslrSubjects206.push({
          npcId: s.npcId,
          center: new THREE.Vector3(s.npcPos[0], 1.12, s.npcPos[2]),
        });
      }
    }

    const exitDoor = await placeFramedDoor(factory, root, [-4.08, 0, 2.5], Math.PI / 2);
    interactables.push({
      id: 'exit_206',
      prompt: t.prompts.exit206,
      object: exitDoor,
      kind: 'door',
      doorId: 'exit_206',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(-3.05, 1.65, 2.5),
      spawnYaw: -0.60,
      lights,
      npcPlacements: npcPlacements206,
      dslrSubjects: dslrSubjects206,
      occlusionSwap: {
        zoneCenter: new THREE.Vector3(0.1, 0.8, 0.5),
        chairs: studentChairs,
        triggered: false,
      },
      photoOnlyClue: {
        id: 'clue_206_code',
        object: clue206,
        center: new THREE.Vector3(0, 2.35, 3.85),
        caption: t.world3d.hiddenClues.room206Caption,
      },
      hallucinationAnchors: [
        {
          id: 'r206_front_right',
          position: [3.15, 0, -3.1],
          yaw: Math.PI - 0.5,
          allowedModes: ['corner_stare', 'lunge_fakeout'],
        },
        {
          id: 'r206_back_right',
          position: [2.85, 0, 2.85],
          yaw: -0.6,
          allowedModes: ['corner_stare'],
        },
      ],
    };
  }

  if (roomId === 'faculty_office') {
    factory.createBoxShell(root, colliders, 6.8, 3.1, 6.4, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);
    await factory.placeProp(root, 'fluorescent_troffer', [-0.4, 3.06, -0.6], 0);
    addFluorescentPool(root, lights, -0.4, 2.86, -0.6, 2.9);
    addFluorescentPool(root, lights, 1.4, 2.86, 1.2, 1.5);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.18));
    lights.push(new THREE.AmbientLight(0x283030, 0.16));

    await factory.placeProp(root, 'teacher_desk', [-1.0, 0, -1.2], 0);
    await factory.placeProp(root, 'classroom_chair', [-1.0, 0, -1.72], Math.PI);
    colliders.push({ minX: -1.78, maxX: -0.22, minZ: -1.9, maxZ: -0.78 });

    await factory.placeProp(root, 'pa_speaker', [-0.8, 2.45, -3.04], Math.PI);
    await factory.placeProp(root, 'bulletin_board', [1.5, 1.55, -3.07], Math.PI);
    await factory.placeProp(root, 'locker_bank', [-3.08, 0, 0.2], -Math.PI / 2);
    colliders.push({ minX: -3.32, maxX: -2.84, minZ: -0.35, maxZ: 0.75 });

    // Interactable Staff Incident Memo on the desk
    const memoMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.025, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xd6cfb5, roughness: 0.85 }),
    );
    memoMesh.position.set(-0.92, 0.775, -1.02);
    memoMesh.rotation.y = 0.18;
    memoMesh.userData.ownedByRoom = true;
    root.add(memoMesh);
    interactables.push({
      id: 'staff_memo',
      prompt: t.prompts.readStaffMemo,
      object: memoMesh,
      kind: 'note',
    });

    // Interactable 3-Switch Municipal Breaker Panel on North-West wall
    const breakerGroup = new THREE.Group();
    breakerGroup.position.set(-2.5, 1.48, -3.03);
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.68, 0.10),
      new THREE.MeshStandardMaterial({ color: 0x3b4043, roughness: 0.55, metalness: 0.55 }),
    );
    boxMesh.userData.ownedByRoom = true;
    const ledMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.04, 0.02),
      new THREE.MeshStandardMaterial({
        color: delta.breakerSolved ? 0x38d068 : 0xd99b26,
        emissive: delta.breakerSolved ? 0x26b850 : 0xc77d14,
        emissiveIntensity: 2.0,
      }),
    );
    ledMesh.position.set(0, 0.22, 0.052);
    ledMesh.userData.ownedByRoom = true;
    breakerGroup.add(boxMesh, ledMesh);
    root.add(breakerGroup);
    interactables.push({
      id: 'faculty_breaker',
      prompt: delta.breakerSolved ? t.prompts.breakerUnlocked : t.prompts.breakerInspect,
      object: breakerGroup,
      kind: 'breaker',
    });

    // Camera-only red-ink hidden clue pinned over the Faculty bulletin board
    const clueFaculty = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.72),
      new THREE.MeshBasicMaterial({
        map: ProceduralTextures.createHiddenClueOverlay(
          t.world3d.hiddenClues.facultyLines,
          '#e27676',
        ),
        transparent: true,
      }),
    );
    clueFaculty.position.set(1.5, 1.55, -3.02);
    clueFaculty.visible = false;
    clueFaculty.userData.ownedByRoom = true;
    root.add(clueFaculty);

    // Physical CRT Restricted Archive Terminal (South-West Corner)
    const crtTableFaculty = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.76, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x4b3a2b, roughness: 0.78 }),
    );
    crtTableFaculty.position.set(-2.35, 0.38, 2.35);
    crtTableFaculty.castShadow = true;
    crtTableFaculty.receiveShadow = true;
    crtTableFaculty.userData.ownedByRoom = true;
    root.add(crtTableFaculty);
    colliders.push({ minX: -2.85, maxX: -1.85, minZ: 1.98, maxZ: 2.72 });
    const crtFaculty = await factory.placeProp(root, 'archive_terminal', [-2.35, 0.76, 2.35], 0.25);
    const crtGlowFaculty = new THREE.PointLight(0x4be37d, 0.7, 2.6, 1.5);
    crtGlowFaculty.position.set(-2.22, 1.15, 1.95);
    root.add(crtGlowFaculty);
    lights.push(crtGlowFaculty);
    interactables.push({
      id: 'faculty_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: crtFaculty,
      kind: 'archive_terminal',
    });

    const npcPlacementsFaculty: Array<{ npcId: string; position: [number, number, number]; rotY: number }> = [];
    const dslrSubjectsFaculty: Array<{ npcId: string; center: THREE.Vector3; anomalyObj?: THREE.Object3D }> = [];

    if (activePeriod === 3) {
      const nbMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb4, roughness: 0.85 });
      const nbCoverMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.8 });

      const brennanShadowGroup = new THREE.Group();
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
      brennanShadowGroup.add(shadowTorso, shadowHead);
      brennanShadowGroup.position.set(1.55, 0, -2.55);
      brennanShadowGroup.visible = false;
      brennanShadowGroup.userData.ownedByRoom = true;
      root.add(brennanShadowGroup);

      const p3FacultyDesks: ReadonlyArray<{
        npcId: string;
        name: string;
        deskPos: readonly [number, number];
        npcPos: [number, number, number];
      }> = [
        { npcId: 'stf_301_wade', name: 'Miriam Wade', deskPos: [-0.55, 0.55], npcPos: [-0.55, 0, 0.97] },
        { npcId: 'stf_301_cross', name: 'Julian Cross', deskPos: [1.05, 0.55], npcPos: [1.05, 0, 0.97] },
        { npcId: 'stf_301_grant', name: 'Eleanor Grant', deskPos: [-0.55, 2.05], npcPos: [-0.55, 0, 2.47] },
        { npcId: 'stf_301_keller', name: 'Raymond Keller', deskPos: [1.05, 2.05], npcPos: [1.05, 0, 2.47] },
      ];

      for (const s of p3FacultyDesks) {
        const [dx, dz] = s.deskPos;
        await factory.placeProp(root, 'student_desk', [dx, 0, dz], 0);
        await factory.placeProp(root, 'classroom_chair', [dx, 0, dz + 0.44], Math.PI);
        colliders.push({ minX: dx - 0.38, maxX: dx + 0.38, minZ: dz - 0.28, maxZ: dz + 0.56 });

        const nbGroup = new THREE.Group();
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.3), nbMat);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.305), nbCoverMat);
        spine.position.x = -0.11;
        page.userData.ownedByRoom = true;
        spine.userData.ownedByRoom = true;
        nbGroup.add(page, spine);
        nbGroup.position.set(dx + 0.04, 0.752, dz + 0.02);
        nbGroup.rotation.y = s.npcId === 'stf_301_wade' ? 0.06 : -0.05;
        nbGroup.userData.ownedByRoom = true;
        root.add(nbGroup);
        interactables.push({
          id: `notebook_${s.npcId}`,
          npcId: s.npcId,
          prompt: t.investigation.prompts.inspectNotebook(s.name),
          object: nbGroup,
          kind: 'notebook',
        });

        npcPlacementsFaculty.push({ npcId: s.npcId, position: s.npcPos, rotY: 0 });
        dslrSubjectsFaculty.push({
          npcId: s.npcId,
          center: new THREE.Vector3(s.npcPos[0], 1.12, s.npcPos[2]),
        });
      }

      npcPlacementsFaculty.push({
        npcId: 'tch_301_brennan',
        position: [1.55, 0, -2.05],
        rotY: Math.PI,
      });
      dslrSubjectsFaculty.push({
        npcId: 'tch_301_brennan',
        center: new THREE.Vector3(1.55, 1.45, -2.05),
        anomalyObj: brennanShadowGroup,
      });
    }

    const exitDoor = await placeFramedDoor(factory, root, [3.28, 0, 1.6], -Math.PI / 2);
    interactables.push({
      id: 'exit_faculty',
      prompt: t.prompts.exitFaculty,
      object: exitDoor,
      kind: 'door',
      doorId: 'exit_faculty',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(2.25, 1.65, 1.6),
      spawnYaw: Math.PI / 2,
      lights,
      crtCameraTarget: {
        position: new THREE.Vector3(-2.15, 1.24, 1.42),
        lookAt: new THREE.Vector3(-2.35, 1.12, 2.35),
      },
      npcPlacements: npcPlacementsFaculty,
      dslrSubjects: dslrSubjectsFaculty,
      photoOnlyClue: {
        id: 'clue_faculty_date',
        object: clueFaculty,
        center: new THREE.Vector3(1.5, 1.55, -3.02),
        caption: t.world3d.hiddenClues.facultyCaption,
      },
      breakerLed: ledMesh,
      hallucinationAnchors: [
        {
          id: 'faculty_ne_corner',
          position: [2.35, 0, -2.1],
          yaw: Math.PI - 0.45,
          allowedModes: ['corner_stare', 'doorway_peek'],
          recoilOffset: [0, 0, 0.6],
        },
      ],
    };
  }

  if (roomId === 'infinite_corridor') {
    factory.createBoxShell(root, colliders, 3.8, 3.1, 22.0, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);

    const isRedWash = delta.infiniteAnomaly === 'red_wash';
    for (const z of [7.2, 1.2, -4.8, -8.8]) {
      await factory.placeProp(root, 'fluorescent_troffer', [0, 3.06, z], Math.PI / 2);
      if (z === -4.8) continue; // deep mid-corridor shadow gap
      const lightColor = isRedWash && z === -8.8 ? 0xd93636 : 0xd6ecee;
      addFluorescentPool(root, lights, 0, 2.85, z, z === -8.8 ? 2.4 : 2.7, lightColor);
    }
    lights.push(new THREE.HemisphereLight(0x4c5d63, 0x0e1011, 0.16));
    lights.push(new THREE.AmbientLight(0x262e30, 0.14));

    // Overhead Wing & Progress Banner
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 0.46),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createWingBanner(
          delta.infiniteWingLabel,
          t.world3d.wingBannerSubtitle(delta.infiniteRoomNumber, delta.loopProgress),
        ),
        roughness: 0.6,
      }),
    );
    banner.position.set(0, 2.55, 4.5);
    banner.userData.ownedByRoom = true;
    root.add(banner);

    await factory.placeProp(root, 'wall_clock', [-1.76, 2.38, 3.2], -Math.PI / 2);
    await factory.placeProp(root, 'pa_speaker', [1.74, 2.55, 5.2], Math.PI / 2);
    await factory.placeProp(root, 'locker_bank', [-1.58, 0, 4.8], -Math.PI / 2);
    colliders.push({ minX: -1.82, maxX: -1.35, minZ: 4.25, maxZ: 5.35 });

    if (delta.extraLockerBank) {
      // Mismatched extra lockers crowding the West side of the corridor
      await factory.placeProp(root, 'locker_bank', [-1.58, 0, -2.2], -Math.PI / 2);
      await factory.placeProp(root, 'locker_bank', [-1.58, 0, -3.4], -Math.PI / 2);
      colliders.push({ minX: -1.82, maxX: -1.35, minZ: -3.95, maxZ: -1.65 });
    }

    const northDoor = await placeFramedDoor(factory, root, [0, 0, -10.88], 0);
    interactables.push({
      id: 'inf_north_door',
      prompt:
        delta.loopProgress >= 3
          ? t.prompts.enterAttendanceHall
          : t.prompts.proceedNorth(Math.max(1, delta.loopDepth), delta.loopProgress),
      object: northDoor,
      kind: 'door',
      doorId: 'inf_north_door',
    });

    const southDoor = await placeFramedDoor(factory, root, [0, 0, 10.88], 0);
    interactables.push({
      id: 'inf_south_door',
      prompt: t.prompts.turnBackSouth,
      object: southDoor,
      kind: 'door',
      doorId: 'inf_south_door',
    });

    const sideDoor = await placeFramedDoor(factory, root, [1.78, 0, 0.5], -Math.PI / 2);
    addDoorPlaque(root, delta.infiniteRoomNumber, [1.69, 1.85, 1.18], -Math.PI / 2);
    interactables.push({
      id: 'inf_side_classroom',
      prompt: t.prompts.inspectClassroomNum(delta.infiniteRoomNumber),
      object: sideDoor,
      kind: 'door',
      doorId: 'inf_side_classroom',
    });

    const isFromClassroom = fromDoorId === 'inf_exit_classroom';
    return {
      root,
      colliders,
      interactables,
      spawn: isFromClassroom ? new THREE.Vector3(0.85, 1.65, 0.5) : new THREE.Vector3(0, 1.65, 9.2),
      spawnYaw: isFromClassroom ? Math.PI * 0.5 : 0,
      lights,
      substituteAnchor: [0, 0, -9.2],
      hallucinationAnchors: [
        {
          id: 'inf_north_end',
          position: [0, 0, -9.2],
          yaw: Math.PI,
          allowedModes: ['lunge_fakeout', 'corner_stare'],
        },
        {
          id: 'inf_side_peek',
          position: [1.15, 0, 0.5],
          yaw: Math.PI / 2,
          allowedModes: ['doorway_peek'],
          recoilOffset: [0, 0, 0.72],
        },
        {
          id: 'inf_south_end',
          position: [0, 0, 8.8],
          yaw: 0,
          allowedModes: ['lunge_fakeout', 'corner_stare'],
        },
      ],
    };
  }

  if (roomId === 'infinite_classroom') {
    factory.createBoxShell(root, colliders, 9.0, 3.2, 8.6, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);
    for (const [fx, fz] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.8], [1.8, 1.8]] as const) {
      await factory.placeProp(root, 'fluorescent_troffer', [fx, 3.16, fz], 0);
    }
    addFluorescentPool(root, lights, -1.2, 2.95, -1.2, 2.6);
    addFluorescentPool(root, lights, 1.4, 2.95, 1.8, 1.5);
    lights.push(new THREE.HemisphereLight(0x52646b, 0x111314, 0.16));
    lights.push(new THREE.AmbientLight(0x283030, 0.14));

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

    const infChairs: THREE.Object3D[] = [];
    await factory.placeClassroomDeskGrid(root, colliders, 4, 5, {
      backwardsChairs: delta.infiniteAnomaly === 'backwards_chairs',
      extra21stDesk: activePeriod === 4 || delta.infiniteAnomaly === 'extra_21st_desk',
      chairsOut: infChairs,
    });

    // Physical CRT Memory Archive Terminal (West Wall)
    const crtTableInf = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.76, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x4b3a2b, roughness: 0.78 }),
    );
    crtTableInf.position.set(-3.95, 0.38, 0.45);
    crtTableInf.castShadow = true;
    crtTableInf.receiveShadow = true;
    crtTableInf.userData.ownedByRoom = true;
    root.add(crtTableInf);
    colliders.push({ minX: -4.35, maxX: -3.58, minZ: -0.05, maxZ: 0.95 });
    const crtInf = await factory.placeProp(root, 'archive_terminal', [-3.95, 0.76, 0.45], -Math.PI / 2);
    const crtGlowInf = new THREE.PointLight(0x4be37d, 0.7, 2.6, 1.5);
    crtGlowInf.position.set(-3.52, 1.15, 0.45);
    root.add(crtGlowInf);
    lights.push(crtGlowInf);
    interactables.push({
      id: 'inf_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: crtInf,
      kind: 'archive_terminal',
    });

    const npcPlacementsInf: Array<{ npcId: string; position: [number, number, number]; rotY: number }> = [];
    const dslrSubjectsInf: Array<{ npcId: string; center: THREE.Vector3; anomalyObj?: THREE.Object3D }> = [];

    if (activePeriod === 4) {
      const nbMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb4, roughness: 0.85 });
      const nbCoverMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.8 });

      const danielShadowGroup = new THREE.Group();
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
      danielShadowGroup.add(shadowTorso, shadowHead);
      danielShadowGroup.position.set(-3.12, 0, -0.62);
      danielShadowGroup.visible = false;
      danielShadowGroup.userData.ownedByRoom = true;
      root.add(danielShadowGroup);

      const p4Seats: ReadonlyArray<{
        npcId: string;
        name: string;
        deskPos: readonly [number, number];
        npcPos: [number, number, number];
        rotY: number;
      }> = [
        {
          npcId: 'dop_401_daniel',
          name: 'Daniel Vance (Seat 21)',
          deskPos: [-3.25, -1.55],
          npcPos: [-3.18, 0, -1.14],
          rotY: 0.16,
        },
        {
          npcId: 'mem_401_clara',
          name: 'Clara Vance',
          deskPos: [-2.0, -0.13],
          npcPos: [-2.0, 0, 0.29],
          rotY: 0,
        },
        {
          npcId: 'mem_401_arthur',
          name: 'Arthur Pendelton',
          deskPos: [0.7, -1.55],
          npcPos: [0.7, 0, -1.13],
          rotY: 0,
        },
        {
          npcId: 'mem_401_elena',
          name: 'Nurse Elena Ross',
          deskPos: [2.05, -0.13],
          npcPos: [2.05, 0, 0.29],
          rotY: 0,
        },
      ];

      for (const s of p4Seats) {
        const nbGroup = new THREE.Group();
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.3), nbMat);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.305), nbCoverMat);
        spine.position.x = -0.11;
        page.userData.ownedByRoom = true;
        spine.userData.ownedByRoom = true;
        nbGroup.add(page, spine);
        nbGroup.position.set(s.deskPos[0] + 0.04, 0.752, s.deskPos[1] + 0.02);
        nbGroup.rotation.y = s.npcId === 'dop_401_daniel' ? 0.18 : -0.05;
        nbGroup.userData.ownedByRoom = true;
        root.add(nbGroup);
        interactables.push({
          id: `notebook_${s.npcId}`,
          npcId: s.npcId,
          prompt: t.investigation.prompts.inspectNotebook(s.name),
          object: nbGroup,
          kind: 'notebook',
        });

        npcPlacementsInf.push({ npcId: s.npcId, position: s.npcPos, rotY: s.rotY });
        dslrSubjectsInf.push({
          npcId: s.npcId,
          center: new THREE.Vector3(s.npcPos[0], 1.12, s.npcPos[2]),
          ...(s.npcId === 'dop_401_daniel' ? { anomalyObj: danielShadowGroup } : {}),
        });
      }

      npcPlacementsInf.push({
        npcId: 'tch_401_mercer',
        position: [1.75, 0, -2.95],
        rotY: Math.PI,
      });
      dslrSubjectsInf.push({
        npcId: 'tch_401_mercer',
        center: new THREE.Vector3(1.75, 1.45, -2.95),
      });
    }

    const exitDoor = await placeFramedDoor(factory, root, [-4.38, 0, 2.6], Math.PI / 2);
    interactables.push({
      id: 'inf_exit_classroom',
      prompt: t.prompts.returnNorthWing,
      object: exitDoor,
      kind: 'door',
      doorId: 'inf_exit_classroom',
    });

    return {
      root,
      colliders,
      interactables,
      spawn: new THREE.Vector3(-3.45, 1.65, 2.6),
      spawnYaw: -0.60,
      lights,
      crtCameraTarget: {
        position: new THREE.Vector3(-2.95, 1.24, 0.45),
        lookAt: new THREE.Vector3(-3.95, 1.12, 0.45),
      },
      npcPlacements: npcPlacementsInf,
      dslrSubjects: dslrSubjectsInf,
      occlusionSwap: {
        zoneCenter: new THREE.Vector3(0.4, 0.8, 0.6),
        chairs: infChairs,
        triggered: false,
      },
      hallucinationAnchors: [
        {
          id: 'inf_cls_front_right',
          position: [3.35, 0, -3.25],
          yaw: Math.PI - 0.55,
          allowedModes: ['corner_stare', 'lunge_fakeout'],
        },
        {
          id: 'inf_cls_back_right',
          position: [3.35, 0, 3.1],
          yaw: -0.65,
          allowedModes: ['corner_stare'],
        },
      ],
    };
  }

  // attendance_hall — Layer 5 cavernous exam hall
  factory.createBoxShell(root, colliders, 14.0, 4.8, 20.0, mats.terrazzoMat, mats.wallMat, mats.ceilMat, true);
  addFluorescentPool(root, lights, 0, 4.2, -6.5, 3.6, 0xffe4b8);
  addFluorescentPool(root, lights, 0, 4.2, 1.5, 2.0, 0xbdd4d8);
  addFluorescentPool(root, lights, 0, 4.2, 7.5, 1.6, 0xbdd4d8);
  lights.push(new THREE.HemisphereLight(0x3a484e, 0x0b0c0d, 0.16));
  lights.push(new THREE.AmbientLight(0x1f2526, 0.14));

  // Front raised dais, monumental chalkboard, teacher desk & spotlighted front empty seat
  const dais = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.22, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 0.78 }),
  );
  dais.position.set(0, 0.11, -8.1);
  dais.userData.ownedByRoom = true;
  root.add(dais);

  await factory.placeProp(root, 'chalkboard', [0, 2.35, -9.84], Math.PI, 1.85);
  const giantChalk = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 2.0),
    new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createChalkboardOverlay(delta.blackboardText),
      roughness: 0.9,
    }),
  );
  giantChalk.position.set(0, 2.35, -9.80);
  giantChalk.userData.ownedByRoom = true;
  root.add(giantChalk);

  await factory.placeProp(root, 'teacher_desk', [0, 0.22, -7.8], 0);
  colliders.push({ minX: -0.8, maxX: 0.8, minZ: -8.25, maxZ: -7.35 });

  // 30 desks in 6 rows x 5 spaced columns leaving clean 1.3m walkable aisles
  await factory.placeClassroomDeskGrid(root, colliders, 6, 5, {
    startX: -4.2,
    stepX: 2.1,
    startZ: -3.6,
    stepZ: 1.9,
  });

  // Register podium in front-left clearing
  const hallReg = await factory.placeProp(root, 'attendance_register', [-2.6, 0.9, -5.8], Math.PI + 0.25);
  const hallPodium = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.9, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x3b2d21, roughness: 0.7 }),
  );
  hallPodium.position.set(-2.6, 0.45, -5.8);
  hallPodium.userData.ownedByRoom = true;
  root.add(hallPodium);
  colliders.push({ minX: -2.95, maxX: -2.25, minZ: -6.1, maxZ: -5.5 });
  interactables.push({
    id: 'hall_register',
    prompt: t.prompts.inspectMasterRegister,
    object: hallReg,
    kind: 'register',
  });

  // Spotlighted Empty Seat 21 in the front-center clearing
  await factory.placeProp(root, 'student_desk', [0, 0, -5.35], 0);
  const seatChair = await factory.placeProp(root, 'classroom_chair', [0, 0, -4.95], 0);
  colliders.push({ minX: -0.36, maxX: 0.36, minZ: -5.70, maxZ: -4.85 });
  addFluorescentPool(root, lights, 0, 3.8, -5.35, 3.2, 0xffe1a8);
  interactables.push({
    id: 'hall_empty_seat',
    prompt: t.prompts.sitEmptySeat21,
    object: seatChair,
    kind: 'seat',
  });

  let hallCrtCameraTarget: { position: THREE.Vector3; lookAt: THREE.Vector3 } | undefined;
  if (activePeriod === 5) {
    const crtTableHall = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.76, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x4b3a2b, roughness: 0.78 }),
    );
    crtTableHall.position.set(3.1, 0.38, -5.8);
    crtTableHall.castShadow = true;
    crtTableHall.receiveShadow = true;
    crtTableHall.userData.ownedByRoom = true;
    root.add(crtTableHall);
    colliders.push({ minX: 2.6, maxX: 3.6, minZ: -6.18, maxZ: -5.42 });
    const crtHall = await factory.placeProp(
      root,
      'archive_terminal',
      [3.1, 0.76, -5.8],
      Math.PI - 0.25,
    );
    const crtGlowHall = new THREE.PointLight(0x4be37d, 0.7, 2.6, 1.5);
    crtGlowHall.position.set(2.98, 1.15, -5.4);
    root.add(crtGlowHall);
    lights.push(crtGlowHall);
    interactables.push({
      id: 'hall_archive_terminal',
      prompt: t.investigation.prompts.inspectArchiveTerminal,
      object: crtHall,
      kind: 'archive_terminal',
    });
    hallCrtCameraTarget = {
      position: new THREE.Vector3(2.95, 1.24, -4.85),
      lookAt: new THREE.Vector3(3.1, 1.12, -5.8),
    };
  }

  // Exit door at North-East corner past the dais
  const hallExit = await placeFramedDoor(factory, root, [5.2, 0, -9.88], 0);
  await factory.placeProp(root, 'exit_sign', [5.2, 4.6, -9.6], 0);
  interactables.push({
    id: 'hall_exit_door',
    prompt: delta.hallExitUnlocked ? t.prompts.stepOutExitDoor : t.prompts.hallExitLocked,
    object: hallExit,
    kind: 'door',
    doorId: 'hall_exit_door',
  });

  const backDoor = await placeFramedDoor(factory, root, [0, 0, 9.88], 0);
  interactables.push({
    id: 'hall_back_corridor',
    prompt: t.prompts.returnNorthWing,
    object: backDoor,
    kind: 'door',
    doorId: 'hall_back_corridor',
  });

  return {
    root,
    colliders,
    interactables,
    spawn: new THREE.Vector3(-1.05, 1.65, 8.2),
    spawnYaw: 0,
    lights,
    substituteAnchor: [1.9, 0.22, -8.4],
    ...(hallCrtCameraTarget ? { crtCameraTarget: hallCrtCameraTarget } : {}),
  };
}

/** Reusable modular room builder, architectural trim, and Blender GLB prop placement. */
import * as THREE from 'three';
import type { AssetLoader, ModelId } from '../core/AssetLoader.ts';
import type { RoomNpcPlacement } from '../characters/NpcRoomController.ts';
import type { HallucinationAnchor } from '../directors/ApparitionDirector.ts';
import type { NightShiftHubHandles } from '../nightshift/types.ts';
import type { BoxCollider } from './CollisionSystem.ts';

export interface InteractableTarget {
  readonly id: string;
  readonly prompt: string;
  readonly object: THREE.Object3D;
  readonly kind:
    | 'keys'
    | 'camera'
    | 'door'
    | 'register'
    | 'phone'
    | 'note'
    | 'breaker'
    | 'seat'
    | 'archive_terminal'
    | 'notebook'
    | 'npc'
    | 'locker'
    | 'entry_point'
    | 'plank_stack'
    | 'snare_crate'
    | 'snare_spot'
    | 'flare_crate'
    | 'light_switch'
    | 'shutter_button'
    | 'glass_smudge'
    | 'desk_phone'
    | 'desk_crt';
  readonly doorId?: string;
  readonly npcId?: string;
}

export interface DslrSubjectTarget {
  readonly npcId: string;
  readonly center: THREE.Vector3;
  readonly anomalyObj?: THREE.Object3D;
}

export interface DeskGridOptions {
  readonly backwardsChairs?: boolean;
  readonly extra21stDesk?: boolean;
  readonly layout?: 'grid' | 'exam' | 'seminar';
  readonly startX?: number;
  readonly stepX?: number;
  readonly startZ?: number;
  readonly stepZ?: number;
  readonly chairsOut?: THREE.Object3D[];
}

export interface RoomBuildResult {
  readonly root: THREE.Group;
  readonly colliders: BoxCollider[];
  readonly interactables: InteractableTarget[];
  readonly spawn: THREE.Vector3;
  readonly spawnYaw: number;
  readonly lights: THREE.Light[];
  readonly flickerLight?: THREE.PointLight;
  readonly anomalyChairAnchor?: THREE.Object3D;
  readonly substituteAnchor?: [number, number, number];
  readonly shotTargetZone?: {
    id: 'reception' | 'main_corridor' | 'classroom_204' | 'archive_door';
    center: THREE.Vector3;
  };
  readonly occlusionSwap?: {
    zoneCenter: THREE.Vector3;
    chairs: THREE.Object3D[];
    triggered: boolean;
  };
  readonly photoOnlyClue?: {
    id: string;
    object: THREE.Object3D;
    center: THREE.Vector3;
    caption: string;
  };
  readonly windowPeekAnchor?: {
    position: [number, number, number];
    yaw: number;
    windowCenter: THREE.Vector3;
  };
  readonly hallucinationAnchors?: readonly HallucinationAnchor[];
  readonly npcPlacements?: readonly RoomNpcPlacement[];
  readonly dslrSubjects?: readonly DslrSubjectTarget[];
  readonly crtCameraTarget?: {
    readonly position: THREE.Vector3;
    readonly lookAt: THREE.Vector3;
  };
  readonly breakerLed?: THREE.Mesh;
  readonly nightShiftHub?: NightShiftHubHandles;
}

export class RoomFactory {
  private readonly loader: AssetLoader;

  constructor(loader: AssetLoader) {
    this.loader = loader;
  }

  getLoader(): AssetLoader {
    return this.loader;
  }

  async placeProp(
    parent: THREE.Group,
    modelId: ModelId,
    pos: [number, number, number],
    rotY = 0,
    scale = 1,
  ): Promise<THREE.Group> {
    const wrapper = new THREE.Group();
    wrapper.position.set(pos[0], pos[1], pos[2]);
    wrapper.rotation.y = rotY;
    wrapper.scale.setScalar(scale);

    const loaded = await this.loader.loadModel(modelId);
    if (loaded) {
      wrapper.add(loaded.scene);
    } else {
      const fallback = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.7 }),
      );
      fallback.position.y = 0.2;
      wrapper.add(fallback);
    }
    parent.add(wrapper);
    return wrapper;
  }

  createBoxShell(
    parent: THREE.Group,
    colliders: BoxCollider[],
    width: number,
    height: number,
    depth: number,
    floorMat: THREE.Material,
    wallMat: THREE.Material,
    ceilingMat: THREE.Material,
    addTrim = true,
  ): void {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.userData.ownedByRoom = true;
    parent.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = height;
    ceiling.userData.ownedByRoom = true;
    parent.add(ceiling);

    const hw = width / 2;
    const hd = depth / 2;
    const wallSpecs: Array<[number, number, number, number, number, number]> = [
      [0, height / 2, -hd, width, height, 0.2],
      [0, height / 2, hd, width, height, 0.2],
      [-hw, height / 2, 0, 0.2, height, depth],
      [hw, height / 2, 0, 0.2, height, depth],
    ];

    for (const [x, y, z, sx, sy, sz] of wallSpecs) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
      wall.position.set(x, y, z);
      wall.receiveShadow = true;
      wall.userData.ownedByRoom = true;
      parent.add(wall);
      colliders.push({
        minX: x - sx / 2,
        maxX: x + sx / 2,
        minZ: z - sz / 2,
        maxZ: z + sz / 2,
      });
    }

    if (addTrim) {
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x2c302e, roughness: 0.75 });
      const baseSpecs: Array<[number, number, number, number, number, number]> = [
        [0, 0.055, -hd + 0.11, width - 0.2, 0.11, 0.025],
        [0, 0.055, hd - 0.11, width - 0.2, 0.11, 0.025],
        [-hw + 0.11, 0.055, 0, 0.025, 0.11, depth - 0.2],
        [hw - 0.11, 0.055, 0, 0.025, 0.11, depth - 0.2],
      ];
      for (const [x, y, z, sx, sy, sz] of baseSpecs) {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), baseMat);
        trim.position.set(x, y, z);
        trim.userData.ownedByRoom = true;
        parent.add(trim);
      }
    }
  }

  /** Dispose only procedural room-owned shell geometries and materials, preserving cached GLTFs/textures. */
  static disposeRoomGroup(root: THREE.Group): void {
    const disposedMats = new Set<THREE.Material>();
    root.traverse((obj) => {
      if (!obj.userData.ownedByRoom) return;
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) {
        for (const m of mat) {
          if (!disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        }
      } else if (mat && !disposedMats.has(mat)) {
        disposedMats.add(mat);
        mat.dispose();
      }
    });
  }

  async placeClassroomDeskGrid(
    parent: THREE.Group,
    colliders: BoxCollider[],
    rows = 4,
    cols = 5,
    options: DeskGridOptions = {},
  ): Promise<void> {
    const sample = await this.loader.loadModel('student_desk');
    const chairSample = await this.loader.loadModel('classroom_chair');
    const chairFlip = options.backwardsChairs ? Math.PI : 0;

    const placeUnit = (x: number, z: number, baseYaw: number, subtleYaw: number): void => {
      const yaw = baseYaw + subtleYaw * 0.4;
      if (sample) {
        const deskClone = sample.scene.clone(true);
        deskClone.position.set(x, 0, z);
        deskClone.rotation.y = yaw;
        parent.add(deskClone);
      }
      if (chairSample) {
        const offsetDist = 0.40;
        const ox = Math.sin(baseYaw) * offsetDist + subtleYaw * 0.5;
        const oz = Math.cos(baseYaw) * offsetDist;
        const chairClone = chairSample.scene.clone(true);
        chairClone.position.set(x + ox, 0, z + oz);
        chairClone.rotation.y = baseYaw + chairFlip + subtleYaw * 2.1;
        parent.add(chairClone);
        options.chairsOut?.push(chairClone);
      }
      colliders.push({
        minX: x - 0.36,
        maxX: x + 0.36,
        minZ: z - 0.36,
        maxZ: z + 0.46,
      });
    };

    const layout = options.layout ?? 'grid';
    if (layout === 'seminar') {
      // U-shaped observation seminar arrangement facing center & chalkboard
      for (const z of [-1.2, 0.2, 1.6]) {
        placeUnit(-2.35, z, -Math.PI / 2, (z * 0.015) % 0.04); // West side facing East
        placeUnit(2.35, z, Math.PI / 2, (-z * 0.015) % 0.04); // East side facing West
      }
      for (const x of [-1.2, 0.0, 1.2]) {
        placeUnit(x, 2.35, 0, x * 0.01); // South row facing North
      }
    } else if (layout === 'exam') {
      // Narrow 2-column spaced exam layout
      const examXs = [-1.6, 1.8];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < examXs.length; c++) {
          const z = -1.55 + r * 1.42;
          const subtle = (((r * 5 + c * 11) % 7) - 3) * 0.01;
          placeUnit(examXs[c]!, z, 0, subtle);
        }
      }
    } else {
      const startX = options.startX ?? -2.0;
      const stepX = options.stepX ?? 1.35;
      const startZ = options.startZ ?? -1.55;
      const stepZ = options.stepZ ?? 1.42;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * stepX;
          const z = startZ + r * stepZ;
          const subtleYaw = (((r * 7 + c * 13) % 9) - 4) * 0.012;
          placeUnit(x, z, 0, subtleYaw);
        }
      }
    }

    if (options.extra21stDesk) {
      // Uncanny 21st student desk wedged in the front-left aisle
      placeUnit(-3.25, -1.55, 0.16, 0.02);
    }
  }
}

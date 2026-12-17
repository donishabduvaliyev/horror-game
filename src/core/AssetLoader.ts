/** Loads Blender-authored .glb models and ambientCG PBR texture sets with local caching. */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type ModelId =
  | 'student_desk'
  | 'classroom_chair'
  | 'teacher_desk'
  | 'wall_clock'
  | 'fluorescent_troffer'
  | 'pa_speaker'
  | 'chalkboard'
  | 'locker_bank'
  | 'attendance_register'
  | 'apartment_desk'
  | 'desk_lamp'
  | 'dslr_camera'
  | 'school_door'
  | 'door_frame'
  | 'corridor_window'
  | 'wall_radiator'
  | 'exit_sign'
  | 'bulletin_board'
  | 'school_gate'
  | 'key_ring'
  | 'the_substitute'
  | 'npc_student'
  | 'npc_student_female'
  | 'npc_teacher'
  | 'archive_terminal';

export type PbrMaterialName = 'terrazzo' | 'plaster' | 'wood' | 'ceiling';

export interface PbrTextureSet {
  readonly map: THREE.Texture;
  readonly normalMap: THREE.Texture;
  readonly roughnessMap: THREE.Texture;
}

export interface LoadedModelAsset {
  readonly scene: THREE.Group;
  readonly animations: readonly THREE.AnimationClip[];
}

interface CachedModelEntry {
  readonly scene: THREE.Group;
  readonly animations: readonly THREE.AnimationClip[];
  readonly hasSkinnedMesh: boolean;
}

export class AssetLoader {
  private readonly gltfLoader: GLTFLoader;
  private readonly modelCache = new Map<ModelId, Promise<CachedModelEntry | null>>();
  private readonly pbrCache = new Map<string, Promise<PbrTextureSet | null>>();
  private readonly textureLoader = new THREE.TextureLoader();

  constructor() {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  async loadModel(id: ModelId): Promise<LoadedModelAsset | null> {
    let pending = this.modelCache.get(id);
    if (!pending) {
      pending = new Promise<CachedModelEntry | null>((resolve) => {
        this.gltfLoader.load(
          `/assets/models/${id}.glb`,
          (gltf: GLTF) => {
            let hasSkinnedMesh = false;
            gltf.scene.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
              }
              if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
                hasSkinnedMesh = true;
              }
            });
            resolve({ scene: gltf.scene, animations: gltf.animations, hasSkinnedMesh });
          },
          undefined,
          () => resolve(null),
        );
      });
      this.modelCache.set(id, pending);
    }
    const asset = await pending;
    if (!asset) return null;
    return {
      scene: asset.hasSkinnedMesh
        ? (cloneSkeleton(asset.scene) as THREE.Group)
        : asset.scene.clone(true),
      animations: asset.animations,
    };
  }

  async loadPbrSet(
    name: PbrMaterialName,
    repeatX: number,
    repeatY: number,
  ): Promise<PbrTextureSet | null> {
    const key = `${name}:${repeatX}x${repeatY}`;
    let pending = this.pbrCache.get(key);
    if (!pending) {
      pending = (async () => {
        const base = `/assets/textures/pbr/${name}`;
        const [map, normalMap, roughnessMap] = await Promise.all([
          this.tryLoadTexture(`${base}/color.jpg`, repeatX, repeatY, true),
          this.tryLoadTexture(`${base}/normal.jpg`, repeatX, repeatY, false),
          this.tryLoadTexture(`${base}/roughness.jpg`, repeatX, repeatY, false),
        ]);
        if (!map || !normalMap || !roughnessMap) return null;
        return { map, normalMap, roughnessMap };
      })();
      this.pbrCache.set(key, pending);
    }
    return pending;
  }

  async tryLoadTexture(
    url: string,
    repeatX = 1,
    repeatY = 1,
    srgb = true,
  ): Promise<THREE.Texture | null> {
    return new Promise((resolve) => {
      this.textureLoader.load(
        url,
        (tex) => {
          tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
          tex.anisotropy = 8;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        () => resolve(null),
      );
    });
  }
}

/** Manages a single 3D PS2-faceted NPC instance, crisp pixel textures, seeded classroom routines, and interrogation tells. */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import { createRng, hashStringToSeed } from '../core/SeededRng.ts';
import type { CharacterProfile } from './CharacterDatabase.ts';

export type NpcClipKey =
  | 'write_right'
  | 'write_left'
  | 'page_turn'
  | 'look_around'
  | 'fidget'
  | 'look'
  | 'mimic_stare'
  | 'teacher_idle'
  | 'teacher_walk'
  | 'teacher_chalk';

export type InterrogationReaction = 'calm' | 'fidget' | 'defensive' | 'mimic_stare';

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export class NpcEntity {
  private static readonly faceTextureCache = new Map<string, THREE.Texture>();
  private static readonly textureLoader = new THREE.TextureLoader();

  private static getFaceTexture(faceKey: string): THREE.Texture | null {
    if (typeof document === 'undefined') return null;
    const cached = NpcEntity.faceTextureCache.get(faceKey);
    if (cached) return cached;
    const tex = NpcEntity.textureLoader.load(`/assets/textures/npcs/face_${faceKey}.png`);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.needsUpdate = true;
    NpcEntity.faceTextureCache.set(faceKey, tex);
    return tex;
  }

  readonly profile: CharacterProfile;
  readonly group = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private readonly actions = new Map<NpcClipKey, THREE.AnimationAction>();
  private activeClip: NpcClipKey | null = null;
  private readonly rng: () => number;

  private baseRotY = 0;
  private elapsed = 0;
  private routineStep: 'write' | 'page_turn' | 'look_around' | 'fidget' = 'write';
  private routineTimer = 0;
  private reactionClip: NpcClipKey | null = null;
  private reactionUntil = 0;

  constructor(profile: CharacterProfile) {
    this.profile = profile;
    this.group.name = `NPC_${profile.id}`;
    this.rng = createRng(hashStringToSeed(profile.id));
    this.routineTimer = 1.5 + this.rng() * 4.5;
  }

  setBaseRotY(yaw: number): void {
    this.baseRotY = yaw;
    this.group.rotation.y = yaw;
  }

  getBaseRotY(): number {
    return this.baseRotY;
  }

  getHeadWorldPosition(): THREE.Vector3 {
    const height = this.profile.role === 'teacher' ? 1.56 : 1.12;
    return new THREE.Vector3(this.group.position.x, this.group.position.y + height, this.group.position.z);
  }

  async init(loader: AssetLoader): Promise<THREE.Group> {
    const modelId =
      this.profile.role === 'teacher'
        ? 'npc_teacher'
        : this.profile.gender === 'female'
          ? 'npc_student_female'
          : 'npc_student';
    const loaded = await loader.loadModel(modelId);
    if (loaded) {
      // Adapted Quaternius HumanArmature faces -Y in Blender (+Z in glTF); align front with Three.js -Z
      loaded.scene.rotation.y = Math.PI;

      loaded.scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          // Quaternius splits materials into separate SkinnedMesh primitives; bind-pose bounds can fall outside
          // close-up interrogation frustums when pose bones translate, so disable frustum culling per submesh.
          mesh.frustumCulled = false;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const faceKey = this.profile.faceTextureKey ?? this.profile.id.split('_').pop() ?? 'oliver';
          const tinted = mats.map((m) => {
            if (!m) return m;
            const copy = m.clone() as THREE.MeshStandardMaterial;
            const matName = copy.name.toLowerCase();

            // Enforce crisp un-smoothed PS1/PS2 pixel texels across all embedded textures
            if (copy.map) {
              copy.map.magFilter = THREE.NearestFilter;
              copy.map.minFilter = THREE.NearestFilter;
              copy.map.generateMipmaps = false;
              copy.map.needsUpdate = true;
            }

            if (matName.includes('face')) {
              const faceTex = NpcEntity.getFaceTexture(faceKey);
              if (faceTex) copy.map = faceTex;
              copy.color.setHex(0xffffff);
              copy.roughness = 0.90;
            } else if (matName.includes('hair')) {
              copy.color.setHex(this.profile.visual.hairColor).lerp(new THREE.Color(0xffffff), 0.38);
              copy.roughness = 0.94;
            } else if (matName.includes('blazerfront')) {
              copy.color.setHex(0xd4d6d8).lerp(new THREE.Color(this.profile.visual.blazerColor), 0.25);
              copy.roughness = 0.92;
            } else if (matName.includes('cloth')) {
              copy.color.setHex(this.profile.visual.blazerColor).lerp(new THREE.Color(0xffffff), 0.30);
              copy.roughness = 0.94;
            } else if (matName.includes('trousers')) {
              copy.color.setHex(this.profile.visual.trousersColor).lerp(new THREE.Color(0xffffff), 0.34);
              copy.roughness = 0.94;
            } else if (matName.includes('skin')) {
              copy.color.setHex(this.profile.visual.skinColor);
              copy.roughness = 0.90;
            }

            copy.side = THREE.DoubleSide;
            copy.needsUpdate = true;
            return copy;
          });
          mesh.material = Array.isArray(mesh.material) ? tinted : tinted[0]!;
        }
      });

      this.group.add(loaded.scene);
      if (loaded.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(loaded.scene);
        const reg = (key: NpcClipKey, pat: RegExp): void => {
          const clip = loaded.animations.find((c) => pat.test(c.name));
          if (!clip || !this.mixer) return;
          const act = this.mixer.clipAction(clip);
          act.setLoop(THREE.LoopRepeat, Infinity);
          this.actions.set(key, act);
        };
        if (this.profile.role === 'teacher') {
          reg('teacher_idle', /teacheridle/i);
          reg('teacher_walk', /teacherwalk/i);
          reg('teacher_chalk', /teacherchalkwrite/i);
          reg('look', /lookatplayer/i);
          this.play('teacher_idle', 0.1);
        } else {
          reg('write_right', /seatedwrite$/i);
          reg('write_left', /seatedwriteleft/i);
          reg('page_turn', /seatedpageturn/i);
          reg('look_around', /seatedlookaround/i);
          reg('fidget', /seatedfidget/i);
          reg('look', /lookatplayer/i);
          reg('mimic_stare', /mimicstare/i);
          const defaultClip: NpcClipKey =
            this.profile.liveWritingHand === 'left' ? 'write_left' : 'write_right';
          this.play(defaultClip, 0.1);
        }
      }
      return this.group;
    }

    const fallback = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.96, 0.24),
      new THREE.MeshStandardMaterial({ color: this.profile.visual.blazerColor, roughness: 0.92 }),
    );
    fallback.position.y = 0.62;
    this.group.add(fallback);
    return this.group;
  }

  getActiveClip(): NpcClipKey | null {
    return this.activeClip;
  }

  play(key: NpcClipKey, fadeSec = 0.24, timeScale = 1.0): void {
    const next = this.actions.get(key);
    if (!next) return;
    next.enabled = true;
    next.setEffectiveTimeScale(timeScale);
    if (this.activeClip === key) return;
    const prev = this.activeClip ? this.actions.get(this.activeClip) : undefined;
    for (const [otherKey, action] of this.actions.entries()) {
      if (otherKey !== key && action !== prev) {
        action.stop();
      }
    }
    next.reset().setEffectiveWeight(1).play();
    if (prev && prev !== next) {
      next.crossFadeFrom(prev, fadeSec, false);
    }
    this.activeClip = key;
  }

  setInterrogationReaction(reaction: InterrogationReaction, durationSec = 3.2): void {
    this.reactionUntil = this.elapsed + durationSec;
    if (this.profile.role === 'teacher') {
      this.reactionClip = 'look';
      return;
    }
    if (reaction === 'mimic_stare') {
      this.reactionClip = 'mimic_stare';
    } else if (reaction === 'fidget') {
      this.reactionClip = 'fidget';
    } else if (reaction === 'defensive') {
      this.reactionClip = 'look_around';
    } else {
      this.reactionClip = 'look';
    }
  }

  faceYawSmooth(targetYaw: number, dt: number, clampOffsetFromBase?: number): void {
    let desired = targetYaw;
    if (clampOffsetFromBase !== undefined) {
      const delta = normalizeAngle(targetYaw - this.baseRotY);
      const clamped = Math.max(-clampOffsetFromBase, Math.min(clampOffsetFromBase, delta));
      desired = this.baseRotY + clamped;
    }
    const diff = normalizeAngle(desired - this.group.rotation.y);
    this.group.rotation.y += diff * Math.min(1, dt * 6.5);
  }

  update(
    dt: number,
    options: {
      beingLookedAt: boolean;
      isInterrogating: boolean;
      tension: number;
      playerPos?: THREE.Vector3;
      teacherClipOverride?: NpcClipKey;
      playerSpeed?: number;
      teacherPos?: THREE.Vector3;
      anyClassmateMissing?: boolean;
      isImpersonated?: boolean;
    },
  ): void {
    this.elapsed += dt;
    this.mixer?.update(dt);
    if (!this.group.visible) return;

    if (this.profile.role === 'teacher') {
      if (options.isInterrogating && options.playerPos) {
        const yawToPlayer =
          Math.atan2(
            options.playerPos.x - this.group.position.x,
            options.playerPos.z - this.group.position.z,
          ) + Math.PI;
        this.faceYawSmooth(yawToPlayer, dt);
        this.play(this.elapsed < this.reactionUntil && this.reactionClip ? this.reactionClip : 'look', 0.25);
        return;
      }
      if (options.teacherClipOverride) {
        this.play(options.teacherClipOverride, 0.28);
        return;
      }
      this.play(options.beingLookedAt ? 'look' : 'teacher_idle', 0.3);
      return;
    }

    // Active Interrogation Close-Up behavior for seated students
    if (options.isInterrogating) {
      if (options.playerPos) {
        const yawToPlayer =
          Math.atan2(
            options.playerPos.x - this.group.position.x,
            options.playerPos.z - this.group.position.z,
          ) + Math.PI;
        // Turn head/upper torso gently toward front-diagonal without spinning through backrest
        this.faceYawSmooth(yawToPlayer, dt, 0.42);
      }
      if (this.elapsed < this.reactionUntil && this.reactionClip) {
        this.play(this.reactionClip, 0.22);
      } else {
        this.play('look', 0.26);
      }
      return;
    }

    const distToPlayer = options.playerPos
      ? Math.hypot(
          options.playerPos.x - this.group.position.x,
          options.playerPos.z - this.group.position.z,
        )
      : 99;
    const yawToPlayer = options.playerPos
      ? Math.atan2(
          options.playerPos.x - this.group.position.x,
          options.playerPos.z - this.group.position.z,
        ) + Math.PI
      : this.baseRotY;

    // Mimic / Impersonator off-gaze stare: watches Daniel while he isn't looking
    if (
      (this.profile.isMimic || options.isImpersonated) &&
      !options.beingLookedAt &&
      options.playerPos &&
      distToPlayer < 4.8 &&
      (options.tension >= 24 ||
        Boolean(options.isImpersonated) ||
        Math.sin(this.elapsed * 0.45) > 0.25)
    ) {
      this.faceYawSmooth(yawToPlayer, dt, 0.36);
      this.play('mimic_stare', 0.32);
      return;
    }

    // Snap back to normal behavior as soon as Daniel looks directly at them (unless high tension mimic reveal)
    if (options.beingLookedAt) {
      this.faceYawSmooth(yawToPlayer, dt, 0.34);
      if (this.profile.isMimic || options.isImpersonated) {
        const writeClip: NpcClipKey =
          this.profile.liveWritingHand === 'left' ? 'write_left' : 'write_right';
        this.play(options.tension >= 65 ? 'mimic_stare' : writeClip, 0.22);
      } else {
        this.play('look', 0.28);
      }
      return;
    }

    // Footstep reaction: nearby human students glance toward brisk footsteps when not already focused
    if (
      !this.profile.isMimic &&
      options.playerPos &&
      (options.playerSpeed ?? 0) > 1.75 &&
      distToPlayer < 2.75
    ) {
      this.faceYawSmooth(yawToPlayer, dt, 0.32);
      this.play('look_around', 0.28);
      return;
    }

    // Periodically glance toward the teacher while pretending to work, else return to desk forward
    if (
      this.routineStep === 'look_around' &&
      options.teacherPos &&
      Math.sin(this.elapsed * 0.6) > 0.4
    ) {
      const yawToTeacher =
        Math.atan2(
          options.teacherPos.x - this.group.position.x,
          options.teacherPos.z - this.group.position.z,
        ) + Math.PI;
      this.faceYawSmooth(yawToTeacher, dt, 0.26);
    } else {
      this.faceYawSmooth(this.baseRotY, dt);
    }

    // Seeded ambient classroom routine; classmates fidget slightly faster if someone has vanished
    this.routineTimer -= dt * (options.anyClassmateMissing ? 1.4 : 1.0);
    if (this.routineTimer <= 0) {
      const roll = this.rng();
      if (roll < 0.50) {
        this.routineStep = 'write';
        this.routineTimer = 4.5 + this.rng() * 4.5;
      } else if (roll < 0.72) {
        this.routineStep = 'page_turn';
        this.routineTimer = 2.1 + this.rng() * 0.8;
      } else if (roll < 0.88) {
        this.routineStep = 'look_around';
        this.routineTimer = 2.8 + this.rng() * 1.2;
      } else {
        this.routineStep = 'fidget';
        this.routineTimer = 2.0 + this.rng() * 0.9;
      }
    }

    if (this.routineStep === 'write') {
      const writeClip: NpcClipKey =
        this.profile.liveWritingHand === 'left' ? 'write_left' : 'write_right';
      this.play(writeClip, 0.32);
    } else if (this.routineStep === 'page_turn') {
      this.play('page_turn', 0.28);
    } else if (this.routineStep === 'look_around') {
      this.play('look_around', 0.32);
    } else {
      this.play('fidget', 0.26);
    }
  }

  dispose(): void {
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mats = Array.isArray((obj as THREE.Mesh).material)
          ? ((obj as THREE.Mesh).material as THREE.Material[])
          : [(obj as THREE.Mesh).material as THREE.Material];
        for (const m of mats) {
          m?.dispose();
        }
      }
    });
  }
}

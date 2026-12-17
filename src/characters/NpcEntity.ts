/** Manages a single 3D rigged Student or Teacher NPC instance, material variation, and AnimationMixer state. */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { CharacterProfile } from './CharacterDatabase.ts';

type NpcClipKey = 'write_right' | 'write_left' | 'look' | 'mimic_stare' | 'teacher_idle';

export class NpcEntity {
  readonly profile: CharacterProfile;
  readonly group = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private readonly actions = new Map<NpcClipKey, THREE.AnimationAction>();
  private activeClip: NpcClipKey | null = null;
  private elapsed = 0;

  constructor(profile: CharacterProfile) {
    this.profile = profile;
    this.group.name = `NPC_${profile.id}`;
  }

  async init(loader: AssetLoader): Promise<THREE.Group> {
    const modelId = this.profile.role === 'teacher' ? 'npc_teacher' : 'npc_student';
    const loaded = await loader.loadModel(modelId);
    if (loaded) {
      // Blender NPCs face -Y (+Z in glTF); align front cleanly with Three.js -Z convention
      loaded.scene.rotation.y = Math.PI;

      loaded.scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const tinted = mats.map((m) => {
            if (!m) return m;
            const copy = m.clone() as THREE.MeshStandardMaterial;
            if (/blazer|cardigan/i.test(copy.name)) {
              copy.color.setHex(this.profile.visual.blazerColor);
            } else if (/hair/i.test(copy.name)) {
              copy.color.setHex(this.profile.visual.hairColor);
            } else if (/skin/i.test(copy.name)) {
              copy.color.setHex(this.profile.visual.skinColor);
            } else if (/trousers/i.test(copy.name)) {
              copy.color.setHex(this.profile.visual.trousersColor);
            }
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
          reg('look', /lookatplayer/i);
          this.play('teacher_idle', 0.1);
        } else {
          reg('write_right', /seatedwrite$/i);
          reg('write_left', /seatedwriteleft/i);
          reg('look', /lookatplayer/i);
          reg('mimic_stare', /mimicstare/i);
          const defaultClip: NpcClipKey =
            this.profile.liveWritingHand === 'left' ? 'write_left' : 'write_right';
          this.play(defaultClip, 0.1);
        }
      }
      return this.group;
    }

    // Minimal clean geometric fallback if model not loaded (e.g. unit test without asset server)
    const fallback = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 0.72, 4, 8),
      new THREE.MeshStandardMaterial({ color: this.profile.visual.blazerColor, roughness: 0.8 }),
    );
    fallback.position.y = 0.65;
    this.group.add(fallback);
    return this.group;
  }

  play(key: NpcClipKey, fadeSec = 0.28): void {
    if (this.activeClip === key) return;
    const next = this.actions.get(key);
    if (!next) return;
    const prev = this.activeClip ? this.actions.get(this.activeClip) : undefined;
    next.reset().setEffectiveWeight(1).play();
    if (prev && prev !== next) {
      next.crossFadeFrom(prev, fadeSec, false);
    }
    this.activeClip = key;
  }

  update(dt: number, options: { beingLookedAt: boolean; isInterrogating: boolean; tension: number }): void {
    this.elapsed += dt;
    this.mixer?.update(dt);
    if (!this.group.visible) return;

    if (this.profile.role === 'teacher') {
      this.play(options.beingLookedAt || options.isInterrogating ? 'look' : 'teacher_idle', 0.35);
      return;
    }

    // Subtle mimic creep: if Oliver is NOT being directly looked at during high tension, briefly stare
    if (
      this.profile.isMimic &&
      !options.isInterrogating &&
      !options.beingLookedAt &&
      options.tension >= 30 &&
      Math.sin(this.elapsed * 0.45) > 0.35
    ) {
      this.play('mimic_stare', 0.4);
      return;
    }

    if (options.isInterrogating || options.beingLookedAt) {
      this.play('look', 0.3);
    } else {
      const writeClip: NpcClipKey =
        this.profile.liveWritingHand === 'left' ? 'write_left' : 'write_right';
      this.play(writeClip, 0.35);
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

/** Manages The Substitute entity (52-bone animated GLB, 6 horror AnimationMixer clips, hallucination opacity fade, root lunge/recoil offsets, and close-up chiaroscuro rim light). */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { Language } from '../i18n/types.ts';
import { ProceduralTextures } from './ProceduralTextures.ts';

export type SubstituteClipId =
  | 'idle'
  | 'stare'
  | 'peek'
  | 'lunge'
  | 'grab_reach'
  | 'grab_scream';

export class SubstituteEntity {
  readonly group = new THREE.Group();
  readonly modelPivot = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private readonly actions = new Map<SubstituteClipId, THREE.AnimationAction>();
  private currentClip: SubstituteClipId | null = null;

  private jawTargets: Array<{ mesh: THREE.Mesh; index: number }> = [];
  private splitTargets: Array<{ mesh: THREE.Mesh; index: number }> = [];
  private badgeMeshes: THREE.Mesh[] = [];
  private bodyMaterials: Array<{
    material: THREE.Material;
    baseTransparent: boolean;
    baseDepthWrite: boolean;
    baseOpacity: number;
  }> = [];

  private currentLang: Language = 'en';
  private jawTargetWeight = 0;
  private jawCurrentWeight = 0;
  private splitTargetWeight = 0;
  private splitCurrentWeight = 0;
  private revealSnapping = false;
  private grabPoseActive = false;
  private hallucinationOpacity = 1;
  private readonly closeRimLight: THREE.PointLight;
  private baseYaw = 0;
  private elapsed = 0;

  constructor() {
    this.group.name = 'TheSubstitute';
    this.group.visible = false;
    this.modelPivot.name = 'SubstituteModelPivot';
    this.group.add(this.modelPivot);

    // Dedicated close-up cold overhead-side chiaroscuro light mounted above/front of -Z face for ShoulderGrab reveal
    this.closeRimLight = new THREE.PointLight(0x8ea6a2, 0, 4.2, 1.35);
    this.closeRimLight.position.set(0.26, 2.22, -0.52);
    this.group.add(this.closeRimLight);
  }

  async init(loader: AssetLoader): Promise<void> {
    const loaded = await loader.loadModel('the_substitute');
    if (loaded) {
      this.jawTargets = [];
      this.splitTargets = [];
      this.badgeMeshes = [];
      this.bodyMaterials = [];
      this.actions.clear();

      // Our 52-bone Blender rig faces Blender -Y (+Z in glTF), whereas Three.js entity forward convention is -Z.
      loaded.scene.rotation.y = Math.PI;

      const seenMaterials = new Set<THREE.Material>();
      loaded.scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.frustumCulled = false;
          if (mesh.name.toLowerCase().includes('badge1994dmercer')) {
            this.badgeMeshes.push(mesh);
          }
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const clonedMats = mats.map((m) => {
            if (!m) return m;
            if (!seenMaterials.has(m)) {
              const copy = m.clone();
              seenMaterials.add(copy);
              this.bodyMaterials.push({
                material: copy,
                baseTransparent: copy.transparent,
                baseDepthWrite: copy.depthWrite,
                baseOpacity: copy.opacity,
              });
              return copy;
            }
            return m;
          });
          mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0]!;

          const dict = mesh.morphTargetDictionary;
          if (dict && mesh.morphTargetInfluences) {
            if (dict['JawOpen'] !== undefined) {
              this.jawTargets.push({ mesh, index: dict['JawOpen'] });
            }
            if (dict['ScreamSplit'] !== undefined) {
              this.splitTargets.push({ mesh, index: dict['ScreamSplit'] });
            }
          }
        }
      });

      this.setLanguage(this.currentLang);
      this.modelPivot.add(loaded.scene);

      if (loaded.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(loaded.scene);

        const registerClip = (
          id: SubstituteClipId,
          pattern: RegExp,
          loop: boolean,
          fallbackFirst = false,
        ): void => {
          const clip =
            loaded.animations.find((c) => pattern.test(c.name)) ??
            (fallbackFirst ? loaded.animations[0] : undefined);
          if (!clip || !this.mixer) return;
          const act = this.mixer.clipAction(clip);
          if (loop) {
            act.setLoop(THREE.LoopRepeat, Infinity);
            act.clampWhenFinished = false;
          } else {
            act.setLoop(THREE.LoopOnce, 1);
            act.clampWhenFinished = true;
          }
          this.actions.set(id, act);
        };

        registerClip('idle', /idle/i, true, true);
        registerClip('stare', /hallucination|stare/i, true);
        registerClip('peek', /peek/i, false);
        registerClip('lunge', /lunge/i, false);
        registerClip('grab_reach', /grabreach|shouldergrab$/i, false);
        registerClip('grab_scream', /grabscream|snap|twitch/i, false);

        const idle = this.actions.get('idle');
        if (idle) {
          idle.play();
          this.currentClip = 'idle';
        }
      }
      return;
    }

    // Fallback uncanny ~2.10m silhouette if .glb has not been built
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x615650, roughness: 0.75 });
    this.bodyMaterials.push(
      { material: darkMat, baseTransparent: false, baseDepthWrite: true, baseOpacity: 1 },
      { material: skinMat, baseTransparent: false, baseDepthWrite: true, baseOpacity: 1 },
    );
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.22), darkMat);
    body.position.y = 0.86;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.24, 14), skinMat);
    head.position.y = 1.96;
    this.modelPivot.add(body, head);
  }

  setLanguage(lang: Language): void {
    this.currentLang = lang;
    if (this.badgeMeshes.length === 0) return;
    const tex = ProceduralTextures.createStaffBadgeTexture(lang);
    for (const mesh of this.badgeMeshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (m && 'map' in m) {
          (m as THREE.MeshStandardMaterial).map = tex;
          m.needsUpdate = true;
        }
      }
    }
  }

  setHallucinationOpacity(alpha: number): void {
    const clamped = Math.max(0, Math.min(1, alpha));
    if (Math.abs(clamped - this.hallucinationOpacity) < 0.005) return;
    this.hallucinationOpacity = clamped;
    const fading = clamped < 0.985;
    for (const entry of this.bodyMaterials) {
      entry.material.transparent = fading ? true : entry.baseTransparent;
      entry.material.depthWrite = fading ? false : entry.baseDepthWrite;
      entry.material.opacity = entry.baseOpacity * clamped;
      entry.material.needsUpdate = true;
    }
  }

  setRootOffset(x: number, y: number, z: number): void {
    this.modelPivot.position.set(x, y, z);
  }

  playClip(clip: SubstituteClipId, fadeSec = 0.16, timeScale = 1.0): void {
    if (!this.mixer) return;
    const nextAction = this.actions.get(clip) ?? this.actions.get('idle');
    if (!nextAction) return;

    const prevAction = this.currentClip ? this.actions.get(this.currentClip) : undefined;
    nextAction.enabled = true;
    nextAction.setEffectiveTimeScale(timeScale);
    nextAction.setEffectiveWeight(1);

    if (prevAction && prevAction !== nextAction) {
      nextAction.reset().play();
      nextAction.crossFadeFrom(prevAction, Math.max(0.04, fadeSec), false);
    } else if (prevAction !== nextAction || nextAction.loop === THREE.LoopOnce) {
      nextAction.reset().play();
    }
    this.currentClip = clip;
  }

  setSighting(
    visible: boolean,
    position?: [number, number, number],
    yaw = 0,
    initialClip: SubstituteClipId = 'idle',
  ): void {
    this.group.visible = visible;
    this.baseYaw = yaw;
    this.group.rotation.z = 0;
    if (position) {
      this.group.position.set(position[0], position[1], position[2]);
    }
    this.group.rotation.y = yaw;
    if (!visible) {
      this.playGrabPose(false);
      this.setHallucinationOpacity(1);
      this.setRootOffset(0, 0, 0);
    } else if (!this.grabPoseActive) {
      this.setRootOffset(0, 0, 0);
      this.setHallucinationOpacity(1);
      this.playClip(initialClip, 0.12);
    }
  }

  /** Rotate The Substitute so its local -Z face points directly toward (targetX, targetZ). */
  faceToward(targetX: number, targetZ: number): void {
    const dx = targetX - this.group.position.x;
    const dz = targetZ - this.group.position.z;
    const yaw = Math.atan2(dx, dz) + Math.PI;
    this.baseYaw = yaw;
    this.group.rotation.y = yaw;
  }

  playGrabPose(active: boolean): void {
    this.grabPoseActive = active;
    this.closeRimLight.intensity = active ? 2.2 : 0;
    if (!active) {
      this.jawTargetWeight = 0;
      this.jawCurrentWeight = 0;
      this.splitTargetWeight = 0;
      this.splitCurrentWeight = 0;
      this.revealSnapping = false;
      this.setRootOffset(0, 0, 0);
      this.actions.get('grab_scream')?.stop();
      this.applyMorphWeight(this.jawTargets, 0);
      this.applyMorphWeight(this.splitTargets, 0);
      this.playClip('idle', 0.2);
      return;
    }

    this.setHallucinationOpacity(1);
    this.setRootOffset(0, 0, 0);
    this.playClip('grab_reach', 0.14);
  }

  /** Trigger violent close-up head snap, lunging scream, and skeletal/morph terror reveal. */
  triggerRevealSnap(): void {
    this.jawTargetWeight = 1.0;
    this.splitTargetWeight = 1.0;
    this.revealSnapping = true;
    this.playClip('grab_scream', 0.08, 1.08);
  }

  private applyMorphWeight(targets: ReadonlyArray<{ mesh: THREE.Mesh; index: number }>, weight: number): void {
    for (const target of targets) {
      if (target.mesh.morphTargetInfluences) {
        target.mesh.morphTargetInfluences[target.index] = weight;
      }
    }
  }

  update(dt: number, options?: { playerLooking?: boolean; highTension?: boolean }): void {
    this.mixer?.update(dt);
    this.elapsed += dt;
    if (!this.group.visible) return;

    if (this.revealSnapping) {
      this.jawCurrentWeight += (this.jawTargetWeight - this.jawCurrentWeight) * Math.min(1, dt * 15);
      this.splitCurrentWeight += (this.splitTargetWeight - this.splitCurrentWeight) * Math.min(1, dt * 14);
      const chatter = 0.88 + 0.12 * Math.sin(this.elapsed * 52);
      this.applyMorphWeight(this.jawTargets, Math.min(1, this.jawCurrentWeight * chatter));
      this.applyMorphWeight(this.splitTargets, Math.min(1, this.splitCurrentWeight * chatter));

      // Forward lunge straight toward camera + erratic flicker rim lighting
      this.modelPivot.position.z += (-0.18 - this.modelPivot.position.z) * Math.min(1, dt * 9);
      this.closeRimLight.intensity = 2.4 + Math.sin(this.elapsed * 46) * 0.72;

      const shiverY = Math.sin(this.elapsed * 53) * Math.cos(this.elapsed * 37) * 0.036;
      const shiverZ = Math.sin(this.elapsed * 41) * 0.028;
      this.group.rotation.y = this.baseYaw + shiverY;
      this.group.rotation.z = 0.04 + shiverZ;
      return;
    }

    // Subtle living jaw micro-motion
    const idleJaw = this.grabPoseActive ? 0.25 : 0.08 + 0.08 * Math.sin(this.elapsed * 2.1);
    this.jawCurrentWeight += (idleJaw - this.jawCurrentWeight) * Math.min(1, dt * 4);
    this.applyMorphWeight(this.jawTargets, this.jawCurrentWeight);

    const targetLean = options?.playerLooking && !this.grabPoseActive ? 0.035 : 0;
    this.group.rotation.z += (targetLean - this.group.rotation.z) * Math.min(1, dt * 1.6);

    if (options?.highTension && options?.playerLooking && !this.grabPoseActive) {
      const twitch = Math.sin(this.elapsed * 29) * Math.sin(this.elapsed * 47) > 0.82 ? 0.04 : 0;
      this.group.rotation.y = this.baseYaw + twitch;
    } else {
      this.group.rotation.y = this.baseYaw;
    }
  }
}

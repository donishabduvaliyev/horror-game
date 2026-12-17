/** Manages The Substitute entity (52-bone animated GLB, 6 horror AnimationMixer clips, hallucination opacity fade, root lunge/recoil offsets, and close-up chiaroscuro rim light). */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { Language } from '../i18n/types.ts';
import { ProceduralTextures } from './ProceduralTextures.ts';

export type SubstituteClipId =
  | 'idle'
  | 'stare'
  | 'peek'
  | 'stalk'
  | 'lunge'
  | 'grab_reach'
  | 'grab_scream';

export interface SubstituteChaseKinematics {
  readonly active: boolean;
  readonly mode: 'stalk_burst' | 'freeze_twitch' | 'explosive_sprint' | 'shadow_blink';
  readonly speed: number;
  readonly turnRate: number;
  readonly proximity01: number;
}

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
  private chaseKinematics: SubstituteChaseKinematics | null = null;
  private chaseStridePhase = 0;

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
        this.bindAnimations(loaded.scene, loaded.animations);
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

  bindAnimations(sceneRoot: THREE.Object3D, animations: readonly THREE.AnimationClip[]): void {
    this.actions.clear();
    this.currentClip = null;
    this.mixer = new THREE.AnimationMixer(sceneRoot);

    const registerClip = (
      id: SubstituteClipId,
      pattern: RegExp,
      loop: boolean,
      fallbackFirst = false,
    ): void => {
      const clip =
        animations.find((c) => pattern.test(c.name)) ??
        (fallbackFirst ? animations[0] : undefined);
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
    registerClip('stalk', /stalk/i, true);
    registerClip('lunge', /lunge/i, true);
    registerClip('grab_reach', /grabreach|shouldergrab$/i, false);
    registerClip('grab_scream', /grabscream|snap|twitch/i, false);

    const idle = this.actions.get('idle');
    if (idle) {
      idle.play();
      this.currentClip = 'idle';
    }
  }

  getCurrentClip(): SubstituteClipId | null {
    return this.currentClip;
  }

  getActionTime(clip: SubstituteClipId): number {
    return this.actions.get(clip)?.time ?? 0;
  }

  setRootOffset(x: number, y: number, z: number): void {
    this.modelPivot.position.set(x, y, z);
  }

  playClip(clip: SubstituteClipId, fadeSec = 0.16, timeScale = 1.0, forceRestart = false): void {
    if (!this.mixer) return;
    const resolvedClip: SubstituteClipId = this.actions.has(clip)
      ? clip
      : clip === 'stalk' && this.actions.has('lunge')
        ? 'lunge'
        : 'idle';
    const nextAction = this.actions.get(resolvedClip);
    if (!nextAction) return;

    if (this.currentClip === resolvedClip && !forceRestart) {
      nextAction.enabled = true;
      nextAction.setEffectiveTimeScale(timeScale);
      return;
    }

    const prevAction = this.currentClip ? this.actions.get(this.currentClip) : undefined;
    nextAction.enabled = true;
    nextAction.setEffectiveTimeScale(timeScale);
    nextAction.setEffectiveWeight(1);

    if (prevAction && prevAction !== nextAction) {
      nextAction.reset().play();
      nextAction.crossFadeFrom(prevAction, Math.max(0.04, fadeSec), false);
    } else {
      nextAction.reset().play();
    }
    this.currentClip = resolvedClip;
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
      this.chaseKinematics = null;
      this.playGrabPose(false);
      this.setHallucinationOpacity(1);
      this.setRootOffset(0, 0, 0);
      this.modelPivot.rotation.set(0, 0, 0);
    } else if (!this.grabPoseActive) {
      this.setRootOffset(0, 0, 0);
      this.modelPivot.rotation.set(0, 0, 0);
      this.setHallucinationOpacity(1);
      this.playClip(initialClip, 0.12);
    }
  }

  setChaseKinematics(kinematics: SubstituteChaseKinematics | null): void {
    if (!kinematics || !kinematics.active) {
      if (this.chaseKinematics !== null) {
        this.chaseKinematics = null;
        this.modelPivot.rotation.set(0, 0, 0);
        this.modelPivot.position.set(0, 0, 0);
        if (!this.grabPoseActive) {
          this.closeRimLight.intensity = 0;
        }
      }
      return;
    }
    this.chaseKinematics = kinematics;
  }

  /** Rotate The Substitute so its local -Z face points directly toward (targetX, targetZ). */
  faceToward(targetX: number, targetZ: number): void {
    const dx = targetX - this.group.position.x;
    const dz = targetZ - this.group.position.z;
    const yaw = Math.atan2(dx, dz) + Math.PI;
    this.baseYaw = yaw;
    this.group.rotation.y = yaw;
  }

  /**
   * Snap-interpolate yaw aggressively toward (targetX, targetZ) and return signed turn rate (rad/s)
   * so corner banking roll and twitch kinematics feel fast, sharp, and alive.
   */
  faceTowardSharp(targetX: number, targetZ: number, dt: number, sharpness = 15): number {
    const dx = targetX - this.group.position.x;
    const dz = targetZ - this.group.position.z;
    if (dx * dx + dz * dz < 1e-6) return 0;
    const targetYaw = Math.atan2(dx, dz) + Math.PI;
    let delta = targetYaw - this.baseYaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    const alpha = 1 - Math.exp(-Math.max(1, sharpness) * Math.max(0.001, dt));
    const step = delta * alpha;
    this.baseYaw += step;
    this.group.rotation.y = this.baseYaw;
    return dt > 1e-4 ? step / dt : 0;
  }

  playGrabPose(active: boolean): void {
    this.grabPoseActive = active;
    this.closeRimLight.intensity = active ? 2.2 : 0;
    if (active) {
      this.chaseKinematics = null;
      this.modelPivot.rotation.set(0, 0, 0);
    }
    if (!active) {
      this.jawTargetWeight = 0;
      this.jawCurrentWeight = 0;
      this.splitTargetWeight = 0;
      this.splitCurrentWeight = 0;
      this.revealSnapping = false;
      this.setRootOffset(0, 0, 0);
      this.modelPivot.rotation.set(0, 0, 0);
      this.actions.get('grab_scream')?.stop();
      this.applyMorphWeight(this.jawTargets, 0);
      this.applyMorphWeight(this.splitTargets, 0);
      this.playClip('idle', 0.2);
      return;
    }

    this.setHallucinationOpacity(1);
    this.setRootOffset(0, 0, 0);
    this.playClip('grab_reach', 0.14, 1.0, true);
  }

  /** Trigger violent close-up head snap, lunging scream, and skeletal/morph terror reveal. */
  triggerRevealSnap(): void {
    this.jawTargetWeight = 1.0;
    this.splitTargetWeight = 1.0;
    this.revealSnapping = true;
    this.playClip('grab_scream', 0.08, 1.12, true);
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

    if (this.chaseKinematics?.active && !this.grabPoseActive) {
      const ck = this.chaseKinematics;
      const prox = Math.max(0, Math.min(1, ck.proximity01));
      this.chaseStridePhase += dt * Math.max(1.5, ck.speed * 3.8);

      // Jacob's Ladder / P.T.-style sharp erratic horror spasms
      const spasmWave = Math.sin(this.elapsed * 37) * Math.sin(this.elapsed * 59);
      const sharpSnap =
        ck.mode === 'freeze_twitch'
          ? (Math.sin(this.elapsed * 43) > 0.15 ? 1 : -1) * 0.16
          : ck.mode === 'explosive_sprint' && spasmWave > 0.62
            ? Math.sign(spasmWave) * 0.13
            : 0;

      // Aggressive predatory forward hunch pitch & pounding stride heave
      let targetPitch = -0.14;
      let strideY = 0;
      let surgeZ = -0.05;
      let jitterX = 0;
      let rollSway = Math.sin(this.chaseStridePhase) * 0.055;
      let desiredJaw = 0.36 + prox * 0.28;
      let desiredSplit = 0.14 + prox * 0.28;

      if (ck.mode === 'explosive_sprint') {
        targetPitch = -0.27 + Math.sin(this.chaseStridePhase * 2) * 0.055;
        strideY = Math.abs(Math.sin(this.chaseStridePhase)) * 0.088;
        surgeZ = -0.15;
        jitterX = Math.sin(this.elapsed * 41) * (0.014 + prox * 0.022);
        rollSway = Math.sin(this.chaseStridePhase) * 0.115;
        desiredJaw = Math.min(1, 0.78 + prox * 0.22);
        desiredSplit = Math.min(1, 0.46 + prox * 0.42);
      } else if (ck.mode === 'freeze_twitch') {
        targetPitch = 0.07 + sharpSnap * 0.55;
        strideY = 0;
        surgeZ = 0.02;
        jitterX = Math.sin(this.elapsed * 64) * 0.032;
        rollSway = sharpSnap * 0.9;
        desiredJaw = 0.88;
        desiredSplit = 0.72;
      } else if (ck.mode === 'stalk_burst') {
        targetPitch = -0.15 + Math.sin(this.chaseStridePhase * 2) * 0.03;
        strideY = Math.abs(Math.sin(this.chaseStridePhase)) * 0.048;
      } else {
        // shadow_blink
        targetPitch = -0.32;
        strideY = 0.04;
        surgeZ = -0.18;
        desiredJaw = 0.92;
        desiredSplit = 0.82;
      }

      const bankRoll = Math.max(-0.24, Math.min(0.24, -ck.turnRate * 0.11));
      const lerpFast = Math.min(1, dt * 18);

      this.modelPivot.rotation.x += (targetPitch - this.modelPivot.rotation.x) * lerpFast;
      this.modelPivot.rotation.z += (bankRoll + rollSway - this.modelPivot.rotation.z) * lerpFast;
      this.modelPivot.position.x += (jitterX - this.modelPivot.position.x) * lerpFast;
      this.modelPivot.position.y += (strideY - this.modelPivot.position.y) * lerpFast;
      this.modelPivot.position.z += (surgeZ - this.modelPivot.position.z) * lerpFast;

      this.group.rotation.y = this.baseYaw + sharpSnap;
      this.group.rotation.z = bankRoll * 0.35;

      this.jawCurrentWeight += (desiredJaw - this.jawCurrentWeight) * Math.min(1, dt * 16);
      this.splitCurrentWeight += (desiredSplit - this.splitCurrentWeight) * Math.min(1, dt * 14);
      const chatter =
        ck.mode === 'explosive_sprint' || ck.mode === 'freeze_twitch'
          ? 0.86 + 0.14 * Math.sin(this.elapsed * 48)
          : 1;
      this.applyMorphWeight(this.jawTargets, Math.min(1, this.jawCurrentWeight * chatter));
      this.applyMorphWeight(this.splitTargets, Math.min(1, this.splitCurrentWeight * chatter));

      const rimBase = ck.mode === 'explosive_sprint' || ck.mode === 'freeze_twitch' ? 1.35 : 0.65;
      this.closeRimLight.intensity = rimBase * (0.35 + prox * 0.85) + Math.max(0, Math.sin(this.elapsed * 32)) * 0.45 * prox;
      return;
    }

    // Subtle living jaw micro-motion
    const idleJaw = this.grabPoseActive ? 0.25 : 0.08 + 0.08 * Math.sin(this.elapsed * 2.1);
    this.jawCurrentWeight += (idleJaw - this.jawCurrentWeight) * Math.min(1, dt * 4);
    this.applyMorphWeight(this.jawTargets, this.jawCurrentWeight);
    if (!this.grabPoseActive && this.splitCurrentWeight > 0.005) {
      this.splitCurrentWeight += (0 - this.splitCurrentWeight) * Math.min(1, dt * 6);
      this.applyMorphWeight(this.splitTargets, this.splitCurrentWeight);
    }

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

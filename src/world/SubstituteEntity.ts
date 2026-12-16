/** Manages The Substitute entity instance (loads 12-joint rigged Blender .glb, fluid IdleStillness / ShoulderGrab / HeadSnap crossfades, JawOpen + ScreamSplit screaming morphs, forward lunge, and close-up rim light). */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { Language } from '../i18n/types.ts';
import { ProceduralTextures } from './ProceduralTextures.ts';

export class SubstituteEntity {
  readonly group = new THREE.Group();
  readonly modelPivot = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private idleAction: THREE.AnimationAction | null = null;
  private grabAction: THREE.AnimationAction | null = null;
  private snapAction: THREE.AnimationAction | null = null;
  private jawTargets: Array<{ mesh: THREE.Mesh; index: number }> = [];
  private splitTargets: Array<{ mesh: THREE.Mesh; index: number }> = [];
  private badgeMeshes: THREE.Mesh[] = [];
  private currentLang: Language = 'en';
  private jawTargetWeight = 0;
  private jawCurrentWeight = 0;
  private splitTargetWeight = 0;
  private splitCurrentWeight = 0;
  private revealSnapping = false;
  private grabPoseActive = false;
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
      loaded.scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.frustumCulled = false;
          if (mesh.name.toLowerCase().includes('badge1994dmercer')) {
            this.badgeMeshes.push(mesh);
          }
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
        const idleClip =
          loaded.animations.find((c) => /idle/i.test(c.name)) ?? loaded.animations[0]!;
        const grabClip = loaded.animations.find((c) => /grab/i.test(c.name));
        const snapClip = loaded.animations.find((c) => /snap|twitch/i.test(c.name));

        this.idleAction = this.mixer.clipAction(idleClip);
        this.idleAction.play();

        if (grabClip) {
          this.grabAction = this.mixer.clipAction(grabClip);
          this.grabAction.setLoop(THREE.LoopOnce, 1);
          this.grabAction.clampWhenFinished = true;
        }
        if (snapClip) {
          this.snapAction = this.mixer.clipAction(snapClip);
          this.snapAction.setLoop(THREE.LoopOnce, 1);
          this.snapAction.clampWhenFinished = true;
        }
      }
      return;
    }
    // Fallback uncanny ~2.14m silhouette if .glb has not been built
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x615650, roughness: 0.75 });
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

  setSighting(visible: boolean, position?: [number, number, number], yaw = 0): void {
    this.group.visible = visible;
    this.baseYaw = yaw;
    this.group.rotation.z = 0;
    if (position) {
      this.group.position.set(position[0], position[1], position[2]);
    }
    this.group.rotation.y = yaw;
    if (!visible) {
      this.playGrabPose(false);
    }
  }

  /** Rotate The Substitute so its local -Z face points directly toward (targetX, targetZ). */
  faceToward(targetX: number, targetZ: number): void {
    const dx = targetX - this.group.position.x;
    const dz = targetZ - this.group.position.z;
    // At rotY=0 local front is -Z, so +PI aligns -Z with (dx, dz)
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
      this.modelPivot.position.set(0, 0, 0);
      this.snapAction?.stop();
      this.applyMorphWeight(this.jawTargets, 0);
      this.applyMorphWeight(this.splitTargets, 0);
    }
    if (!this.mixer) return;
    if (active && this.grabAction) {
      this.grabAction.reset().setEffectiveWeight(1).play();
      if (this.idleAction) {
        this.grabAction.crossFadeFrom(this.idleAction, 0.18, false);
      }
    } else if (this.idleAction) {
      this.idleAction.reset().setEffectiveWeight(1).play();
      if (this.grabAction) {
        this.idleAction.crossFadeFrom(this.grabAction, 0.2, false);
      }
    }
  }

  /** Trigger violent close-up head snap, lunging scream, and JawOpen + ScreamSplit unhinge morphs. */
  triggerRevealSnap(): void {
    this.jawTargetWeight = 1.0;
    this.splitTargetWeight = 1.0;
    this.revealSnapping = true;
    if (this.snapAction) {
      this.snapAction.reset();
      this.snapAction.setEffectiveWeight(1);
      this.snapAction.play();
    }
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
      this.modelPivot.position.z += (-0.15 - this.modelPivot.position.z) * Math.min(1, dt * 9);
      this.closeRimLight.intensity = 2.3 + Math.sin(this.elapsed * 46) * 0.65;

      const shiverY = Math.sin(this.elapsed * 53) * Math.cos(this.elapsed * 37) * 0.042;
      const shiverZ = Math.sin(this.elapsed * 41) * 0.036;
      this.group.rotation.y = this.baseYaw + shiverY;
      this.group.rotation.z = 0.07 + shiverZ;
      return;
    }

    // Subtle living jaw/breathing micro-motion even when lurking down a hallway
    const idleJaw = this.grabPoseActive ? 0.25 : 0.08 + 0.08 * Math.sin(this.elapsed * 2.1);
    this.jawCurrentWeight += (idleJaw - this.jawCurrentWeight) * Math.min(1, dt * 4);
    this.applyMorphWeight(this.jawTargets, this.jawCurrentWeight);

    const targetLean = options?.playerLooking ? 0.065 : 0;
    this.group.rotation.z += (targetLean - this.group.rotation.z) * Math.min(1, dt * 1.4);

    if (options?.highTension && options?.playerLooking) {
      const twitch = Math.sin(this.elapsed * 29) * Math.sin(this.elapsed * 47) > 0.82 ? 0.045 : 0;
      this.group.rotation.y = this.baseYaw + twitch;
    } else {
      this.group.rotation.y = this.baseYaw;
    }
  }
}

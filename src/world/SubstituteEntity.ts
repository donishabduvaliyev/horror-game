/** Manages The Substitute entity instance (loads rigged Blender .glb, IdleStillness & ShoulderGrab clips, and close-up rim light). */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';

export class SubstituteEntity {
  readonly group = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private idleAction: THREE.AnimationAction | null = null;
  private grabAction: THREE.AnimationAction | null = null;
  private snapAction: THREE.AnimationAction | null = null;
  private jawTargets: Array<{ mesh: THREE.Mesh; index: number }> = [];
  private jawTargetWeight = 0;
  private jawCurrentWeight = 0;
  private revealSnapping = false;
  private readonly closeRimLight: THREE.PointLight;
  private baseYaw = 0;
  private elapsed = 0;

  constructor() {
    this.group.name = 'TheSubstitute';
    this.group.visible = false;

    // Dedicated close-up cold overhead-side chiaroscuro light mounted above/front of -Z face for ShoulderGrab reveal
    this.closeRimLight = new THREE.PointLight(0x8ea6a2, 0, 4.2, 1.35);
    this.closeRimLight.position.set(0.26, 2.22, -0.52);
    this.group.add(this.closeRimLight);
  }

  async init(loader: AssetLoader): Promise<void> {
    const loaded = await loader.loadModel('the_substitute');
    if (loaded) {
      this.jawTargets = [];
      loaded.scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.frustumCulled = false;
          const jawIdx = mesh.morphTargetDictionary?.['JawOpen'];
          if (jawIdx !== undefined && mesh.morphTargetInfluences) {
            this.jawTargets.push({ mesh, index: jawIdx });
          }
        }
      });
      this.group.add(loaded.scene);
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
    this.group.add(body, head);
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
    this.closeRimLight.intensity = active ? 2.2 : 0;
    if (!active) {
      this.jawTargetWeight = 0;
      this.jawCurrentWeight = 0;
      this.revealSnapping = false;
      this.snapAction?.stop();
      for (const target of this.jawTargets) {
        if (target.mesh.morphTargetInfluences) {
          target.mesh.morphTargetInfluences[target.index] = 0;
        }
      }
    }
    if (!this.mixer) return;
    if (active && this.grabAction) {
      this.idleAction?.stop();
      this.grabAction.reset();
      this.grabAction.setEffectiveWeight(1);
      this.grabAction.play();
    } else if (this.idleAction) {
      this.grabAction?.stop();
      this.idleAction.reset();
      this.idleAction.setEffectiveWeight(1);
      this.idleAction.play();
    }
  }

  /** Trigger violent close-up head snap and JawOpen unhinge morph on reveal scream. */
  triggerRevealSnap(): void {
    this.jawTargetWeight = 1.0;
    this.revealSnapping = true;
    if (this.snapAction) {
      this.snapAction.reset();
      this.snapAction.setEffectiveWeight(1);
      this.snapAction.play();
    }
  }

  update(dt: number, options?: { playerLooking?: boolean; highTension?: boolean }): void {
    this.mixer?.update(dt);
    this.elapsed += dt;
    if (!this.group.visible) return;

    this.jawCurrentWeight += (this.jawTargetWeight - this.jawCurrentWeight) * Math.min(1, dt * 7.5);
    for (const target of this.jawTargets) {
      if (target.mesh.morphTargetInfluences) {
        target.mesh.morphTargetInfluences[target.index] = this.jawCurrentWeight;
      }
    }

    if (this.revealSnapping) {
      const shiverY = Math.sin(this.elapsed * 53) * Math.cos(this.elapsed * 37) * 0.035;
      const shiverZ = Math.sin(this.elapsed * 41) * 0.032;
      this.group.rotation.y = this.baseYaw + shiverY;
      this.group.rotation.z = 0.07 + shiverZ;
      return;
    }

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

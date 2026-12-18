/** First-person player movement, subtle stride head-bob, shadow-casting flashlight, and raycast interactables. */
import * as THREE from 'three';
import { CollisionSystem } from '../world/CollisionSystem.ts';
import type { InteractableTarget } from '../world/RoomFactory.ts';
import type { InputController } from './InputController.ts';

export class PlayerController {
  readonly camera: THREE.PerspectiveCamera;
  readonly flashlight: THREE.SpotLight;
  readonly flashlightTarget = new THREE.Object3D();
  readonly position = new THREE.Vector3(0, 1.65, 1);

  private readonly collision: CollisionSystem;
  private readonly input: InputController;
  private readonly raycaster = new THREE.Raycaster();
  private flashlightOn = false;
  private stridePhase = 0;
  private stepAccum = 0;
  private baseEyeHeight = 1.65;
  private currentEyeHeight = 1.65;
  private crouching = false;
  private stamina = 100;
  private exhausted = false;
  private regenDelayTimer = 0;
  private sprinting = false;
  private lockerLocked = false;
  private flashlightBaseIntensity = 11.5;

  constructor(camera: THREE.PerspectiveCamera, collision: CollisionSystem, input: InputController) {
    this.camera = camera;
    this.collision = collision;
    this.input = input;

    this.flashlight = new THREE.SpotLight(0xfff4de, 0, 22, Math.PI / 5.4, 0.55, 1.6);
    this.flashlight.castShadow = true;
    this.flashlight.shadow.mapSize.set(1024, 1024);
    this.flashlight.shadow.bias = -0.0005;
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlightTarget);
    this.flashlight.position.set(0.14, -0.1, -0.1);
    this.flashlightTarget.position.set(0, -0.05, -4);
    this.flashlight.target = this.flashlightTarget;
  }

  setSpawn(pos: THREE.Vector3, yaw: number): void {
    this.position.copy(pos);
    this.baseEyeHeight = pos.y;
    this.currentEyeHeight = pos.y;
    this.crouching = false;
    this.input.setCrouchToggled(false);
    this.input.setLookAngles(yaw, 0);
    this.syncCamera(0);
  }

  isCrouching(): boolean {
    return this.crouching;
  }

  getCurrentEyeHeight(): number {
    return this.currentEyeHeight;
  }

  setFlashlightEffectiveIntensity(intensity: number): void {
    this.flashlight.intensity = this.flashlightOn ? intensity : 0;
  }

  setFlashlightEnabled(on: boolean): void {
    this.flashlightOn = on;
    this.flashlight.intensity = on ? this.flashlightBaseIntensity : 0;
  }

  setNightShiftFlashlight(enabled: boolean): void {
    if (enabled) {
      this.flashlight.color.setHex(0xfff1d6);
      this.flashlight.distance = 18.0;
      this.flashlight.angle = Math.PI / 6.8;
      this.flashlight.penumbra = 0.52;
      this.flashlight.decay = 1.8;
      this.flashlightBaseIntensity = 12.5;
    } else {
      this.flashlight.color.setHex(0xfff4de);
      this.flashlight.distance = 22.0;
      this.flashlight.angle = Math.PI / 5.4;
      this.flashlight.penumbra = 0.55;
      this.flashlight.decay = 1.6;
      this.flashlightBaseIntensity = 11.5;
    }
    this.flashlight.intensity = this.flashlightOn ? this.flashlightBaseIntensity : 0;
  }

  toggleFlashlight(): boolean {
    if (this.lockerLocked) return false;
    this.flashlightOn = !this.flashlightOn;
    this.flashlight.intensity = this.flashlightOn ? this.flashlightBaseIntensity : 0;
    return this.flashlightOn;
  }

  getStamina01(): number {
    return Math.max(0, Math.min(1, this.stamina / 100));
  }

  isSprinting(): boolean {
    return this.sprinting;
  }

  isExhausted(): boolean {
    return this.exhausted;
  }

  resetStamina(): void {
    this.stamina = 100;
    this.exhausted = false;
    this.regenDelayTimer = 0;
    this.sprinting = false;
  }

  setLockerLock(active: boolean, baseYaw = 0, pos?: THREE.Vector3): void {
    this.lockerLocked = active;
    if (active) {
      this.sprinting = false;
      this.setFlashlightEnabled(false);
      if (pos) {
        this.position.copy(pos);
        this.currentEyeHeight = pos.y;
      }
      this.input.setLookAngles(baseYaw, 0);
      this.input.setYawPitchClamp({
        baseYaw,
        maxYawOffset: (35 * Math.PI) / 180,
        maxPitch: (15 * Math.PI) / 180,
      });
      this.syncCamera(0);
    } else {
      this.input.setYawPitchClamp(null);
      if (pos) {
        this.position.copy(pos);
        this.currentEyeHeight = pos.y;
        this.baseEyeHeight = pos.y;
      }
      this.syncCamera(0);
    }
  }

  isFlashlightOn(): boolean {
    return this.flashlightOn;
  }

  getForwardXZ(): THREE.Vector2 {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    return new THREE.Vector2(dir.x, dir.z).normalize();
  }

  update(
    dt: number,
    onFootstep: () => void,
    rigExtras?: {
      breathY: number;
      rollZ: number;
      shockPitch: number;
      shockYaw: number;
      shockRoll: number;
    },
  ): void {
    const { yaw, pitch } = this.input.getLookAngles();
    const snap = this.input.getMovementSnapshot();
    this.crouching = this.lockerLocked ? true : snap.crouching;
    const targetEye = this.lockerLocked
      ? this.currentEyeHeight
      : snap.crouching
        ? Math.max(0.95, this.baseEyeHeight - 0.58)
        : this.baseEyeHeight;
    if (!this.lockerLocked) {
      this.currentEyeHeight += (targetEye - this.currentEyeHeight) * Math.min(1, dt * 9.0);
    }

    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    const move = new THREE.Vector3()
      .addScaledVector(forward, snap.forward)
      .addScaledVector(right, snap.strafe);

    const moving = !this.lockerLocked && move.lengthSq() > 0;
    const wantsSprint = moving && snap.sprint && !snap.crouching && !this.exhausted;
    if (wantsSprint) {
      this.sprinting = true;
      this.regenDelayTimer = 1.1;
      this.stamina = Math.max(0, this.stamina - 22.0 * dt);
      if (this.stamina <= 0) {
        this.exhausted = true;
        this.sprinting = false;
      }
    } else {
      this.sprinting = false;
      if (this.regenDelayTimer > 0) {
        this.regenDelayTimer = Math.max(0, this.regenDelayTimer - dt);
      } else {
        const rate = moving ? 11.0 : 16.0;
        this.stamina = Math.min(100, this.stamina + rate * dt);
        if (this.exhausted && this.stamina >= 25) {
          this.exhausted = false;
        }
      }
    }

    let bobOffset = 0;
    if (moving) {
      move.normalize();
      const speed = snap.crouching ? 1.25 : snap.slowWalk ? 1.45 : this.sprinting ? 4.85 : 2.65;
      const next = this.collision.resolveMovement(
        this.position,
        move.x * speed * dt,
        move.z * speed * dt,
      );
      this.position.copy(next);
      this.stridePhase += dt * (snap.crouching ? 4.8 : snap.slowWalk ? 6.2 : this.sprinting ? 14.5 : 9.4);
      bobOffset =
        Math.sin(this.stridePhase) *
        (snap.crouching ? 0.008 : snap.slowWalk ? 0.012 : this.sprinting ? 0.036 : 0.024);

      this.stepAccum += dt * (snap.crouching ? 0.85 : snap.slowWalk ? 1.15 : this.sprinting ? 3.05 : 1.9);
      if (this.stepAccum >= 1) {
        this.stepAccum = 0;
        onFootstep();
      }
    } else {
      this.stridePhase = 0;
    }

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = yaw + (rigExtras?.shockYaw ?? 0);
    this.camera.rotation.x = pitch + (rigExtras?.shockPitch ?? 0);
    this.camera.rotation.z = (rigExtras?.rollZ ?? 0) + (rigExtras?.shockRoll ?? 0);
    this.syncCamera(bobOffset + (rigExtras?.breathY ?? 0));
  }

  findFocusedInteractable(targets: readonly InteractableTarget[]): InteractableTarget | null {
    if (targets.length === 0) return null;
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    this.raycaster.far = 2.75;

    let best: InteractableTarget | null = null;
    let bestDist = Infinity;

    for (const target of targets) {
      if (!target.object.visible) continue;
      const hits = this.raycaster.intersectObject(target.object, true);
      if (hits.length > 0 && hits[0]!.distance < bestDist) {
        best = target;
        bestDist = hits[0]!.distance;
      }
    }
    return best;
  }

  private syncCamera(bobOffset: number): void {
    this.camera.position.set(this.position.x, this.currentEyeHeight + bobOffset, this.position.z);
  }
}

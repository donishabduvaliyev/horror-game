/** Smooth cubic-eased 3D camera rig for fixed CRT Terminal inspection and live over-the-desk Interrogation. */
import * as THREE from 'three';

export type CameraFocusMode = 'none' | 'crt' | 'interrogation';

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function stepFocusProgress(
  current: number,
  target: 0 | 1,
  dt: number,
  durationSec = 0.42,
): number {
  if (durationSec <= 0) return target;
  const delta = dt / durationSec;
  if (target > current) {
    return Math.min(1, current + delta);
  }
  return Math.max(0, current - delta);
}

export class CameraFocusController {
  private mode: CameraFocusMode = 'none';
  private activeTarget: 0 | 1 = 0;
  private progress = 0;
  private time = 0;

  private readonly savedPos = new THREE.Vector3();
  private readonly savedQuat = new THREE.Quaternion();
  private savedFov = 64;

  private readonly focusPos = new THREE.Vector3();
  private readonly focusQuat = new THREE.Quaternion();
  private focusFov = 46;

  private readonly workPos = new THREE.Vector3();
  private readonly workQuat = new THREE.Quaternion();
  private readonly lookMatrix = new THREE.Matrix4();

  isEngaged(): boolean {
    return this.activeTarget === 1 || this.progress > 0.001;
  }

  getMode(): CameraFocusMode {
    return this.mode;
  }

  /** Capture current camera pose if not already focused, then lerp smoothly to the target focus point. */
  focusOn(
    camera: THREE.PerspectiveCamera,
    targetPos: THREE.Vector3,
    lookAt: THREE.Vector3,
    targetFov: number,
    mode: Exclude<CameraFocusMode, 'none'>,
  ): void {
    if (!this.isEngaged()) {
      this.savedPos.copy(camera.position);
      this.savedQuat.copy(camera.quaternion);
      this.savedFov = camera.fov;
    }
    this.mode = mode;
    this.focusPos.copy(targetPos);
    this.lookMatrix.lookAt(targetPos, lookAt, new THREE.Vector3(0, 1, 0));
    this.focusQuat.setFromRotationMatrix(this.lookMatrix);
    this.focusFov = targetFov;
    this.activeTarget = 1;
  }

  /** Smoothly ease back to saved standing camera pose & FOV before yielding control to PlayerController. */
  release(): void {
    this.activeTarget = 0;
  }

  /** Snap immediately back to unfocused state (used on room change or death/grab override). */
  cancelImmediate(camera?: THREE.PerspectiveCamera): void {
    if (camera && this.isEngaged()) {
      camera.position.copy(this.savedPos);
      camera.quaternion.copy(this.savedQuat);
      camera.fov = this.savedFov;
      camera.updateProjectionMatrix();
    }
    this.activeTarget = 0;
    this.progress = 0;
    this.mode = 'none';
  }

  /** Advance interpolation and apply to `camera`. Returns true while CameraFocusController owns the camera. */
  update(camera: THREE.PerspectiveCamera, dt: number): boolean {
    if (!this.isEngaged()) {
      this.mode = 'none';
      return false;
    }

    this.time += dt;
    this.progress = stepFocusProgress(this.progress, this.activeTarget, dt, 0.42);
    const e = easeOutCubic(this.progress);

    this.workPos.lerpVectors(this.savedPos, this.focusPos, e);
    if (this.mode === 'interrogation' && e > 0.2) {
      // Subtle anxious handheld breathing sway during face-to-face questioning
      this.workPos.y += Math.sin(this.time * 1.9) * 0.004 * e;
      this.workPos.x += Math.cos(this.time * 1.1) * 0.003 * e;
    }
    camera.position.copy(this.workPos);

    this.workQuat.slerpQuaternions(this.savedQuat, this.focusQuat, e);
    camera.quaternion.copy(this.workQuat);

    const nextFov = this.savedFov + (this.focusFov - this.savedFov) * e;
    if (Math.abs(camera.fov - nextFov) > 0.01) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    if (this.activeTarget === 0 && this.progress <= 0.001) {
      camera.position.copy(this.savedPos);
      camera.quaternion.copy(this.savedQuat);
      camera.fov = this.savedFov;
      camera.updateProjectionMatrix();
      this.progress = 0;
      this.mode = 'none';
      return false;
    }
    return true;
  }
}

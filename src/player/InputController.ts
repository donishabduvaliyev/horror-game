/** Decoupled desktop-first PointerLock + keyboard input provider (cleanly extensible for mobile later). */

export interface InputSnapshot {
  readonly forward: number; // -1..1
  readonly strafe: number;  // -1..1
  readonly slowWalk: boolean;
  readonly sprint: boolean;
  readonly crouching: boolean;
}

export interface InputCallbacks {
  onInteract: () => void;
  onToggleFlashlight: () => void;
  onToggleViewfinder: () => void;
  onShutter: () => void;
  onToggleGallery: () => void;
  onTogglePhone: () => void;
  onAnswerRollCall?: () => void;
  onEscape?: () => void;
  onPointerLockLost?: () => void;
  onQuickKey?: (num: 1 | 2 | 3) => void;
  onPhotoSnap?: () => void;
  onApprove?: () => void;
  onShutterToggle?: () => void;
  onFlareToggle?: () => void;
  onDeskLampToggle?: () => void;
  onPrimaryFire?: () => boolean;
  onSpaceAction?: () => void;
}

export class InputController {
  private readonly keys = new Set<string>();
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: InputCallbacks;
  private yaw = 0;
  private pitch = 0;
  private sensitivityMultiplier = 1.0;
  private pointerLocked = false;
  private frozen = false;
  private crouchToggled = false;
  private dragging = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private yawPitchClamp: { baseYaw: number; maxYawOffset: number; maxPitch: number } | null = null;
  private allowPrimaryUnlockedLook = true;

  constructor(canvas: HTMLCanvasElement, callbacks: InputCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.bindEvents();
  }

  setSensitivity(multiplier: number): void {
    if (!Number.isFinite(multiplier)) return;
    this.sensitivityMultiplier = Math.max(0.4, Math.min(2.0, multiplier));
  }

  setLookAngles(yaw: number, pitch = 0): void {
    this.yaw = yaw;
    this.pitch = pitch;
  }

  setFrozen(frozen: boolean): void {
    this.frozen = frozen;
    if (frozen) {
      this.keys.clear();
      this.dragging = false;
    }
  }

  setCrouchToggled(val: boolean): void {
    this.crouchToggled = val;
  }

  isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  requestLock(): void {
    try {
      const maybePromise = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {});
      }
    } catch {
      // Headless or browser-blocked pointer lock handled gracefully
    }
  }

  exitLock(): void {
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock();
    }
  }

  getLookAngles(): { yaw: number; pitch: number } {
    return { yaw: this.yaw, pitch: this.pitch };
  }

  setYawPitchClamp(
    clamp: { baseYaw: number; maxYawOffset: number; maxPitch: number } | null,
  ): void {
    this.yawPitchClamp = clamp;
    if (clamp) {
      this.applyLookClamp();
    }
  }

  setAllowPrimaryUnlockedLook(allow: boolean): void {
    this.allowPrimaryUnlockedLook = allow;
  }

  isInteractHeld(): boolean {
    return !this.frozen && this.keys.has('KeyE');
  }

  private applyLookClamp(): void {
    if (!this.yawPitchClamp) return;
    const { baseYaw, maxYawOffset, maxPitch } = this.yawPitchClamp;
    let delta = this.yaw - baseYaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    delta = Math.max(-maxYawOffset, Math.min(maxYawOffset, delta));
    this.yaw = baseYaw + delta;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  }

  getMovementSnapshot(): InputSnapshot {
    if (this.frozen) {
      return { forward: 0, strafe: 0, slowWalk: false, sprint: false, crouching: false };
    }
    const w = this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0;
    const s = this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0;
    const d = this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0;
    const a = this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0;
    const holdCrouch = this.keys.has('ControlLeft') || this.keys.has('ControlRight');
    return {
      forward: w - s,
      strafe: d - a,
      slowWalk: this.keys.has('AltLeft') || this.keys.has('AltRight'),
      sprint: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
      crouching: this.crouchToggled || holdCrouch,
    };
  }

  private bindEvents(): void {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Escape') {
        e.preventDefault();
        this.callbacks.onEscape?.();
        return;
      }
      if (this.frozen) {
        if (e.code === 'Tab') {
          e.preventDefault();
          this.callbacks.onToggleGallery();
        }
        return;
      }
      if (e.code === 'KeyE') this.callbacks.onInteract();
      if (e.code === 'KeyF' || (e.code === 'Digit3' && !this.callbacks.onQuickKey)) {
        this.callbacks.onToggleFlashlight();
      }
      if (e.code === 'Digit1' && this.callbacks.onQuickKey) this.callbacks.onQuickKey(1);
      if (e.code === 'Digit2' && this.callbacks.onQuickKey) this.callbacks.onQuickKey(2);
      if (e.code === 'Digit3' && this.callbacks.onQuickKey) this.callbacks.onQuickKey(3);
      if (e.code === 'KeyC' || (e.code === 'Digit2' && !this.callbacks.onQuickKey)) {
        this.callbacks.onToggleViewfinder();
      }
      if (e.code === 'KeyQ') this.callbacks.onPhotoSnap?.();
      if (e.code === 'KeyV') this.callbacks.onApprove?.();
      if (e.code === 'KeyR') this.callbacks.onShutterToggle?.();
      if (e.code === 'KeyG') this.callbacks.onFlareToggle?.();
      if (e.code === 'KeyL') this.callbacks.onDeskLampToggle?.();
      if (e.code === 'Space') {
        if (this.callbacks.onSpaceAction) {
          e.preventDefault();
          this.callbacks.onSpaceAction();
        }
      }
      if (e.code === 'KeyX') this.crouchToggled = !this.crouchToggled;
      if (e.code === 'KeyP') this.callbacks.onTogglePhone();
      if (e.code === 'KeyY') this.callbacks.onAnswerRollCall?.();
      if (e.code === 'Tab') {
        e.preventDefault();
        this.callbacks.onToggleGallery();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    document.addEventListener('pointerlockchange', () => {
      const wasLocked = this.pointerLocked;
      this.pointerLocked = document.pointerLockElement === this.canvas;
      if (wasLocked && !this.pointerLocked) {
        this.callbacks.onPointerLockLost?.();
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.frozen) return;
      if (this.pointerLocked) {
        const sensitivity = 0.0021 * this.sensitivityMultiplier;
        this.yaw -= e.movementX * sensitivity;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - e.movementY * sensitivity));
        this.applyLookClamp();
        return;
      }
      if (this.dragging) {
        const dx = e.clientX - this.lastDragX;
        const dy = e.clientY - this.lastDragY;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
        const sens = 0.0042 * this.sensitivityMultiplier;
        this.yaw -= dx * sens;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * sens));
        this.applyLookClamp();
      }
    });

    window.addEventListener('mouseup', () => {
      this.dragging = false;
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.dragging = false;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.frozen) return;
      if (e.button === 0 && this.callbacks.onPrimaryFire?.()) {
        return;
      }
      if (!this.pointerLocked) {
        if (e.button === 2 || (e.button === 0 && this.allowPrimaryUnlockedLook)) {
          this.dragging = true;
          this.lastDragX = e.clientX;
          this.lastDragY = e.clientY;
        }
        if (this.allowPrimaryUnlockedLook && e.button === 0) {
          this.requestLock();
        }
        return;
      }
      if (e.button === 2) {
        this.callbacks.onToggleViewfinder();
      } else if (e.button === 0) {
        this.callbacks.onShutter();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}

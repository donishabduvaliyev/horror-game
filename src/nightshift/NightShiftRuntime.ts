/**
 * NightShiftRuntime — Three.js orchestrator connecting NightShiftDirector, VisitorBehaviorController,
 * GlassReflectionController, HalcyonFlareViewmodel, MicDetector, NightShiftHud, SubstituteEntity,
 * SubstituteChaseAI (0.25m navgrid), and all interactive night_shift_hub handles.
 */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { EventBus } from '../core/EventBus.ts';
import type { I18nManager } from '../i18n/I18nManager.ts';
import type { NightShiftVisitorLocale } from '../i18n/nightShiftEn.ts';
import type { InputController } from '../player/InputController.ts';
import type { PlayerController } from '../player/PlayerController.ts';
import { SubstituteChaseAI } from '../survival/SubstituteChaseAI.ts';
import { AtmosphereController } from '../world/AtmosphereController.ts';
import type { CollisionSystem } from '../world/CollisionSystem.ts';
import type { RoomBuildResult } from '../world/RoomFactory.ts';
import type { SubstituteEntity } from '../world/SubstituteEntity.ts';
import { GlassReflectionController } from './GlassReflectionController.ts';
import { HalcyonFlareViewmodel } from './HalcyonFlareViewmodel.ts';
import { MicDetector } from './MicDetector.ts';
import { getStoryNightConfig } from './NightShiftConfig.ts';
import { NightShiftDirector } from './NightShiftDirector.ts';
import { NightShiftHud } from './NightShiftHud.ts';
import { VisitorBehaviorController } from './VisitorBehaviorController.ts';
import { VisitorMemoryStore } from './VisitorMemoryStore.ts';
import type {
  LightingMood,
  NightShiftAudioCue,
  NightShiftEvent,
  NightShiftHubHandles,
  NightShiftSnapshot,
  ShiftPhase,
} from './types.ts';

type HuntSubState =
  | 'approach_entry'
  | 'bang_plank'
  | 'breach_enter'
  | 'patrol'
  | 'investigate_noise'
  | 'pursue'
  | 'search_area'
  | 'check_locker'
  | 'stunned_snare'
  | 'stunned_flare'
  | 'capture_jumpscare'
  | 'dawn_recede';

const PATROL_LOOP: ReadonlyArray<readonly [number, number]> = [
  [0, -5.6],
  [4.4, -5.6],
  [4.4, 0.2],
  [0, 0.2],
  [-4.4, 0.2],
  [-4.4, -5.6],
];

const LOCKER_ANCHORS = {
  locker_1: {
    inPos: new THREE.Vector3(-6.7, 1.58, -3.7),
    inYaw: -Math.PI / 2,
    exitPos: new THREE.Vector3(-6.1, 1.65, -3.7),
    sniff: { x: -5.9, z: -3.7 },
  },
  locker_2: {
    inPos: new THREE.Vector3(6.7, 1.58, -3.7),
    inYaw: Math.PI / 2,
    exitPos: new THREE.Vector3(6.1, 1.65, -3.7),
    sniff: { x: 5.9, z: -3.7 },
  },
} as const;

export interface NightShiftRuntimeDeps {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  readonly hudRoot: HTMLElement;
  readonly bus: EventBus;
  readonly loader: AssetLoader;
  readonly i18n: I18nManager;
  readonly input: InputController;
  readonly player: PlayerController;
  readonly collision: CollisionSystem;
  readonly atmosphere: AtmosphereController;
  readonly substitute: SubstituteEntity;
  readonly onReturnToMenu: () => void;
}

export class NightShiftRuntime {
  private readonly deps: NightShiftRuntimeDeps;
  private readonly memoryStore = new VisitorMemoryStore();
  private readonly director: NightShiftDirector;
  private readonly visitors: VisitorBehaviorController;
  private readonly reflection = new GlassReflectionController();
  private readonly flareGun: HalcyonFlareViewmodel;
  private readonly mic: MicDetector;
  private readonly hud: NightShiftHud;
  private readonly chaseAI = new SubstituteChaseAI();

  private room: RoomBuildResult | null = null;
  private hub: NightShiftHubHandles | null = null;
  private active = false;
  private paused = false;
  private elapsedSec = 0;

  private lastPhase: ShiftPhase = 'menu';
  private lastPhotoAt = 0;
  private lastSnapCooldown = 0;
  private pendingDelayedAnswer: { timer: number; text: string } | null = null;

  // Hold-E tracking
  private holdTargetId: string | null = null;
  private holdElapsed = 0;
  private holdDuration = 0;

  // Ambient non-hunt Substitute glimpse
  private glimpse: {
    mode: 'vestibule_cross' | 'breaker_glimpse' | 'corridor_prowl';
    age: number;
    duration: number;
    from: THREE.Vector3;
    to: THREE.Vector3;
  } | null = null;

  // 5:50 AM zero-lockdown glass slam finale
  private finaleTimer = 0;
  private finaleSlamDone = false;

  // 12-state Substitute Hunt FSM
  private huntSubState: HuntSubState = 'patrol';
  private huntEntryTarget: 'entry_a' | 'entry_b' = 'entry_b';
  private huntBangTimer = 0;
  private huntStunTimer = 0;
  private huntSearchTimer = 0;
  private huntPatrolIdx = 0;
  private huntLastNoise: { x: number; z: number } | null = null;
  private huntTargetLocker: 'locker_1' | 'locker_2' | null = null;
  private sawPlayerEnterLocker: 'locker_1' | 'locker_2' | null = null;
  private lastColliderKey = '';
  private jumpscareElapsed = 0;
  private jumpscareStartYaw = 0;
  private jumpscareStartPitch = 0;
  private jumpscareRaspDone = false;
  private jumpscareBlackoutDone = false;
  private activeFlareLightFlash = false;
  private crtToggleHintShown = false;

  constructor(deps: NightShiftRuntimeDeps) {
    this.deps = deps;
    const saved = this.memoryStore.load();
    this.director = new NightShiftDirector(saved, getStoryNightConfig(1));
    this.visitors = new VisitorBehaviorController(deps.scene, deps.loader);
    this.flareGun = new HalcyonFlareViewmodel(deps.camera);
    this.mic = new MicDetector(saved.micThreshold);
    this.hud = new NightShiftHud(deps.hudRoot, deps.i18n, {
      onApprove: () => this.handleApprove(),
      onPhotograph: () => this.handlePhotograph(),
      onQuarantine: () => this.handleQuarantine(),
      onToggleFlare: () => this.handleToggleFlare(),
      onToggleLamp: () => this.handleToggleLamp(),
      onAskQuestion: (num) => this.handleAskQuestion(num),
      onToggleMic: () => void this.handleToggleMic(),
      onMicThresholdChange: (v) => {
        const clamped = this.mic.setThreshold(v);
        this.memoryStore.updateMicThreshold(clamped);
      },
      onRetryNight: () => this.retryNight(),
      onMainMenu: () => this.deps.onReturnToMenu(),
    });

    // Expose tiny read-only debug getter for automated Chromium QA (zero cheat methods)
    (window as unknown as { __nightShiftDebug?: () => unknown }).__nightShiftDebug = () => {
      const snap = this.director.getSnapshot();
      const v = this.director.getCurrentVisitor();
      return {
        active: this.active,
        phase: snap.phase,
        night: snap.night,
        clock: snap.clockLabel,
        visitorId: v?.id ?? null,
        visitorCount: snap.visitorTotal,
        visitorIndex: snap.visitorIndex,
        deskLampOn: snap.deskLampOn,
        flareAmmo: snap.flareAmmo,
        flareDrawn: snap.flareDrawn,
        incidentLevel: snap.incidentLevel,
        inLockerId: snap.inLockerId,
        huntSubState: this.huntSubState,
        playerPos: [
          Number(this.deps.player.position.x.toFixed(2)),
          Number(this.deps.player.position.y.toFixed(2)),
          Number(this.deps.player.position.z.toFixed(2)),
        ],
        reflectionOpacity: Number(this.reflection.getOpacity().toFixed(2)),
      };
    };
  }

  attachRoom(room: RoomBuildResult): void {
    this.room = room;
    this.hub = room.nightShiftHub ?? null;
    if (this.hub) {
      this.reflection.attachOverlay(this.hub.reflectionOverlay);
      this.syncHubColliders(false, false, false);
    }
  }

  isActive(): boolean {
    return this.active;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.resetHold();
    }
  }

  shouldSuppressPointerLockPause(): boolean {
    if (!this.active) return false;
    const ph = this.director.getSnapshot().phase;
    return (
      ph === 'desk_check' ||
      ph === 'shift_complete' ||
      ph === 'game_over' ||
      ph === 'night5_choice' ||
      ph === 'ending_epilogue' ||
      ph === 'caught_jumpscare' ||
      ph === 'menu'
    );
  }

  onLanguageChanged(): void {
    if (!this.active) return;
    this.hud.render(
      this.director.getSnapshot(),
      this.director.getCurrentVisitor(),
      this.mic.sample(0),
      true,
    );
  }

  startNight(
    night: number,
    opts?: { visitorIndex?: number; skipBrief?: boolean; lockdown?: 'prep' | 'hunt' | null },
  ): void {
    this.active = true;
    this.paused = false;
    this.elapsedSec = 0;
    this.clearPendingTimers();
    this.visitors.clear();
    this.deps.substitute.setSighting(false);
    this.deps.substitute.setChaseKinematics(null);
    this.deps.player.setNightShiftFlashlight(true);
    this.deps.player.setFlashlightEnabled(false);
    this.deps.player.resetStamina();
    this.deps.player.setLockerLock(false);
    this.deps.input.setAllowPrimaryUnlockedLook(true);

    if (this.room) {
      this.deps.player.setSpawn(this.room.spawn, this.room.spawnYaw);
    }
    this.syncHubColliders(false, false, false);
    this.resetHubVisuals();

    const saved = this.memoryStore.load();
    const cfg = getStoryNightConfig(night);
    this.director.startNight(cfg, saved);

    if (opts?.lockdown) {
      this.director.startLockdownNow(opts.lockdown);
      this.director.drainEvents(); // discard skipped briefing phone line
    } else if (typeof opts?.visitorIndex === 'number' && !Number.isNaN(opts.visitorIndex)) {
      this.director.skipToVisitor(opts.visitorIndex);
      this.director.drainEvents(); // keep visitor spawn only via manual spawn below
      const curV = this.director.getCurrentVisitor();
      if (curV) {
        void this.visitors.spawnVisitor(curV, true, () => {
          const vl = this.getVisitorLocale(curV.i18nKey);
          this.hud.showSubtitle(vl.greeting, 5.2);
          if (curV.hasBell) this.emitAudio('bell_ding');
        });
      }
    } else if (opts?.skipBrief) {
      this.director.skipBriefing();
    }

    this.hud.clearOverlayState();
    this.hud.setVisible(true);
    this.lastPhase = 'menu';
    this.flareGun.setDrawn(false);
    this.flareGun.setAmmoGlow(cfg.flareAmmo);
    this.deps.input.setFrozen(false);
    this.processDirectorEvents(true);
    this.hud.render(
      this.director.getSnapshot(),
      this.director.getCurrentVisitor(),
      this.mic.sample(0),
    );
  }

  retryNight(): void {
    this.clearPendingTimers();
    this.visitors.clear();
    this.deps.substitute.setSighting(false);
    this.deps.substitute.setChaseKinematics(null);
    this.deps.player.resetStamina();
    this.deps.player.setLockerLock(false);
    this.deps.player.setFlashlightEnabled(false);
    if (this.room) {
      this.deps.player.setSpawn(this.room.spawn, this.room.spawnYaw);
    }
    this.syncHubColliders(false, false, false);
    this.resetHubVisuals();
    this.hud.clearOverlayState();
    this.director.retryNight();
    this.lastPhase = 'menu';
    this.flareGun.setDrawn(false);
    this.flareGun.setAmmoGlow(this.director.getSnapshot().flareAmmo);
    this.deps.input.setFrozen(false);
    this.deps.input.requestLock();
    this.processDirectorEvents(false);
  }

  stopToMenu(): void {
    this.active = false;
    this.paused = false;
    this.clearPendingTimers();
    this.visitors.clear();
    this.flareGun.setDrawn(false);
    this.hud.setVisible(false);
    this.hud.clearOverlayState();
    this.deps.player.setLockerLock(false);
    this.deps.player.setNightShiftFlashlight(false);
    this.deps.input.setAllowPrimaryUnlockedLook(true);
    this.deps.substitute.setSighting(false);
    this.deps.substitute.setChaseKinematics(null);
    this.mic.disable();
    this.director.returnToMenu();
  }

  // ---- Input handlers invoked from main.ts ----

  handleInteractTap(): void {
    if (!this.active || this.paused) return;
    const snap = this.director.getSnapshot();

    // Quick exits
    if (snap.phase === 'briefing') {
      this.director.answerPhone();
      this.processDirectorEvents(false);
      return;
    }
    if (snap.inLockerId) {
      this.exitLocker();
      return;
    }
    if (!this.room) return;
    const focused = this.deps.player.findFocusedInteractable(this.room.interactables);
    if (!focused) return;

    if (focused.kind === 'desk_phone') {
      if (this.director.answerPhone()) {
        this.processDirectorEvents(false);
      }
      return;
    }
    if (focused.kind === 'light_switch') {
      if (focused.id === 'booth_lamp') this.handleToggleLamp();
      else this.director.toggleCorridorLights();
      this.processDirectorEvents(false);
      return;
    }
    if (focused.kind === 'desk_crt') {
      this.hud.toggleCrt();
      this.emitAudio('crt_toggle');
      return;
    }
    if (focused.kind === 'shutter_button') {
      this.handleQuarantine();
      return;
    }
    if (focused.kind === 'locker' && (focused.id === 'locker_1' || focused.id === 'locker_2')) {
      this.enterLocker(focused.id);
      return;
    }
    if (focused.kind === 'flare_crate') {
      this.director.pickupCartridge();
      this.flareGun.setAmmoGlow(this.director.getSnapshot().flareAmmo);
      this.processDirectorEvents(false);
      return;
    }
    if (focused.kind === 'plank_stack') {
      this.director.pickupPlank();
      this.processDirectorEvents(false);
      return;
    }
    if (focused.kind === 'snare_crate') {
      this.director.pickupSnare();
      this.processDirectorEvents(false);
      return;
    }
  }

  handleQuickQuestion(num: 1 | 2 | 3): void {
    this.handleAskQuestion(num);
  }

  handleToggleCrt(): void {
    if (!this.active || this.paused) return;
    this.hud.toggleCrt();
    this.emitAudio('crt_toggle');
  }

  handleToggleLamp(): void {
    if (!this.active || this.paused) return;
    const on = this.director.toggleDeskLamp();
    this.processDirectorEvents(false);
    if (this.director.getSnapshot().phase === 'desk_check' && !this.crtToggleHintShown) {
      this.crtToggleHintShown = true;
      this.hud.showToast(this.deps.i18n.t().nightShift.toasts.lampRevealed);
    }
    void on;
  }

  handleApprove(): void {
    if (!this.active || this.paused) return;
    if (this.director.submitVerdict('approve')) {
      this.processDirectorEvents(false);
    }
  }

  handleQuarantine(): void {
    if (!this.active || this.paused) return;
    if (this.director.submitVerdict('quarantine')) {
      this.processDirectorEvents(false);
    }
  }

  handleToggleFlare(): void {
    if (!this.active || this.paused) return;
    const drawn = this.director.toggleFlareDrawn();
    this.flareGun.setDrawn(drawn);
    this.flareGun.setAmmoGlow(this.director.getSnapshot().flareAmmo);
    this.processDirectorEvents(false);
  }

  handlePrimaryFire(): boolean {
    if (!this.active || this.paused) return false;
    const snap = this.director.getSnapshot();
    if (!snap.flareDrawn) return false;

    if (snap.phase === 'desk_check') {
      const ok = this.director.submitVerdict('flare');
      if (ok) {
        this.flareGun.triggerFire();
        this.flareGun.setAmmoGlow(this.director.getSnapshot().flareAmmo);
        this.hud.triggerFlash('flare');
        this.deps.atmosphere.triggerShock(0.75);
      }
      this.processDirectorEvents(false);
      return true;
    }

    if (snap.phase === 'lockdown_prep' || snap.phase === 'lockdown_hunt') {
      if (!this.director.consumeFlareCartridge()) {
        this.processDirectorEvents(false);
        return true;
      }
      this.flareGun.triggerFire();
      this.flareGun.setAmmoGlow(this.director.getSnapshot().flareAmmo);
      this.hud.triggerFlash('flare');
      this.deps.atmosphere.triggerShock(0.65);

      if (snap.phase === 'lockdown_hunt') {
        this.reportHuntNoise(this.deps.player.position.x, this.deps.player.position.z, 16.0, null);
        // Check 6.5m, ±42° forward cone UV stun!
        const subPos = this.deps.substitute.group.position;
        const dx = subPos.x - this.deps.player.position.x;
        const dz = subPos.z - this.deps.player.position.z;
        const dist = Math.hypot(dx, dz);
        const fwd = this.deps.player.getForwardXZ();
        const dot = dist > 0.01 ? (dx / dist) * fwd.x + (dz / dist) * fwd.y : 1;
        if (dist <= 6.5 && dot >= Math.cos((42 * Math.PI) / 180)) {
          this.huntSubState = 'stunned_flare';
          this.huntStunTimer = 5.0;
          this.hud.showToast(this.deps.i18n.t().nightShift.lockdown.flareStunned);
        }
      }
      this.processDirectorEvents(false);
      return true;
    }
    return false;
  }

  handlePhotograph(): void {
    if (!this.active || this.paused) return;
    const now = performance.now();
    if (now < this.lastSnapCooldown) return;
    this.lastSnapCooldown = now + 1500;
    this.lastPhotoAt = now;
    void this.lastPhotoAt;

    const snap = this.director.getSnapshot();
    const visitor = this.director.getCurrentVisitor();
    this.emitAudio('dslr_snap');
    this.hud.triggerFlash('dslr');

    if (snap.phase === 'lockdown_hunt') {
      this.reportHuntNoise(this.deps.player.position.x, this.deps.player.position.z, 6.0, null);
    }

    // Real single-tick dual-render snapshot w/ crisp camera strobe flash (doc 02 Section 7)
    const anomalyKind = snap.phase === 'desk_check' && visitor ? visitor.dslrAnomaly : 'none';
    const dslrFlashLight = new THREE.PointLight(0xf6f8ff, 14.0, 10.5, 1.2);
    dslrFlashLight.position.copy(this.deps.camera.position);
    this.deps.scene.add(dslrFlashLight);
    this.visitors.prepareDslrAnomaly(anomalyKind);
    this.deps.renderer.render(this.deps.scene, this.deps.camera);
    let dataUrl = '';
    try {
      dataUrl = this.deps.canvas.toDataURL('image/jpeg', 0.88);
    } catch {
      dataUrl = '';
    }
    this.visitors.restoreAfterDslr();
    this.deps.scene.remove(dslrFlashLight);
    dslrFlashLight.dispose();
    if (dataUrl) {
      this.hud.showPolaroid(dataUrl);
      this.hud.showToast(this.deps.i18n.t().nightShift.toasts.photoCaptured);
    }
  }

  handleSpaceAction(): void {
    if (!this.active || this.paused) return;
    if (this.director.skipPrepFromLocker()) {
      this.processDirectorEvents(false);
    }
  }

  private handleAskQuestion(num: 1 | 2 | 3): void {
    if (!this.active || this.paused) return;
    const snap = this.director.getSnapshot();
    const visitor = this.director.getCurrentVisitor();
    if (snap.phase !== 'desk_check' || !visitor) return;
    const vl = this.getVisitorLocale(visitor.i18nKey);
    const spec = visitor.questions[num - 1];
    const reply = num === 1 ? vl.q1Reply : num === 2 ? vl.q2Reply : vl.q3Reply;

    if (this.pendingDelayedAnswer) {
      window.clearTimeout(this.pendingDelayedAnswer.timer);
      this.pendingDelayedAnswer = null;
    }

    if (spec?.delayed) {
      this.hud.showSubtitle('...', 2.2);
      const timer = window.setTimeout(() => {
        this.pendingDelayedAnswer = null;
        this.hud.showSubtitle(reply, 5.2);
      }, 2200);
      this.pendingDelayedAnswer = { timer, text: reply };
    } else {
      this.hud.showSubtitle(reply, 5.2);
    }
  }

  private async handleToggleMic(): Promise<void> {
    if (this.mic.getStatus() === 'active') {
      this.mic.disable();
      return;
    }
    const status = await this.mic.enable();
    const t = this.deps.i18n.t().nightShift.toasts;
    if (status === 'denied') this.hud.showToast(t.micDenied);
    else if (status === 'unsupported') this.hud.showToast(t.micUnsupported);
  }

  // ---- Per-frame update ----

  update(dt: number, nowMs: number): void {
    if (!this.active || this.paused) return;
    this.elapsedSec += dt;

    // 1. Update FSM & drain events
    this.director.update(dt);
    this.processDirectorEvents(false);
    const snap = this.director.getSnapshot();

    // 2. Sync cursor unlock cleanly on desk_check / overlays (doc 01 Section 2 bug guard)
    if (snap.phase !== this.lastPhase) {
      this.onPhaseTransition(this.lastPhase, snap.phase);
      this.lastPhase = snap.phase;
    }

    // 3. Mic sampling during lockdown
    const micSnap = this.mic.sample(dt);
    if (micSnap.isSpiking && (snap.phase === 'lockdown_prep' || snap.phase === 'lockdown_hunt')) {
      this.reportHuntNoise(
        this.deps.player.position.x,
        this.deps.player.position.z,
        14.0,
        snap.inLockerId,
      );
    }

    // 4. Hold-E progress interactions
    this.updateHoldInteract(dt, snap);

    // 5. Visitors, reflection, flare viewmodel & ambient hub animations
    this.visitors.update(dt, snap.deskLampOn);
    this.flareGun.update(dt, this.elapsedSec);
    this.reflection.update(
      this.deps.renderer,
      this.deps.scene,
      this.deps.camera,
      snap.deskLampOn,
      dt,
    );
    this.updateHubProps(dt, snap);
    this.updateGlimpse(dt);

    // 6. Lighting mood
    if (this.hub) {
      const mood: LightingMood =
        snap.phase === 'caught_jumpscare'
          ? 'jumpscare_rim'
          : snap.phase === 'lockdown_prep'
            ? 'lockdown_prep_red'
            : snap.phase === 'lockdown_hunt'
              ? 'lockdown_hunt'
              : snap.breakerDown
                ? 'breaker_out'
                : !snap.corridorLightsOn
                  ? 'corridor_switch_off'
                  : snap.deskLampOn
                    ? 'normal_lamp_on'
                    : 'normal_lamp_off';
      this.hub.applyLightingMood(mood, this.elapsedSec);
    }

    // 7. Flashlight FOV & stamina HUD
    const targetFov = AtmosphereController.computeTargetFov(
      snap.phase === 'lockdown_hunt' ? 85 : snap.incidentLevel * 28,
      snap.phase === 'caught_jumpscare',
      false,
      this.deps.player.isSprinting(),
    );
    this.deps.camera.fov += (targetFov - this.deps.camera.fov) * Math.min(1, dt * 8.0);
    this.deps.camera.updateProjectionMatrix();
    this.hud.setStamina(this.deps.player.getStamina01(), this.deps.player.isExhausted());

    // 8. Lockdown Hunt / Finale / Jumpscare choreography
    if (snap.phase === 'lockdown_hunt') {
      this.updateSubstituteHunt(dt, snap);
    } else if (snap.phase === 'shift_scare_finale') {
      this.updateShiftScareFinale(dt);
    } else if (snap.phase === 'caught_jumpscare') {
      this.updateJumpscareChoreography(dt);
    }

    // 9. Update focused interact prompt (hide glass_smudge outside handprints chore!)
    if (snap.phase !== 'desk_check' && !snap.inLockerId && this.room) {
      const focused = this.deps.player.findFocusedInteractable(this.room.interactables);
      const suppressPrompt =
        !focused ||
        (focused.id === 'glass_smudge' && snap.activeChore !== 'handprints') ||
        (focused.id === 'snare_spot_center' && (snap.snareArmed || snap.snaresCarried === 0)) ||
        (focused.id === 'flare_crate' && !snap.crateHasCartridge) ||
        (focused.id === 'plank_stack' && (snap.planksInStack === 0 || snap.planksCarried >= 2));
      this.hud.setPrompt(suppressPrompt ? null : focused.prompt);
    } else {
      this.hud.setPrompt(null);
    }

    // 10. Render HUD & Substitute animation mixer
    this.deps.substitute.update(dt, {
      playerLooking: snap.phase === 'caught_jumpscare',
      highTension: snap.phase === 'lockdown_hunt',
    });
    this.hud.render(snap, this.director.getCurrentVisitor(), micSnap);
    void nowMs;
    void this.activeFlareLightFlash;
  }

  private onPhaseTransition(prev: ShiftPhase, next: ShiftPhase): void {
    if (next === 'desk_check') {
      this.deps.input.setAllowPrimaryUnlockedLook(false);
      this.deps.input.exitLock();
    } else if (prev === 'desk_check') {
      this.deps.input.setAllowPrimaryUnlockedLook(true);
    }

    if (next === 'lockdown_prep') {
      this.syncHubColliders(false, false, true); // Unlock booth side door for Entry A boarding!
      this.hud.showToast(this.deps.i18n.t().nightShift.toasts.sideDoorUnlocked);
    } else if (next === 'lockdown_hunt') {
      this.enterHuntState();
    } else if (next === 'shift_complete' || next === 'game_over') {
      this.deps.input.setFrozen(true);
      this.deps.input.exitLock();
      this.deps.substitute.setChaseKinematics(null);
      if (next === 'shift_complete') {
        this.memoryStore.save(this.director.getSaveState());
      }
      if (next === 'game_over') {
        this.hud.setJumpscareBlackout(false);
      }
    } else if (next === 'caught_jumpscare') {
      this.deps.input.setFrozen(true);
      this.startJumpscareChoreography();
    } else if (next === 'shift_scare_finale') {
      this.finaleTimer = 0;
      this.finaleSlamDone = false;
    }
  }

  private processDirectorEvents(startStopped: boolean): void {
    const events: NightShiftEvent[] = this.director.drainEvents();
    const ns = this.deps.i18n.t().nightShift;

    for (const ev of events) {
      if (ev.type === 'audio') {
        this.emitAudio(ev.cue, ev.pan);
      } else if (ev.type === 'phone_line') {
        this.hud.showSubtitle(ns.phoneCalls[ev.callId], 7.0);
      } else if (ev.type === 'visitor_spawn') {
        void this.visitors.spawnVisitor(ev.dossier, startStopped, () => {
          this.director.onVisitorArrived();
          const vl = this.getVisitorLocale(ev.dossier.i18nKey);
          this.hud.showSubtitle(vl.greeting, 5.2);
          this.processDirectorEvents(false);
        });
      } else if (ev.type === 'visitor_impatient') {
        const v = this.director.getCurrentVisitor();
        if (v) {
          this.hud.showSubtitle(this.getVisitorLocale(v.i18nKey).impatient, 4.5);
        }
      } else if (ev.type === 'visitor_verdict') {
        const vl = this.getVisitorLocale(ev.dossier.i18nKey);
        if (ev.action === 'approve') {
          this.hud.showSubtitle(vl.onApprove, 3.8);
          this.visitors.triggerExit();
        } else if (ev.action === 'quarantine') {
          this.hud.showSubtitle(vl.onQuarantine, 3.8);
          if (ev.outcome === 'quarantine_human') {
            this.hud.showToast(ns.toasts.wrongQuarantine);
          }
          window.setTimeout(() => {
            if (this.active) this.visitors.clear();
          }, 900);
        } else if (ev.action === 'flare') {
          this.hud.showSubtitle(vl.onFlare, 2.5);
          this.visitors.triggerFlareDissolve();
        } else {
          this.hud.showSubtitle(vl.onIgnore, 3.0);
          this.visitors.triggerExit();
        }
      } else if (ev.type === 'substitute_glimpse') {
        this.startGlimpse(ev.mode);
      } else if (ev.type === 'toast') {
        const msg = ns.toasts[ev.key as keyof typeof ns.toasts];
        if (msg) this.hud.showToast(msg);
      } else if (ev.type === 'chore_started') {
        if (ev.chore === 'handprints' && this.hub) {
          (this.hub.handprintsDecal.material as THREE.MeshBasicMaterial).opacity = 0.85;
        } else if (ev.chore === 'breaker' && this.hub) {
          const mat = this.hub.breakerLed.material as THREE.MeshStandardMaterial;
          mat.color.setHex(0xd92e2e);
          mat.emissive.setHex(0xa81b1b);
        }
      } else if (ev.type === 'chore_completed') {
        if (ev.chore === 'handprints' && this.hub) {
          (this.hub.handprintsDecal.material as THREE.MeshBasicMaterial).opacity = 0;
        } else if (ev.chore === 'breaker' && this.hub) {
          const mat = this.hub.breakerLed.material as THREE.MeshStandardMaterial;
          mat.color.setHex(0x38d068);
          mat.emissive.setHex(0x26b850);
        }
      } else if (ev.type === 'entry_breached') {
        const snap = this.director.getSnapshot();
        this.syncHubColliders(
          snap.entries.entry_a.breached,
          snap.entries.entry_b.breached,
          snap.entries.entry_a.breached,
        );
      }
    }
  }

  private updateHoldInteract(dt: number, snap: NightShiftSnapshot): void {
    if (!this.room || snap.inLockerId || !this.deps.input.isInteractHeld()) {
      this.resetHold();
      return;
    }
    const focused = this.deps.player.findFocusedInteractable(this.room.interactables);
    if (!focused) {
      this.resetHold();
      return;
    }

    let duration = 0;
    let action: (() => void) | null = null;

    if (focused.id === 'entry_b' && snap.activeChore === 'rattling_door') {
      duration = 1.5;
      action = () => this.director.completeChore('rattling_door');
    } else if (focused.id === 'glass_smudge' && snap.activeChore === 'handprints') {
      duration = 1.8;
      action = () => this.director.completeChore('handprints');
    } else if (focused.id === 'west_breaker' && snap.activeChore === 'breaker') {
      duration = 2.0;
      action = () => this.director.completeChore('breaker');
    } else if (focused.id === 'entry_a' && snap.planksCarried > 0 && snap.entries.entry_a.planks < 2) {
      duration = 1.2;
      action = () => this.director.nailPlank('entry_a');
    } else if (focused.id === 'entry_b' && snap.planksCarried > 0 && snap.entries.entry_b.planks < 2) {
      duration = 1.2;
      action = () => this.director.nailPlank('entry_b');
    } else if (focused.id === 'snare_spot_center' && snap.snaresCarried > 0 && !snap.snareArmed) {
      duration = 0.9;
      action = () => this.director.armSnare();
    }

    if (!action || duration <= 0) {
      this.resetHold();
      return;
    }

    if (this.holdTargetId !== focused.id) {
      this.holdTargetId = focused.id;
      this.holdElapsed = 0;
      this.holdDuration = duration;
    }

    this.holdElapsed += dt;
    this.hud.setHoldProgress(this.holdElapsed / this.holdDuration);
    if (this.holdElapsed >= this.holdDuration) {
      action();
      this.resetHold();
      if (snap.phase === 'lockdown_hunt') {
        this.reportHuntNoise(this.deps.player.position.x, this.deps.player.position.z, 7.0, null);
      }
      this.processDirectorEvents(false);
    }
  }

  private resetHold(): void {
    this.holdTargetId = null;
    this.holdElapsed = 0;
    this.holdDuration = 0;
    this.hud.setHoldProgress(0);
  }

  private enterLocker(id: 'locker_1' | 'locker_2'): void {
    const snap = this.director.getSnapshot();
    const anchor = LOCKER_ANCHORS[id];
    // Did Substitute have line-of-sight when player entered?
    if (snap.phase === 'lockdown_hunt' && this.canSubstituteSeePlayer(snap)) {
      this.sawPlayerEnterLocker = id;
    }
    this.director.enterLocker(id);
    this.flareGun.setDrawn(false);
    this.deps.player.setLockerLock(true, anchor.inYaw, anchor.inPos);
    this.processDirectorEvents(false);
  }

  private exitLocker(): void {
    const id = this.director.getSnapshot().inLockerId;
    if (!id) return;
    this.director.exitLocker();
    this.deps.player.setLockerLock(false, LOCKER_ANCHORS[id].inYaw, LOCKER_ANCHORS[id].exitPos);
    this.processDirectorEvents(false);
  }

  private updateHubProps(dt: number, snap: NightShiftSnapshot): void {
    if (!this.hub) return;
    // Rolling steel shutter (open y=3.62 -> closed y=1.84)
    const targetShutterY = snap.shutterClosed ? 1.84 : 3.62;
    this.hub.shutterMesh.position.y +=
      (targetShutterY - this.hub.shutterMesh.position.y) * Math.min(1, dt * (snap.shutterClosed ? 10 : 4));

    // Staff side door open visual during lockdown_prep or Entry A breach
    const sideOpen = snap.phase === 'lockdown_prep' || snap.entries.entry_a.breached;
    const targetSideRot = sideOpen ? -Math.PI * 0.52 : 0;
    this.hub.sideDoorPivot.rotation.y += (targetSideRot - this.hub.sideDoorPivot.rotation.y) * Math.min(1, dt * 6);

    // Rattling Entry B visual shake
    if (snap.activeChore === 'rattling_door') {
      this.hub.entryBDoorPivot.position.z = -6.75 + Math.sin(this.elapsedSec * 28) * 0.025;
    } else {
      this.hub.entryBDoorPivot.position.z = -6.75;
    }

    // Plank visuals
    this.hub.entryAPlanks[0].visible = snap.entries.entry_a.planks >= 1;
    this.hub.entryAPlanks[1].visible = snap.entries.entry_a.planks >= 2;
    this.hub.entryBPlanks[0].visible = snap.entries.entry_b.planks >= 1;
    this.hub.entryBPlanks[1].visible = snap.entries.entry_b.planks >= 2;
    this.hub.plankStackMeshes.forEach((m, i) => {
      m.visible = i < snap.planksInStack;
    });

    // Snare & UV cartridge visuals
    this.hub.snareCrateMesh.visible = !snap.snareArmed && snap.snaresCarried === 0;
    this.hub.snareFloorMesh.visible = snap.snareArmed;
    this.hub.snareMarkerMesh.visible = !snap.snareArmed && snap.snaresCarried > 0;
    this.hub.flareCartridgeMesh.visible = snap.crateHasCartridge;
  }

  private startGlimpse(mode: 'vestibule_cross' | 'breaker_glimpse' | 'corridor_prowl'): void {
    const dir = this.director.getPlan().shadowDirection;
    if (mode === 'vestibule_cross') {
      this.glimpse = {
        mode,
        age: 0,
        duration: 1.3,
        from: new THREE.Vector3(-3.4 * dir, 0, 6.4),
        to: new THREE.Vector3(3.4 * dir, 0, 6.4),
      };
    } else if (mode === 'breaker_glimpse') {
      this.glimpse = {
        mode,
        age: 0,
        duration: 0.9,
        from: new THREE.Vector3(0, 0, -3.4),
        to: new THREE.Vector3(-2.2, 0, -5.5),
      };
    } else {
      this.glimpse = {
        mode,
        age: 0,
        duration: 1.4,
        from: new THREE.Vector3(0, 0, -0.2),
        to: new THREE.Vector3(0, 0, -3.8),
      };
    }
    this.deps.substitute.setSighting(
      true,
      [this.glimpse.from.x, 0, this.glimpse.from.z],
      Math.PI,
      'stalk',
    );
  }

  private updateGlimpse(dt: number): void {
    if (!this.glimpse) return;
    this.glimpse.age += dt;
    const k = Math.min(1, this.glimpse.age / this.glimpse.duration);
    this.deps.substitute.group.position.lerpVectors(this.glimpse.from, this.glimpse.to, k);
    this.deps.substitute.setHallucinationOpacity(k > 0.8 ? (1 - k) / 0.2 : 0.88);
    if (k >= 1) {
      this.deps.substitute.setSighting(false);
      this.glimpse = null;
    }
  }

  private updateShiftScareFinale(dt: number): void {
    this.finaleTimer += dt;
    if (this.finaleTimer < 4.0) {
      const z = THREE.MathUtils.lerp(7.1, 4.65, this.finaleTimer / 4.0);
      this.deps.substitute.setSighting(true, [-0.2, 0, z], 0, 'lunge');
      this.deps.substitute.setHallucinationOpacity(1);
    } else if (!this.finaleSlamDone) {
      this.finaleSlamDone = true;
      this.emitAudio('glass_slam');
      this.deps.atmosphere.triggerShock(0.95);
      this.deps.substitute.playClip('grab_reach', 0.08, 1.35, true);
      if (this.hub) {
        (this.hub.crackDecal.material as THREE.MeshBasicMaterial).opacity = 0.88;
      }
    } else if (this.finaleTimer > 5.8) {
      this.deps.substitute.setHallucinationOpacity(Math.max(0, 1 - (this.finaleTimer - 5.8) / 1.4));
      if (this.finaleTimer > 7.4) {
        this.deps.substitute.setSighting(false);
      }
    }
  }

  private enterHuntState(): void {
    const snap = this.director.getSnapshot();
    this.sawPlayerEnterLocker = null;
    this.huntLastNoise = null;
    this.huntTargetLocker = null;
    this.huntBangTimer = 1.6;
    this.huntPatrolIdx = 0;

    // Pick unplanked entry, else player-farthest entry
    if (snap.entries.entry_a.planks === 0 && snap.entries.entry_b.planks > 0) {
      this.huntEntryTarget = 'entry_a';
    } else if (snap.entries.entry_b.planks === 0 && snap.entries.entry_a.planks > 0) {
      this.huntEntryTarget = 'entry_b';
    } else {
      const distA = Math.abs(this.deps.player.position.z - 7.5);
      const distB = Math.abs(this.deps.player.position.z - -6.75);
      this.huntEntryTarget = distA >= distB ? 'entry_a' : 'entry_b';
    }

    this.syncHubColliders(false, false, false);
    const spawnPos: [number, number, number] =
      this.huntEntryTarget === 'entry_a' ? [0, 0, 6.9] : [0, 0, -6.1];
    this.deps.substitute.setSighting(true, spawnPos, this.huntEntryTarget === 'entry_a' ? 0 : Math.PI, 'stalk');
    this.deps.substitute.setHallucinationOpacity(1);
    this.huntSubState = 'bang_plank';
  }

  private reportHuntNoise(x: number, z: number, radius: number, lockerId: 'locker_1' | 'locker_2' | null): void {
    if (this.director.getSnapshot().phase !== 'lockdown_hunt') return;
    if (this.huntSubState === 'bang_plank' || this.huntSubState === 'stunned_snare' || this.huntSubState === 'stunned_flare') {
      return;
    }
    const subPos = this.deps.substitute.group.position;
    if (Math.hypot(x - subPos.x, z - subPos.z) <= radius) {
      this.huntLastNoise = { x, z };
      if (lockerId) {
        this.huntTargetLocker = lockerId;
        this.huntSubState = 'check_locker';
      } else if (this.huntSubState === 'patrol' || this.huntSubState === 'search_area') {
        this.huntSubState = 'investigate_noise';
      }
    }
  }

  private canSubstituteSeePlayer(snap: NightShiftSnapshot): boolean {
    if (snap.inLockerId && !this.deps.player.isFlashlightOn()) return false;
    const subPos = this.deps.substitute.group.position;
    const px = this.deps.player.position.x;
    const pz = this.deps.player.position.z;
    const dist = Math.hypot(px - subPos.x, pz - subPos.z);

    let range = 9.5;
    if (!snap.corridorLightsOn) range *= 0.62;
    if (this.deps.player.isCrouching()) range *= 0.72;
    if (this.deps.player.isFlashlightOn()) range = Math.min(13.5, range * 1.35);
    if (dist > range) return false;

    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.deps.substitute.group.quaternion);
    const dot = dist > 0.01 ? ((px - subPos.x) / dist) * fwd.x + ((pz - subPos.z) / dist) * fwd.z : 1;
    if (dot < Math.cos((58 * Math.PI) / 180)) return false;

    // Lightweight LOS check against wall colliders (steps of 0.35m)
    const colliders = this.deps.collision.getColliders();
    const steps = Math.max(1, Math.ceil(dist / 0.35));
    for (let i = 1; i < steps; i++) {
      const k = i / steps;
      const sx = subPos.x + (px - subPos.x) * k;
      const sz = subPos.z + (pz - subPos.z) * k;
      for (const b of colliders) {
        if (sx >= b.minX && sx <= b.maxX && sz >= b.minZ && sz <= b.maxZ) {
          return false;
        }
      }
    }
    return true;
  }

  private updateSubstituteHunt(dt: number, snap: NightShiftSnapshot): void {
    const sub = this.deps.substitute;
    const baseSpeed = this.director.getPlan().config.substituteSpeed;

    // Step 1: Breaching entry planks
    if (this.huntSubState === 'bang_plank') {
      this.huntBangTimer -= dt;
      sub.playClip('grab_reach', 0.14, 1.0);
      if (this.huntBangTimer <= 0) {
        this.huntBangTimer = 1.8;
        const res = this.director.hitEntryPlank(this.huntEntryTarget);
        this.processDirectorEvents(false);
        if (res === 'breached') {
          this.huntSubState = 'patrol';
          const entryPos =
            this.huntEntryTarget === 'entry_a' ? [0, 0, 5.4] : [0, 0, -5.6];
          sub.group.position.set(entryPos[0]!, 0, entryPos[2]!);
        }
      }
      return;
    }

    // Step 2: Stuns
    if (this.huntSubState === 'stunned_snare' || this.huntSubState === 'stunned_flare') {
      this.huntStunTimer -= dt;
      sub.playClip('grab_scream', 0.08, 1.25);
      sub.setChaseKinematics(null);
      if (this.huntStunTimer <= 0) {
        this.huntSubState = 'search_area';
        this.huntSearchTimer = 4.0;
      }
      return;
    }

    // Step 3: Snare check (center corridor marker)
    if (
      snap.snareArmed &&
      Math.hypot(sub.group.position.x - 0, sub.group.position.z - -0.6) < 0.72
    ) {
      this.director.triggerSnare();
      this.huntSubState = 'stunned_snare';
      this.huntStunTimer = 4.5;
      this.hud.showToast(this.deps.i18n.t().nightShift.lockdown.snareTriggered);
      this.processDirectorEvents(false);
      return;
    }

    // Step 4: Sight & Player movement noise check
    const seesPlayer = this.canSubstituteSeePlayer(snap);
    if (seesPlayer && !snap.inLockerId) {
      this.huntSubState = 'pursue';
      this.huntSearchTimer = 4.0;
    } else if (this.deps.player.isSprinting()) {
      this.reportHuntNoise(this.deps.player.position.x, this.deps.player.position.z, 10.5, null);
    }

    // Step 5: Pick movement goal
    let goalX = this.deps.player.position.x;
    let goalZ = this.deps.player.position.z;
    let speedMult = 1.0;

    if (this.huntSubState === 'pursue') {
      speedMult = 1.18;
      if (!seesPlayer) {
        this.huntSearchTimer -= dt;
        if (this.huntSearchTimer <= 0) this.huntSubState = 'search_area';
      }
    } else if (this.huntSubState === 'check_locker' && this.huntTargetLocker) {
      const target = LOCKER_ANCHORS[this.huntTargetLocker].sniff;
      goalX = target.x;
      goalZ = target.z;
      speedMult = 0.9;
      if (Math.hypot(sub.group.position.x - goalX, sub.group.position.z - goalZ) < 0.75) {
        const exposed =
          snap.inLockerId === this.huntTargetLocker &&
          (this.sawPlayerEnterLocker === this.huntTargetLocker ||
            this.deps.player.isFlashlightOn() ||
            this.mic.sample(0).isSpiking);
        if (exposed) {
          this.emitAudio('locker_rip');
          this.director.triggerCapture('LOCKER BREACHED');
          this.processDirectorEvents(false);
          return;
        }
        this.huntTargetLocker = null;
        this.huntSubState = 'search_area';
        this.huntSearchTimer = 3.2;
      }
    } else if (this.huntSubState === 'investigate_noise' && this.huntLastNoise) {
      goalX = this.huntLastNoise.x;
      goalZ = this.huntLastNoise.z;
      if (Math.hypot(sub.group.position.x - goalX, sub.group.position.z - goalZ) < 0.8) {
        this.huntSubState = 'search_area';
        this.huntSearchTimer = 3.5;
      }
    } else if (this.huntSubState === 'search_area') {
      this.huntSearchTimer -= dt;
      sub.playClip('stare', 0.16, 1.0);
      sub.group.rotation.y += Math.sin(this.elapsedSec * 2.1) * dt * 1.6;
      if (this.huntSearchTimer <= 0) this.huntSubState = 'patrol';
      return;
    } else {
      const wp = PATROL_LOOP[this.huntPatrolIdx]!;
      goalX = wp[0];
      goalZ = wp[1];
      speedMult = 0.78;
      if (Math.hypot(sub.group.position.x - goalX, sub.group.position.z - goalZ) < 0.75) {
        this.huntPatrolIdx = (this.huntPatrolIdx + 1) % PATROL_LOOP.length;
      }
    }

    const step = this.chaseAI.update(
      dt,
      sub.group.position.x,
      sub.group.position.z,
      goalX,
      goalZ,
    );
    const scale = (baseSpeed * speedMult) / Math.max(0.5, step.speed || 2.8);
    const nextX = sub.group.position.x + (step.nextX - sub.group.position.x) * Math.min(1.35, scale);
    const nextZ = sub.group.position.z + (step.nextZ - sub.group.position.z) * Math.min(1.35, scale);
    sub.group.position.set(nextX, 0, nextZ);
    sub.faceToward(step.lookX, step.lookZ);
    sub.playClip(this.huntSubState === 'pursue' ? 'lunge' : 'stalk', 0.14, this.huntSubState === 'pursue' ? 1.25 : 1.0);
    sub.setChaseKinematics({
      active: true,
      mode: step.mode,
      speed: baseSpeed * speedMult,
      turnRate: 8,
      proximity01: Math.max(0, 1 - Math.hypot(goalX - nextX, goalZ - nextZ) / 8),
    });

    // Capture check (skip if safely hidden inside locker)
    if (!snap.inLockerId && Math.hypot(this.deps.player.position.x - nextX, this.deps.player.position.z - nextZ) <= 1.25) {
      this.director.triggerCapture();
      this.processDirectorEvents(false);
    }
  }

  private startJumpscareChoreography(): void {
    this.jumpscareElapsed = 0;
    this.jumpscareRaspDone = false;
    this.jumpscareBlackoutDone = false;
    this.deps.player.setLockerLock(false);
    const ang = this.deps.input.getLookAngles();
    this.jumpscareStartYaw = ang.yaw;
    this.jumpscareStartPitch = ang.pitch;
    const fwd = this.deps.player.getForwardXZ();
    const sx = this.deps.player.position.x + fwd.x * 0.95;
    const sz = this.deps.player.position.z + fwd.y * 0.95;
    this.deps.substitute.setChaseKinematics(null);
    this.deps.substitute.setSighting(true, [sx, 0, sz], Math.atan2(fwd.x, fwd.y), 'grab_reach');
    this.deps.substitute.setHallucinationOpacity(1);
    this.deps.atmosphere.triggerShock(1.0);
  }

  private updateJumpscareChoreography(dt: number): void {
    this.jumpscareElapsed += dt;
    const ms = this.jumpscareElapsed * 1000;
    const subPos = this.deps.substitute.group.position;
    const px = this.deps.player.position.x;
    const pz = this.deps.player.position.z;
    const targetYaw = Math.atan2(px - subPos.x, pz - subPos.z);
    const t = Math.min(1, ms / 220);
    this.deps.input.setLookAngles(
      this.jumpscareStartYaw + (targetYaw - this.jumpscareStartYaw) * t,
      this.jumpscareStartPitch * (1 - t) + 0.08 * t,
    );

    if (ms >= 220 && !this.jumpscareRaspDone) {
      this.jumpscareRaspDone = true;
      this.deps.substitute.playClip('grab_scream', 0.06, 1.35, true);
      this.deps.atmosphere.triggerShock(1.0);
    }
    if (ms >= 950 && ms < 1400) {
      const k = (ms - 950) / 450;
      this.deps.camera.fov = THREE.MathUtils.lerp(48, 38, k);
      this.deps.camera.updateProjectionMatrix();
    }
    if (ms >= 1400 && !this.jumpscareBlackoutDone) {
      this.jumpscareBlackoutDone = true;
      this.hud.setJumpscareBlackout(true);
    }
  }

  private syncHubColliders(entryABreached: boolean, entryBBreached: boolean, sideDoorOpen: boolean): void {
    if (!this.hub) return;
    const key = `${entryABreached}:${entryBBreached}:${sideDoorOpen}`;
    if (key === this.lastColliderKey && this.deps.collision.getColliders().length > 0) {
      return;
    }
    this.lastColliderKey = key;
    const activeColliders = this.hub.getCollidersForState({
      entryABreached,
      entryBBreached,
      sideDoorOpen,
    });
    this.deps.collision.setColliders(activeColliders);
    this.chaseAI.buildNavGrid(activeColliders, 0.24, 0.25);
  }

  private resetHubVisuals(): void {
    if (!this.hub) return;
    this.hub.shutterMesh.position.y = 3.62;
    this.hub.sideDoorPivot.rotation.y = 0;
    (this.hub.handprintsDecal.material as THREE.MeshBasicMaterial).opacity = 0;
    (this.hub.crackDecal.material as THREE.MeshBasicMaterial).opacity = 0;
    const ledMat = this.hub.breakerLed.material as THREE.MeshStandardMaterial;
    ledMat.color.setHex(0x38d068);
    ledMat.emissive.setHex(0x26b850);
  }

  private getVisitorLocale(key: string): NightShiftVisitorLocale {
    const map = this.deps.i18n.t().nightShift.visitors as Readonly<Record<string, NightShiftVisitorLocale>>;
    return map[key] ?? map['vis_hannah_ellis']!;
  }

  private emitAudio(cue: NightShiftAudioCue, pan?: number): void {
    this.deps.bus.emit('nightshift:audio', { cue, pan });
  }

  private clearPendingTimers(): void {
    if (this.pendingDelayedAnswer) {
      window.clearTimeout(this.pendingDelayedAnswer.timer);
      this.pendingDelayedAnswer = null;
    }
    this.glimpse = null;
    this.resetHold();
  }

  dispose(): void {
    this.clearPendingTimers();
    this.visitors.dispose();
    this.reflection.dispose();
    this.flareGun.dispose();
    this.mic.stop();
  }
}

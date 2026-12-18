/**
 * Pure deterministic 14-state NightShiftDirector FSM (zero DOM / zero Three.js).
 * Strictly implements docs/nightshift/01_CORE_LOOP_AND_MECHANICS.md.
 */
import { getStoryNightConfig } from './NightShiftConfig.ts';
import { buildNightPlan } from './EncounterDirector.ts';
import { cloneNightShiftSave, recordRecurringDecision } from './VisitorMemoryStore.ts';
import type {
  ChoreId,
  EncounterPlan,
  MemoryDecision,
  NightConfig,
  NightShiftEvent,
  NightShiftSave,
  NightShiftSnapshot,
  ShiftPhase,
  VerdictAction,
  VisitorDossier,
} from './types.ts';

export class NightShiftDirector {
  private config: NightConfig;
  private plan: EncounterPlan;
  private saveState: NightShiftSave;
  private retryRollbackSave: NightShiftSave;

  private phase: ShiftPhase = 'menu';
  private visitorIndex = 0;
  private phaseTimer = 0;
  private briefingAnswered = false;
  private briefingRingTimer = 0;
  private impatienceRemaining = 90;
  private softKnockFired = false;
  private hardKnockFired = false;

  private activeChore: ChoreId | null = null;
  private choreOverdueTimer = 0;
  private choreOverdueFired = false;
  private pendingPhoneCallId: 'call_1' | 'call_2' | 'call_3' | null = null;
  private activePhoneCallId: 'call_1' | 'call_2' | 'call_3' | null = null;
  private phoneRingTimer = 0;
  private firedBeatIndices = new Set<number>();

  private flareAmmo = 2;
  private flareDrawn = false;
  private crateHasCartridge = true;
  private planksCarried = 0;
  private planksInStack = 4;
  private snaresCarried = 0;
  private snareArmed = false;
  private inLockerId: 'locker_1' | 'locker_2' | null = null;
  private deskLampOn = true;
  private corridorLightsOn = true;
  private breakerDown = false;
  private shutterClosed = false;
  private incidentLevel = 0;
  private prepTimerSec = 45;
  private huntTimerSec = 45;
  private lockdownOccurredThisNight = false;
  private forceLockdownAfterResolve = false;
  private resolveKind: NightShiftSnapshot['resolveKind'] = null;
  private gameOverReason: string | null = null;

  private entryA = { planks: 0, plankHits: 0, breached: false };
  private entryB = { planks: 0, plankHits: 0, breached: false, bolted: false };

  private approvedCorrect = 0;
  private quarantinedCorrect = 0;
  private flaredMimics = 0;
  private ignoredCount = 0;
  private missedMimicCount = 0;
  private nightCasualties: string[] = [];

  private pendingEvents: NightShiftEvent[] = [];

  constructor(initialSave: NightShiftSave, config: NightConfig = getStoryNightConfig(1)) {
    this.saveState = cloneNightShiftSave(initialSave);
    this.retryRollbackSave = cloneNightShiftSave(initialSave);
    this.config = config;
    this.plan = buildNightPlan(config, this.saveState.recurringMemory);
    this.flareAmmo = config.flareAmmo;
  }

  getPlan(): EncounterPlan {
    return this.plan;
  }

  getSaveState(): NightShiftSave {
    return cloneNightShiftSave(this.saveState);
  }

  getCurrentVisitor(): VisitorDossier | null {
    if (this.visitorIndex < 0 || this.visitorIndex >= this.plan.visitors.length) return null;
    return this.plan.visitors[this.visitorIndex] ?? null;
  }

  drainEvents(): NightShiftEvent[] {
    if (this.pendingEvents.length === 0) return [];
    const out = this.pendingEvents;
    this.pendingEvents = [];
    return out;
  }

  private emit(ev: NightShiftEvent): void {
    this.pendingEvents.push(ev);
  }

  startNight(config: NightConfig, freshSave?: NightShiftSave): void {
    if (freshSave) {
      this.saveState = cloneNightShiftSave(freshSave);
    }
    this.retryRollbackSave = cloneNightShiftSave(this.saveState);
    this.config = config;
    this.plan = buildNightPlan(config, this.saveState.recurringMemory);
    this.resetNightLocals();
    this.phase = 'briefing';
    this.phaseTimer = 10.0;
    this.briefingAnswered = false;
    this.briefingRingTimer = 0.25;
    this.activePhoneCallId = 'call_1';
    this.emit({ type: 'phone_line', callId: 'call_1' });
  }

  retryNight(): void {
    this.saveState = cloneNightShiftSave(this.retryRollbackSave);
    this.startNight(this.config, this.saveState);
  }

  returnToMenu(): void {
    this.phase = 'menu';
    this.flareDrawn = false;
    this.inLockerId = null;
  }

  skipBriefing(): void {
    if (this.phase !== 'briefing') return;
    this.activePhoneCallId = null;
    this.enterChoresIdle();
  }

  answerPhone(): boolean {
    if (this.phase === 'briefing') {
      if (!this.briefingAnswered) {
        this.briefingAnswered = true;
        this.phaseTimer = 4.0;
        this.emit({ type: 'audio', cue: 'phone_pickup' });
        this.emit({ type: 'phone_line', callId: 'call_1' });
      } else {
        this.skipBriefing();
      }
      return true;
    }
    if (this.pendingPhoneCallId) {
      const callId = this.pendingPhoneCallId;
      this.pendingPhoneCallId = null;
      this.activePhoneCallId = callId;
      this.emit({ type: 'audio', cue: 'phone_pickup' });
      this.emit({ type: 'phone_line', callId });
      // Check if beat carried a clue
      const beat = this.plan.beats.find((b) => b.phoneCallId === callId);
      if (beat?.clueId && !this.saveState.continuityCluesFound.includes(beat.clueId)) {
        this.saveState = {
          ...this.saveState,
          continuityCluesFound: [...this.saveState.continuityCluesFound, beat.clueId],
        };
      }
      return true;
    }
    return false;
  }

  /** QA helper to jump straight to a visitor slot at the glass. */
  skipToVisitor(index: number): void {
    const clamped = Math.max(0, Math.min(this.plan.visitors.length - 1, Math.floor(index)));
    this.visitorIndex = clamped;
    this.activeChore = null;
    this.pendingPhoneCallId = null;
    this.activePhoneCallId = null;
    this.breakerDown = false;
    this.corridorLightsOn = true;
    this.phase = 'desk_check';
    this.resetImpatience();
    const v = this.getCurrentVisitor();
    if (v) {
      this.emit({ type: 'visitor_spawn', dossier: v });
      if (v.hasBell) this.emit({ type: 'audio', cue: 'bell_ding' });
    }
  }

  /** QA helper to enter lockdown prep or immediate hunt. */
  startLockdownNow(target: 'prep' | 'hunt'): void {
    this.lockdownOccurredThisNight = true;
    this.incidentLevel = Math.max(3, this.incidentLevel);
    this.activeChore = null;
    this.pendingPhoneCallId = null;
    this.flareDrawn = false;
    this.shutterClosed = false;
    if (target === 'prep') {
      this.phase = 'lockdown_prep';
      this.prepTimerSec = this.config.prepDurationSec;
      this.emit({ type: 'audio', cue: 'lockdown_alarm' });
      this.emit({ type: 'lockdown_started', phase: 'prep' });
    } else {
      this.phase = 'lockdown_hunt';
      this.huntTimerSec = this.config.huntDurationSec;
      this.emit({ type: 'lockdown_started', phase: 'hunt' });
    }
  }

  toggleDeskLamp(): boolean {
    this.deskLampOn = !this.deskLampOn;
    this.emit({ type: 'audio', cue: 'lamp_click' });
    return this.deskLampOn;
  }

  toggleCorridorLights(): boolean {
    if (this.breakerDown) {
      this.emit({ type: 'toast', key: 'breakerFirst' });
      return this.corridorLightsOn;
    }
    this.corridorLightsOn = !this.corridorLightsOn;
    this.emit({ type: 'audio', cue: 'lamp_click' });
    return this.corridorLightsOn;
  }

  toggleFlareDrawn(): boolean {
    if (this.inLockerId) return false;
    this.flareDrawn = !this.flareDrawn;
    this.emit({ type: 'audio', cue: 'flare_draw' });
    return this.flareDrawn;
  }

  setFlareDrawn(drawn: boolean): void {
    if (this.inLockerId && drawn) return;
    if (this.flareDrawn === drawn) return;
    this.flareDrawn = drawn;
    this.emit({ type: 'audio', cue: 'flare_draw' });
  }

  pickupCartridge(): boolean {
    if (!this.crateHasCartridge) return false;
    this.crateHasCartridge = false;
    this.flareAmmo += 1;
    this.emit({ type: 'audio', cue: 'flare_draw' });
    this.emit({ type: 'toast', key: 'uvRestocked' });
    return true;
  }

  pickupPlank(): boolean {
    if (this.planksInStack <= 0 || this.planksCarried >= 2) return false;
    this.planksInStack -= 1;
    this.planksCarried += 1;
    this.emit({ type: 'audio', cue: 'plank_pickup' });
    this.emit({ type: 'toast', key: 'plankPicked' });
    return true;
  }

  nailPlank(entryId: 'entry_a' | 'entry_b'): boolean {
    if (this.planksCarried <= 0) return false;
    const entry = entryId === 'entry_a' ? this.entryA : this.entryB;
    if (entry.breached || entry.planks >= 2) return false;
    this.planksCarried -= 1;
    entry.planks += 1;
    this.emit({ type: 'audio', cue: 'plank_nail' });
    return true;
  }

  pickupSnare(): boolean {
    if (this.snareArmed || this.snaresCarried >= 1) return false;
    this.snaresCarried += 1;
    this.emit({ type: 'audio', cue: 'snare_place' });
    this.emit({ type: 'toast', key: 'snarePicked' });
    return true;
  }

  armSnare(): boolean {
    if (this.snaresCarried <= 0 || this.snareArmed) return false;
    this.snaresCarried -= 1;
    this.snareArmed = true;
    this.emit({ type: 'audio', cue: 'snare_place' });
    this.emit({ type: 'toast', key: 'snareArmed' });
    return true;
  }

  triggerSnare(): boolean {
    if (!this.snareArmed) return false;
    this.snareArmed = false;
    this.emit({ type: 'audio', cue: 'snare_snap' });
    return true;
  }

  hitEntryPlank(entryId: 'entry_a' | 'entry_b'): 'plank_hit' | 'plank_break' | 'breached' {
    const entry = entryId === 'entry_a' ? this.entryA : this.entryB;
    if (entry.breached) return 'breached';
    if (entry.planks > 0) {
      entry.plankHits += 1;
      if (entry.plankHits >= 3) {
        entry.plankHits = 0;
        entry.planks -= 1;
        this.emit({ type: 'audio', cue: 'plank_break' });
        return 'plank_break';
      }
      this.emit({ type: 'audio', cue: 'plank_bang' });
      return 'plank_hit';
    }
    entry.breached = true;
    this.emit({ type: 'audio', cue: 'plank_break' });
    this.emit({ type: 'entry_breached', entryId });
    return 'breached';
  }

  enterLocker(lockerId: 'locker_1' | 'locker_2'): void {
    this.inLockerId = lockerId;
    this.flareDrawn = false;
    this.emit({ type: 'audio', cue: 'locker_enter' });
  }

  exitLocker(): void {
    if (!this.inLockerId) return;
    this.inLockerId = null;
    this.emit({ type: 'audio', cue: 'locker_exit' });
  }

  skipPrepFromLocker(): boolean {
    if (this.phase !== 'lockdown_prep' || !this.inLockerId || this.prepTimerSec < 5) {
      return false;
    }
    this.phase = 'lockdown_hunt';
    this.huntTimerSec = this.config.huntDurationSec;
    this.emit({ type: 'lockdown_started', phase: 'hunt' });
    return true;
  }

  completeChore(choreId: ChoreId): boolean {
    if (this.activeChore !== choreId) return false;
    this.activeChore = null;
    this.choreOverdueTimer = 0;
    this.choreOverdueFired = false;
    if (choreId === 'rattling_door') {
      this.entryB.bolted = true;
      this.emit({ type: 'audio', cue: 'plank_nail' });
    } else if (choreId === 'handprints') {
      this.emit({ type: 'audio', cue: 'glass_wipe' });
    } else if (choreId === 'breaker') {
      this.breakerDown = false;
      this.corridorLightsOn = true;
      this.emit({ type: 'audio', cue: 'breaker_restore' });
    }
    this.emit({ type: 'chore_completed', chore: choreId });
    if (this.phase === 'chores_idle') {
      this.phaseTimer = Math.min(this.phaseTimer, 2.2);
    }
    return true;
  }

  /** Consumes 1 UV cartridge outside desk_check (e.g. during hunt stun). Returns true if fired. */
  consumeFlareCartridge(): boolean {
    if (this.flareAmmo <= 0) {
      this.emit({ type: 'audio', cue: 'flare_empty' });
      this.emit({ type: 'toast', key: 'uvEmpty' });
      return false;
    }
    this.flareAmmo -= 1;
    this.emit({ type: 'audio', cue: 'flare_fire' });
    return true;
  }

  submitVerdict(action: VerdictAction): boolean {
    if (this.phase !== 'desk_check') return false;
    const visitor = this.getCurrentVisitor();
    if (!visitor) return false;

    if (action === 'flare') {
      if (this.flareAmmo <= 0) {
        this.emit({ type: 'audio', cue: 'flare_empty' });
        this.emit({ type: 'toast', key: 'uvEmpty' });
        return false;
      }
      this.flareAmmo -= 1;
      this.emit({ type: 'audio', cue: 'flare_fire' });
    }

    const isThreat = visitor.groundTruth === 'mimic' || visitor.groundTruth === 'climax';
    let outcome: NonNullable<NightShiftSnapshot['resolveKind']>;
    let forceLockdown = visitor.groundTruth === 'climax';

    if (action === 'approve') {
      this.emit({ type: 'audio', cue: 'stamp_approve' });
      if (!isThreat) {
        outcome = 'approve_ok';
        this.approvedCorrect += 1;
      } else {
        outcome = 'approve_mimic';
        this.missedMimicCount += 1;
        this.incidentLevel = Math.max(3, this.incidentLevel + 3);
        forceLockdown = true;
      }
    } else if (action === 'quarantine') {
      this.shutterClosed = true;
      this.emit({ type: 'audio', cue: 'shutter_slam' });
      if (isThreat) {
        outcome = 'quarantine_mimic';
        this.quarantinedCorrect += 1;
      } else {
        outcome = 'quarantine_human';
        this.incidentLevel += this.incidentLevel >= 1 ? 2 : 1;
        if (visitor.recordCasualtyOnQuarantine !== false) {
          this.recordCasualty(visitor.id);
        }
        if (this.incidentLevel >= 3) forceLockdown = true;
      }
    } else if (action === 'flare') {
      if (isThreat) {
        outcome = 'flare_mimic';
        this.flaredMimics += 1;
      } else {
        outcome = 'flare_human';
        this.incidentLevel = Math.max(3, this.incidentLevel + 3);
        if (visitor.recordCasualtyOnFlare !== false) {
          this.recordCasualty(visitor.id);
        }
        forceLockdown = true;
      }
    } else {
      // ignore (impatience timeout)
      this.ignoredCount += 1;
      if (isThreat) {
        outcome = 'ignore_mimic';
        this.missedMimicCount += 1;
        this.incidentLevel += 1;
        if (this.incidentLevel >= 3) forceLockdown = true;
      } else {
        outcome = 'ignore_human';
      }
    }

    if (visitor.isRecurring) {
      const memDecision: MemoryDecision =
        action === 'approve'
          ? 'approved'
          : action === 'quarantine'
            ? 'quarantined'
            : action === 'flare'
              ? 'flared'
              : 'ignored';
      const updated = recordRecurringDecision(
        this.saveState.recurringMemory[visitor.id],
        visitor.id,
        memDecision,
        this.config.night,
      );
      this.saveState = {
        ...this.saveState,
        recurringMemory: { ...this.saveState.recurringMemory, [visitor.id]: updated },
      };
    }

    this.resolveKind = outcome;
    this.forceLockdownAfterResolve = forceLockdown;
    this.phase = 'verdict_resolve';
    this.phaseTimer =
      outcome === 'quarantine_mimic'
        ? 3.45
        : outcome === 'quarantine_human'
          ? 2.6
          : outcome === 'flare_mimic'
            ? 1.8
            : outcome === 'flare_human'
              ? 1.5
              : 2.2;

    this.emit({ type: 'visitor_verdict', action, dossier: visitor, outcome });
    return true;
  }

  triggerCapture(reason = 'CAUGHT BY THE SUBSTITUTE'): void {
    if (this.phase !== 'lockdown_hunt') return;
    this.phase = 'caught_jumpscare';
    this.phaseTimer = 1.55;
    this.gameOverReason = reason;
    this.inLockerId = null;
    this.flareDrawn = false;
    this.emit({ type: 'audio', cue: 'jumpscare_hit' });
    this.emit({ type: 'caught_jumpscare' });
  }

  update(dtRaw: number): void {
    const dt = Math.max(0, Math.min(0.1, dtRaw));

    if (this.phase === 'briefing') {
      this.phaseTimer -= dt;
      if (!this.briefingAnswered) {
        this.briefingRingTimer -= dt;
        if (this.briefingRingTimer <= 0) {
          this.briefingRingTimer = 2.6;
          this.emit({ type: 'audio', cue: 'phone_ring', pan: -0.35 });
        }
      }
      if (this.phaseTimer <= 0) {
        this.activePhoneCallId = null;
        this.enterChoresIdle();
      }
      return;
    }

    if (this.phase === 'chores_idle') {
      if (this.pendingPhoneCallId) {
        this.phoneRingTimer -= dt;
        if (this.phoneRingTimer <= 0) {
          this.phoneRingTimer = 2.6;
          this.emit({ type: 'audio', cue: 'phone_ring', pan: -0.35 });
        }
      }
      if (this.activeChore) {
        this.choreOverdueTimer += dt;
        if (!this.choreOverdueFired && this.choreOverdueTimer >= 45.0) {
          this.choreOverdueFired = true;
          this.emit({ type: 'chore_overdue', chore: this.activeChore });
        }
      } else {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.startVisitorApproach();
        }
      }
      return;
    }

    if (this.phase === 'visitor_approach') {
      // Runtime calls onVisitorArrived() once the 3D visitor reaches stop point.
      return;
    }

    if (this.phase === 'desk_check') {
      if (this.pendingPhoneCallId) {
        this.phoneRingTimer -= dt;
        if (this.phoneRingTimer <= 0) {
          this.phoneRingTimer = 2.6;
          this.emit({ type: 'audio', cue: 'phone_ring', pan: -0.35 });
        }
      }
      this.impatienceRemaining = Math.max(0, this.impatienceRemaining - dt);
      const softAt = this.config.impatienceSec === 90 ? 45 : 35;
      const hardAt = this.config.impatienceSec === 90 ? 70 : 55;
      const elapsed = this.config.impatienceSec - this.impatienceRemaining;
      if (!this.softKnockFired && elapsed >= softAt) {
        this.softKnockFired = true;
        this.emit({ type: 'audio', cue: 'glass_knock' });
        this.emit({ type: 'visitor_impatient', level: 'soft' });
      }
      if (!this.hardKnockFired && elapsed >= hardAt) {
        this.hardKnockFired = true;
        this.emit({ type: 'audio', cue: 'glass_knock' });
        this.emit({ type: 'visitor_impatient', level: 'hard' });
      }
      if (this.impatienceRemaining <= 0) {
        this.submitVerdict('ignore');
      }
      return;
    }

    if (this.phase === 'verdict_resolve') {
      this.phaseTimer -= dt;
      if (this.shutterClosed && this.phaseTimer <= 0.6) {
        this.shutterClosed = false;
        this.emit({ type: 'audio', cue: 'shutter_open' });
      }
      if (this.phaseTimer <= 0) {
        this.shutterClosed = false;
        this.finishResolve();
      }
      return;
    }

    if (this.phase === 'lockdown_prep') {
      this.prepTimerSec = Math.max(0, this.prepTimerSec - dt);
      if (this.prepTimerSec <= 0) {
        this.phase = 'lockdown_hunt';
        this.huntTimerSec = this.config.huntDurationSec;
        this.emit({ type: 'lockdown_started', phase: 'hunt' });
      }
      return;
    }

    if (this.phase === 'lockdown_hunt') {
      this.huntTimerSec = Math.max(0, this.huntTimerSec - dt);
      if (this.huntTimerSec <= 0) {
        this.completeNight();
      }
      return;
    }

    if (this.phase === 'caught_jumpscare') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = 'game_over';
      }
      return;
    }

    if (this.phase === 'shift_scare_finale') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.completeNight();
      }
    }
  }

  onVisitorArrived(): void {
    if (this.phase !== 'visitor_approach') return;
    this.phase = 'desk_check';
    this.resetImpatience();
    const v = this.getCurrentVisitor();
    if (v?.hasBell) {
      this.emit({ type: 'audio', cue: 'bell_ding' });
    } else {
      this.emit({ type: 'audio', cue: 'glass_knock' });
    }
  }

  getClockLabel(): string {
    if (this.phase === 'briefing') return '12:00 AM';
    if (this.phase === 'lockdown_prep') return '5:30 AM';
    if (this.phase === 'lockdown_hunt' || this.phase === 'caught_jumpscare' || this.phase === 'game_over') {
      return '5:45 AM';
    }
    if (this.phase === 'shift_scare_finale') return '5:50 AM';
    if (this.phase === 'shift_complete' || this.phase === 'night5_choice' || this.phase === 'ending_epilogue') {
      return '6:00 AM';
    }
    const n = Math.max(1, this.plan.visitors.length);
    const totalMinutes = Math.round((this.visitorIndex / n) * (5 * 60 + 15));
    const hour24 = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const hour12 = hour24 === 0 ? 12 : hour24;
    return `${hour12}:${String(mins).padStart(2, '0')} AM`;
  }

  getSnapshot(): NightShiftSnapshot {
    return {
      phase: this.phase,
      mode: this.config.mode,
      night: this.config.night,
      visitorIndex: this.visitorIndex,
      visitorTotal: this.plan.visitors.length,
      clockLabel: this.getClockLabel(),
      flareAmmo: this.flareAmmo,
      flareDrawn: this.flareDrawn,
      crateHasCartridge: this.crateHasCartridge,
      planksCarried: this.planksCarried,
      planksInStack: this.planksInStack,
      snaresCarried: this.snaresCarried,
      snareArmed: this.snareArmed,
      inLockerId: this.inLockerId,
      deskLampOn: this.deskLampOn,
      corridorLightsOn: this.corridorLightsOn,
      breakerDown: this.breakerDown,
      shutterClosed: this.shutterClosed,
      incidentLevel: this.incidentLevel,
      prepTimerSec: this.prepTimerSec,
      huntTimerSec: this.huntTimerSec,
      impatienceRemainingSec: this.impatienceRemaining,
      activeChore: this.activeChore,
      activePhoneCallId: this.activePhoneCallId,
      entries: {
        entry_a: { ...this.entryA },
        entry_b: { ...this.entryB },
      },
      approvedCorrect: this.approvedCorrect,
      quarantinedCorrect: this.quarantinedCorrect,
      flaredMimics: this.flaredMimics,
      ignoredCount: this.ignoredCount,
      missedMimicCount: this.missedMimicCount,
      nightCasualties: [...this.nightCasualties],
      gameOverReason: this.gameOverReason,
      resolveKind: this.resolveKind,
    };
  }

  private resetNightLocals(): void {
    this.visitorIndex = 0;
    this.phaseTimer = 0;
    this.activeChore = null;
    this.choreOverdueTimer = 0;
    this.choreOverdueFired = false;
    this.pendingPhoneCallId = null;
    this.activePhoneCallId = null;
    this.firedBeatIndices.clear();
    this.flareAmmo = this.config.flareAmmo;
    this.flareDrawn = false;
    this.crateHasCartridge = true;
    this.planksCarried = 0;
    this.planksInStack = 4;
    this.snaresCarried = 0;
    this.snareArmed = false;
    this.inLockerId = null;
    this.deskLampOn = true;
    this.corridorLightsOn = true;
    this.breakerDown = false;
    this.shutterClosed = false;
    this.incidentLevel = 0;
    this.prepTimerSec = this.config.prepDurationSec;
    this.huntTimerSec = this.config.huntDurationSec;
    this.lockdownOccurredThisNight = false;
    this.forceLockdownAfterResolve = false;
    this.resolveKind = null;
    this.gameOverReason = null;
    this.entryA = { planks: 0, plankHits: 0, breached: false };
    this.entryB = { planks: 0, plankHits: 0, breached: false, bolted: false };
    this.approvedCorrect = 0;
    this.quarantinedCorrect = 0;
    this.flaredMimics = 0;
    this.ignoredCount = 0;
    this.missedMimicCount = 0;
    this.nightCasualties = [];
    this.pendingEvents = [];
    this.resetImpatience();
  }

  private resetImpatience(): void {
    this.impatienceRemaining = this.config.impatienceSec;
    this.softKnockFired = false;
    this.hardKnockFired = false;
  }

  private recordCasualty(visitorId: string): void {
    if (!this.nightCasualties.includes(visitorId)) {
      this.nightCasualties.push(visitorId);
    }
    if (!this.saveState.casualtyIds.includes(visitorId)) {
      this.saveState = {
        ...this.saveState,
        casualtyIds: [...this.saveState.casualtyIds, visitorId],
      };
    }
  }

  private finishResolve(): void {
    this.resolveKind = null;
    if (this.forceLockdownAfterResolve || this.incidentLevel >= 3) {
      this.forceLockdownAfterResolve = false;
      this.lockdownOccurredThisNight = true;
      this.phase = 'lockdown_prep';
      this.prepTimerSec = this.config.prepDurationSec;
      this.flareDrawn = false;
      this.emit({ type: 'audio', cue: 'lockdown_alarm' });
      this.emit({ type: 'lockdown_started', phase: 'prep' });
      return;
    }

    if (this.incidentLevel === 1) {
      this.emit({ type: 'disturbance', incidentLevel: 1 });
    } else if (this.incidentLevel === 2) {
      this.emit({ type: 'disturbance', incidentLevel: 2 });
      this.emit({ type: 'substitute_glimpse', mode: 'corridor_prowl' });
    }

    this.visitorIndex += 1;
    if (this.visitorIndex >= this.plan.visitors.length) {
      if (!this.lockdownOccurredThisNight && this.config.mode === 'story' && this.config.night <= 4) {
        this.phase = 'shift_scare_finale';
        this.phaseTimer = 12.0;
        this.emit({ type: 'shift_scare_finale' });
      } else {
        this.completeNight();
      }
      return;
    }
    this.enterChoresIdle();
  }

  private enterChoresIdle(): void {
    this.phase = 'chores_idle';
    this.choreOverdueTimer = 0;
    this.choreOverdueFired = false;

    const beat = this.plan.beats.find(
      (b) => b.beforeVisitorIndex === this.visitorIndex && !this.firedBeatIndices.has(b.beforeVisitorIndex),
    );
    if (beat) {
      this.firedBeatIndices.add(beat.beforeVisitorIndex);
      if (beat.phoneCallId) {
        this.pendingPhoneCallId = beat.phoneCallId;
        this.phoneRingTimer = 0.8;
      }
      if (beat.chore) {
        this.activeChore = beat.chore;
        if (beat.chore === 'breaker') {
          this.breakerDown = true;
          this.corridorLightsOn = false;
          this.emit({ type: 'audio', cue: 'breaker_trip' });
          this.emit({ type: 'substitute_glimpse', mode: 'breaker_glimpse' });
        } else if (beat.chore === 'handprints') {
          this.emit({ type: 'substitute_glimpse', mode: 'vestibule_cross' });
        } else if (beat.chore === 'rattling_door') {
          this.emit({ type: 'audio', cue: 'glass_knock', pan: 0 });
        }
        this.emit({ type: 'chore_started', chore: beat.chore });
        return;
      }
    }

    this.phaseTimer = this.config.night <= 2 ? 4.5 : 3.5;
  }

  private startVisitorApproach(): void {
    const v = this.getCurrentVisitor();
    if (!v) {
      this.completeNight();
      return;
    }
    this.phase = 'visitor_approach';
    this.emit({ type: 'visitor_spawn', dossier: v });
  }

  private completeNight(): void {
    this.inLockerId = null;
    this.flareDrawn = false;
    this.activeChore = null;
    this.pendingPhoneCallId = null;
    this.saveState = {
      ...this.saveState,
      highestUnlockedNight: Math.min(5, Math.max(this.saveState.highestUnlockedNight, this.config.night + 1)),
      totalRuns: this.saveState.totalRuns + 1,
      missedMimicCount: this.saveState.missedMimicCount + this.missedMimicCount,
    };
    this.phase = this.config.night === 5 && this.config.mode === 'story' ? 'night5_choice' : 'shift_complete';
    this.emit({ type: 'audio', cue: 'shift_bell' });
    this.emit({ type: 'shift_complete' });
  }
}

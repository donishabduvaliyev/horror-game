/** Deterministic Chapter I pacing director: enforces silence intervals, triggers PA call, sighting, blackout, and reveal. */
import type { EventBus } from '../core/EventBus.ts';
import type {
  Chapter1Beat,
  EndingId,
  GameStateSnapshot,
  InterrogationTopic,
  InvestigationState,
  RoomId,
  ShotTargetId,
  SuspectMark,
} from '../core/GameState.ts';
import { getCharacterProfile } from '../characters/CharacterDatabase.ts';
import { DialogueSystem, type InterrogationResult } from '../characters/DialogueSystem.ts';
import { IdentitySimulator } from '../characters/IdentitySimulator.ts';
import { InfectionDirector } from '../infection/InfectionDirector.ts';
import { QuarantineSystem } from '../infection/QuarantineSystem.ts';
import { DeductionEngine, type LinkEvaluationResult } from '../investigation/DeductionEngine.ts';
import { EvidenceManager } from '../investigation/EvidenceManager.ts';
import { CampaignDirector } from '../narrative/CampaignDirector.ts';
import { EndingDirector } from '../narrative/EndingDirector.ts';
import { SubstituteAI } from '../survival/SubstituteAI.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { MemoryDirector } from './MemoryDirector.ts';

export class HorrorDirector {
  static readonly MIN_MINOR_COOLDOWN_MS = 12_000;
  static readonly SHOULDER_GRAB_COOLDOWN_MS = 45_000;
  static readonly MAX_SHOULDER_GRABS = 2;
  static readonly BREAKER_SOLUTION: readonly string[] = ['204', '205', '206'];

  private readonly bus: EventBus;
  private readonly getLanguage: () => Language;
  private state: GameStateSnapshot;
  private lastShoulderGrabAtMs = 0;

  constructor(
    bus: EventBus,
    initialState: GameStateSnapshot,
    getLanguage: () => Language = () => 'en',
  ) {
    this.bus = bus;
    this.state = initialState;
    this.getLanguage = getLanguage;
  }

  getState(): GameStateSnapshot {
    return this.state;
  }

  setState(next: GameStateSnapshot): void {
    this.state = next;
    this.bus.emit('state:changed', { beat: next.beat, roomId: next.currentRoom });
    this.bus.emit('atmosphere:tension', { tension: next.tension, layer: next.layer });
  }

  canLeaveApartment(): boolean {
    return this.state.ledger.pickedUpKeys && this.state.ledger.pickedUpCamera;
  }

  onItemPicked(item: 'keys' | 'camera'): GameStateSnapshot {
    const ledger = MemoryDirector.recordPickup(this.state.ledger, item);
    const next: GameStateSnapshot = { ...this.state, ledger, updatedAt: Date.now() };
    this.setState(next);
    this.bus.emit('item:picked', { itemId: item });
    this.bus.emit('audio:cue', { cue: 'pickup' });
    return next;
  }

  onEnterRoom(roomId: RoomId, fromDoorId: string | null = null): GameStateSnapshot {
    const ledger = MemoryDirector.recordRoomVisit(this.state.ledger, roomId);
    let beat: Chapter1Beat = this.state.beat;
    let layer = this.state.layer;
    let tension = this.state.tension;

    if (roomId === 'gate_entrance' && beat === 'NIGHT_DRIVE') beat = 'SCHOOL_GATE';
    if (roomId === 'reception' && beat === 'SCHOOL_GATE') {
      beat = 'RECEPTION_ENTERED';
      tension = 10;
    }
    if (roomId === 'main_corridor' && beat === 'RECEPTION_ENTERED') {
      beat = 'CORRIDOR_FIRST_PASS';
      tension = 15;
    }
    if (roomId === 'classroom_204' && beat === 'CORRIDOR_FIRST_PASS') {
      beat = 'ROOM_204_ENTERED';
      tension = 20;
    }

    const next: GameStateSnapshot = {
      ...this.state,
      beat,
      currentRoom: roomId,
      layer,
      tension,
      ledger,
      updatedAt: Date.now(),
    };
    this.setState(next);
    this.bus.emit('room:enter', { roomId, fromDoorId });
    return next;
  }

  onNightDriveStart(): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'NIGHT_DRIVE',
      updatedAt: Date.now(),
    };
    this.setState(next);
    this.bus.emit('drive:start', { durationMs: 3600 });
    this.bus.emit('audio:cue', { cue: 'drive_wipers' });
    return next;
  }

  onPhotoCaptured(photoId: string, targetId: ShotTargetId | null): {
    state: GameStateSnapshot;
    triggerChairAnomaly: boolean;
  } {
    const first204Shot =
      targetId === 'classroom_204' &&
      !this.state.ledger.photographedTargets.includes('classroom_204');
    const ledger = MemoryDirector.recordPhoto(this.state.ledger, targetId);
    const beat: Chapter1Beat = first204Shot ? 'CHAIR_PHOTO_CAPTURED' : this.state.beat;
    const tension = first204Shot ? 35 : this.state.tension;

    const next: GameStateSnapshot = {
      ...this.state,
      beat,
      tension,
      ledger,
      updatedAt: Date.now(),
    };
    this.setState(next);
    this.bus.emit('photo:captured', {
      id: photoId,
      targetId,
      isAnomaly: first204Shot,
    });
    return { state: next, triggerChairAnomaly: first204Shot };
  }

  onPhotoInspected(photoId: string): GameStateSnapshot {
    const ledger = MemoryDirector.recordPhotoInspected(this.state.ledger, photoId);
    const beat: Chapter1Beat =
      this.state.beat === 'CHAIR_PHOTO_CAPTURED' ? 'CHAIR_ANOMALY_NOTICED' : this.state.beat;
    const next: GameStateSnapshot = { ...this.state, beat, ledger, updatedAt: Date.now() };
    this.setState(next);
    return next;
  }

  onCorridorShifted(): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'CORRIDOR_SHIFTED',
      layer: 2,
      tension: Math.max(this.state.tension, 48),
      updatedAt: Date.now(),
    };
    this.setState(next);
    return next;
  }

  onRegisterInspected(now = Date.now()): GameStateSnapshot {
    const ledger = MemoryDirector.recordRegisterRead(this.state.ledger);
    const isReveal = this.state.beat === 'BLACKOUT_VANISH';
    let beat: Chapter1Beat = this.state.beat;

    if (this.state.beat === 'CORRIDOR_SHIFTED' || this.state.beat === 'CHAIR_ANOMALY_NOTICED' || this.state.beat === 'CHAIR_PHOTO_CAPTURED') {
      beat = 'REGISTER_READ_FIRST';
    } else if (isReveal) {
      beat = 'REGISTER_REVEAL';
    }

    const next: GameStateSnapshot = {
      ...this.state,
      beat,
      tension: isReveal ? 88 : Math.max(this.state.tension, 55),
      ledger,
      updatedAt: now,
    };
    this.setState(next);

    const delta = MemoryDirector.getRoomDelta(this.state.currentRoom, ledger, {
      corridorShifted: this.state.layer >= 2,
      blackoutOccurred: isReveal || this.state.beat === 'REGISTER_REVEAL',
      inBlackout: false,
      lang: this.getLanguage(),
    });

    this.bus.emit('register:open', {
      entries: [...delta.registerLines],
      line21Text: delta.line21Text,
      revealed: delta.registerState === 'mercer_present',
    });

    if (beat === 'REGISTER_READ_FIRST') {
      this.triggerPaAnnouncement(now);
    }

    return next;
  }

  triggerPaAnnouncement(now = Date.now()): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'PA_ANNOUNCEMENT',
      tension: 65,
      lastHorrorEventAtMs: now,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'pa_chime' });
    this.bus.emit('pa:announcement', {
      text: getTranslations(this.getLanguage()).director.paAnnouncement,
    });
    this.bus.emit('audio:cue', { cue: 'pa_voice' });
    return next;
  }

  onSubstituteSighted(now = Date.now()): GameStateSnapshot {
    if (this.state.beat === 'SUBSTITUTE_SIGHTED' || this.state.beat === 'BLACKOUT_VANISH') {
      return this.state;
    }
    const ledger = MemoryDirector.recordSubstituteSighting(this.state.ledger);
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'SUBSTITUTE_SIGHTED',
      tension: 78,
      lastHorrorEventAtMs: now,
      ledger,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('substitute:visibility', { visible: true });
    this.bus.emit('audio:cue', { cue: 'stinger' });
    this.bus.emit('atmosphere:jolt', { intensity: 0.9 });
    return next;
  }

  triggerBlackoutVanish(now = Date.now()): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'BLACKOUT_VANISH',
      tension: 82,
      lastHorrorEventAtMs: now,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'blackout' });
    this.bus.emit('lighting:blackout', { durationMs: 420 });
    this.bus.emit('substitute:visibility', { visible: false });
    return next;
  }

  triggerChapter1End(): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'CHAPTER_1_END',
      tension: 100,
      updatedAt: Date.now(),
    };
    this.setState(next);
    const t = getTranslations(this.getLanguage());
    this.bus.emit('chapter:end', {
      title: t.endings.chapterEndTitle,
      subtitle: t.endings.chapterEndSubtitle,
    });
    return next;
  }

  onStaffMemoRead(now = Date.now()): GameStateSnapshot {
    const ledger = MemoryDirector.recordStaffMemoRead(this.state.ledger);
    const next: GameStateSnapshot = { ...this.state, ledger, updatedAt: now };
    this.setState(next);
    return next;
  }

  onEnterInfiniteWing(now = Date.now()): GameStateSnapshot {
    const nextDepth = Math.max(1, this.state.ledger.loopDepth);
    const layer = this.state.layer < 3 ? 3 : this.state.layer;
    const next: GameStateSnapshot = {
      ...this.state,
      layer,
      tension: Math.max(this.state.tension, 60),
      ledger: { ...this.state.ledger, loopDepth: nextDepth },
      updatedAt: now,
    };
    this.setState(next);
    return next;
  }

  onInfiniteDoorChoice(choice: 'north' | 'south', now = Date.now()): {
    state: GameStateSnapshot;
    correct: boolean;
    unlockedAttendanceHall: boolean;
  } {
    const res = MemoryDirector.recordInfiniteStep(this.state.ledger, choice);
    const nextLayer: 1 | 2 | 3 | 4 | 5 = res.unlockedAttendanceHall
      ? 5
      : this.state.layer < 3
        ? 3
        : this.state.layer;
    const nextTension = res.correct
      ? Math.min(92, this.state.tension + 6)
      : Math.min(95, this.state.tension + 14);
    const next: GameStateSnapshot = {
      ...this.state,
      layer: nextLayer,
      tension: nextTension,
      lastHorrorEventAtMs: res.correct ? this.state.lastHorrorEventAtMs : now,
      ledger: res.ledger,
      updatedAt: now,
    };
    this.setState(next);

    if (!res.correct) {
      this.bus.emit('audio:cue', { cue: 'blackout' });
      this.bus.emit('lighting:blackout', { durationMs: 360 });
      this.bus.emit('audio:cue', { cue: 'stinger' });
      this.bus.emit('atmosphere:jolt', { intensity: 0.85 });
    }
    return {
      state: next,
      correct: res.correct,
      unlockedAttendanceHall: res.unlockedAttendanceHall,
    };
  }

  onHiddenClueDiscovered(
    clueId: string,
    caption: string,
    now = Date.now(),
  ): GameStateSnapshot {
    if (this.state.ledger.hiddenCluesFound.includes(clueId)) return this.state;
    const ledger = MemoryDirector.recordHiddenClue(this.state.ledger, clueId);
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.min(96, this.state.tension + 5),
      ledger,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('clue:discovered', {
      clueId,
      count: ledger.hiddenCluesFound.length,
      total: 4,
      caption,
    });
    return next;
  }

  onOcclusionChairSwap(roomId: RoomId, now = Date.now()): boolean {
    if (this.state.ledger.occlusionSwapsTriggered.includes(roomId)) return false;
    if (this.state.lastHorrorEventAtMs !== 0 && !this.canTriggerMinorEvent(now)) return false;
    const ledger = MemoryDirector.recordOcclusionSwap(this.state.ledger, roomId);
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.min(94, this.state.tension + 8),
      lastHorrorEventAtMs: now,
      ledger,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'chair_scrape' });
    this.bus.emit('atmosphere:jolt', { intensity: 0.55 });
    return true;
  }

  triggerRollCallTest(now = Date.now(), durationMs = 6500): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(this.state.tension, 68),
      lastHorrorEventAtMs: now,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'pa_chime' });
    this.bus.emit('audio:cue', { cue: 'pa_voice' });
    this.bus.emit('rollcall:start', {
      durationMs,
      prompt: getTranslations(this.getLanguage()).director.rollCallPrompt,
    });
    return next;
  }

  resolveRollCallTest(
    outcome: 'silent_dark' | 'moved_or_lit' | 'answered',
    now = Date.now(),
  ): GameStateSnapshot {
    const mapped =
      outcome === 'silent_dark' ? 'dark' : outcome === 'answered' ? 'answered' : 'silent';
    const ledger = MemoryDirector.recordPaResponse(this.state.ledger, mapped);
    const tensionDelta = outcome === 'silent_dark' ? -10 : outcome === 'answered' ? 20 : 14;
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(10, Math.min(98, this.state.tension + tensionDelta)),
      lastHorrorEventAtMs: now,
      ledger,
      updatedAt: now,
    };
    this.setState(next);

    if (outcome !== 'silent_dark') {
      this.bus.emit('audio:cue', { cue: 'blackout' });
      this.bus.emit('lighting:blackout', { durationMs: 380 });
      this.bus.emit('audio:cue', { cue: 'chair_scrape' });
      this.bus.emit('audio:cue', { cue: 'stinger' });
      this.bus.emit('atmosphere:jolt', { intensity: 0.95 });
    }

    const t = getTranslations(this.getLanguage());
    const message =
      outcome === 'silent_dark'
        ? t.director.rollCallSilentDark
        : outcome === 'answered'
          ? t.director.rollCallAnswered
          : t.director.rollCallMovedOrLit;

    this.bus.emit('rollcall:resolved', { outcome, message });
    return next;
  }

  attemptBreakerSequence(
    sequence: readonly string[],
    now = Date.now(),
  ): { solved: boolean; state: GameStateSnapshot } {
    const solved =
      sequence.length === HorrorDirector.BREAKER_SOLUTION.length &&
      sequence.every((val, i) => val === HorrorDirector.BREAKER_SOLUTION[i]);

    if (solved) {
      const ledger = MemoryDirector.recordBreakerSolved(this.state.ledger);
      const nextLayer: 1 | 2 | 3 | 4 | 5 = this.state.layer < 2 ? 2 : this.state.layer;
      const next: GameStateSnapshot = {
        ...this.state,
        layer: nextLayer,
        ledger,
        updatedAt: now,
      };
      this.setState(next);
      this.bus.emit('audio:cue', { cue: 'pa_chime' });
      return { solved: true, state: next };
    }

    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.min(96, this.state.tension + 6),
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'blackout' });
    return { solved: false, state: next };
  }

  openMasterRegister(now = Date.now()): GameStateSnapshot {
    const ledger = MemoryDirector.recordRegisterRead(this.state.ledger);
    const next: GameStateSnapshot = { ...this.state, ledger, updatedAt: now };
    this.setState(next);
    const delta = MemoryDirector.getRoomDelta('attendance_hall', ledger, {
      corridorShifted: true,
      blackoutOccurred: true,
      inBlackout: false,
      lang: this.getLanguage(),
    });
    this.bus.emit('register:open', {
      entries: [...delta.registerLines],
      line21Text: delta.line21Text,
      revealed: true,
      isMasterHall: true,
      hiddenCluesCount: ledger.hiddenCluesFound.length,
      crossedOutName: ledger.crossedOutName,
      alteredMasterRegister: ledger.alteredMasterRegister,
      canRestoreContinuity: EndingDirector.canUnlockContinuity(next),
      isPeriod5Campaign: next.investigation.period >= 5,
    });
    return next;
  }

  onMasterRegisterAction(
    action: 'cross_out' | 'sign_dismissed' | 'mark_present',
    now = Date.now(),
  ): { state: GameStateSnapshot; immediateEnding: boolean } {
    if (
      action === 'sign_dismissed' &&
      !EndingDirector.canUnlockContinuity(this.state) &&
      this.state.ledger.hiddenCluesFound.length < 4 &&
      this.state.ledger.archivalDecadesRead.length < 4
    ) {
      return { state: this.state, immediateEnding: false };
    }

    const ledger = MemoryDirector.recordMasterRegisterAction(this.state.ledger, action);
    const next: GameStateSnapshot = { ...this.state, ledger, updatedAt: now };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: action === 'sign_dismissed' ? 'pa_chime' : 'chalk_scratch' });

    if (action === 'mark_present') {
      const ended = this.triggerEnding(now);
      return { state: ended.state, immediateEnding: true };
    }
    return { state: next, immediateEnding: false };
  }

  triggerEnding(now = Date.now()): { endingId: EndingId; state: GameStateSnapshot } {
    const t = getTranslations(this.getLanguage());

    if (this.state.investigation.period >= 5) {
      const evalRes = EndingDirector.evaluateCampaignEnding(this.state);
      const next: GameStateSnapshot = {
        ...this.state,
        beat: 'CHAPTER_1_END',
        tension: 100,
        updatedAt: now,
      };
      this.setState(next);

      const copy = t.investigation.campaignEndings[evalRes.endingId];
      this.bus.emit('ending:triggered', {
        endingId: evalRes.legacyEndingId,
        title: copy.title,
        subtitle: copy.subtitle,
        epilogue: copy.epilogue,
        badgeLine: copy.badgeLine,
        stats: {
          clues: this.state.ledger.hiddenCluesFound.length,
          loopDepth: this.state.ledger.loopDepth,
          answeredRollCall: this.state.ledger.paResponses.includes('answered'),
        },
        campaignStats: {
          correctPeriods: evalRes.correctPeriods,
          totalPeriods: Math.max(4, evalRes.totalPeriodsCompleted),
          linkedDeductions: evalRes.totalLinkedDeductions,
          evidenceCount: evalRes.totalEvidenceFound,
          variantNote: evalRes.variant === 'scarred' ? copy.scarredNote : copy.cleanNote,
        },
      });
      return { endingId: evalRes.legacyEndingId, state: next };
    }

    const endingId = MemoryDirector.evaluateEnding(this.state.ledger);
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'CHAPTER_1_END',
      tension: 100,
      updatedAt: now,
    };
    this.setState(next);

    const copy = t.endings[endingId];
    this.bus.emit('ending:triggered', {
      endingId,
      title: copy.title,
      subtitle: copy.subtitle,
      epilogue: copy.epilogue,
      badgeLine: t.endings.badgeLine,
      stats: {
        clues: this.state.ledger.hiddenCluesFound.length,
        loopDepth: this.state.ledger.loopDepth,
        answeredRollCall: this.state.ledger.paResponses.includes('answered'),
      },
    });
    return { endingId, state: next };
  }

  /** Guard minor atmospheric scares against violating the silence budget. */
  canTriggerMinorEvent(now: number): boolean {
    return now - this.state.lastHorrorEventAtMs >= HorrorDirector.MIN_MINOR_COOLDOWN_MS;
  }

  recordNarrationPlayed(id: string, now = Date.now()): GameStateSnapshot {
    if (this.state.ledger.playedNarrationIds.includes(id)) return this.state;
    const next: GameStateSnapshot = {
      ...this.state,
      ledger: {
        ...this.state.ledger,
        playedNarrationIds: [...this.state.ledger.playedNarrationIds, id],
      },
      updatedAt: now,
    };
    this.setState(next);
    return next;
  }

  private setInvestigation(inv: InvestigationState, tensionBump = 0, now = Date.now()): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.min(98, this.state.tension + tensionBump),
      investigation: inv,
      updatedAt: now,
    };
    this.setState(next);
    return next;
  }

  queryArchiveRecord(recordId: string, now = Date.now()): GameStateSnapshot {
    const res = IdentitySimulator.queryArchiveRecord(
      this.state.investigation,
      recordId,
      this.getLanguage(),
      now,
    );
    const next = this.setInvestigation(res.state, res.evidenceAdded ? 4 : 0, now);
    if (res.evidenceAdded) {
      this.bus.emit('evidence:added', {
        evidenceId: res.evidenceAdded.id,
        title: res.evidenceAdded.title,
        classification: res.evidenceAdded.classification,
      });
    }
    return next;
  }

  inspectStudentNotebook(npcId: string, now = Date.now()): GameStateSnapshot {
    const res = IdentitySimulator.inspectNotebook(
      this.state.investigation,
      npcId,
      this.getLanguage(),
      now,
    );
    const bump = res.evidenceAdded ? (npcId === 'stu_204_oliver' ? 8 : 3) : 0;
    const next = this.setInvestigation(res.state, bump, now);
    if (res.evidenceAdded) {
      this.bus.emit('evidence:added', {
        evidenceId: res.evidenceAdded.id,
        title: res.evidenceAdded.title,
        classification: res.evidenceAdded.classification,
      });
    }
    return next;
  }

  interrogateNpc(npcId: string, topic: InterrogationTopic, now = Date.now()): InterrogationResult {
    const res = DialogueSystem.askQuestion(
      this.state.investigation,
      npcId,
      topic,
      this.getLanguage(),
      now,
    );
    this.setInvestigation(res.state, res.evidenceAdded ? 4 : 0, now);
    if (res.evidenceAdded) {
      this.bus.emit('evidence:added', {
        evidenceId: res.evidenceAdded.id,
        title: res.evidenceAdded.title,
        classification: res.evidenceAdded.classification,
      });
    }
    return res;
  }

  recordDslrSubjectEvidence(
    subjectNpcId: string,
    photoDataUrl: string,
    now = Date.now(),
  ): { state: GameStateSnapshot; isAnomalous: boolean; title: string | null } {
    const res = IdentitySimulator.recordDslrSubjectEvidence(
      this.state.investigation,
      subjectNpcId,
      photoDataUrl,
      this.getLanguage(),
      now,
    );
    const next = this.setInvestigation(
      res.state,
      res.evidenceAdded ? (res.isAnomalous ? 10 : 3) : 0,
      now,
    );
    if (res.evidenceAdded) {
      this.bus.emit('evidence:added', {
        evidenceId: res.evidenceAdded.id,
        title: res.evidenceAdded.title,
        classification: res.evidenceAdded.classification,
      });
    }
    return {
      state: next,
      isAnomalous: res.isAnomalous,
      title: res.evidenceAdded?.title ?? null,
    };
  }

  markSuspect(npcId: string, mark: SuspectMark, now = Date.now()): GameStateSnapshot {
    const updated = EvidenceManager.setSuspectMark(this.state.investigation, npcId, mark);
    return this.setInvestigation(updated, 0, now);
  }

  linkEvidencePair(
    evidenceIdA: string,
    evidenceIdB: string,
    now = Date.now(),
  ): { state: GameStateSnapshot; result: LinkEvaluationResult } {
    const res = DeductionEngine.linkEvidencePair(
      this.state.investigation,
      evidenceIdA,
      evidenceIdB,
      this.getLanguage(),
      now,
    );

    if (res.result.status === 'contradiction_confirmed' && !res.result.alreadyLinked) {
      const next = this.setInvestigation(res.state, 5, now);
      this.bus.emit('audio:cue', { cue: 'chalk_scratch' });
      this.bus.emit('deduction:linked', {
        deductionId: res.result.deduction.id,
        contradictionId: res.result.deduction.contradictionId,
        subjectId: res.result.deduction.subjectId,
        summary: res.result.summary,
      });
      return { state: next, result: res.result };
    }

    return { state: this.state, result: res.result };
  }

  submitQuarantineVote(npcId: string, now = Date.now()): {
    state: GameStateSnapshot;
    outcome: 'correct_mimic' | 'wrong_innocent';
  } {
    const res = QuarantineSystem.executeQuarantine(
      this.state.investigation,
      npcId,
      this.getLanguage(),
      now,
    );
    const next: GameStateSnapshot = {
      ...this.state,
      layer: Math.max(this.state.layer, 2) as 1 | 2 | 3 | 4 | 5,
      tension: Math.min(92, Math.max(this.state.tension + 15, 62)),
      lastHorrorEventAtMs: now,
      investigation: res.state,
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', {
      cue: res.outcome === 'correct_mimic' ? 'chair_scrape' : 'stinger',
    });
    this.bus.emit('quarantine:submitted', { npcId, outcome: res.outcome });
    this.bus.emit('quarantine:consequence', {
      targetNpcId: npcId,
      outcome: res.outcome,
      alienatedCount: res.consequence.alienatedNpcIds.length,
      spreadTargetId: res.consequence.infectedSpreadTargetId,
    });
    if (res.alteredEvidence) {
      this.bus.emit('evidence:added', {
        evidenceId: res.alteredEvidence.id,
        title: res.alteredEvidence.title,
        classification: res.alteredEvidence.classification,
      });
    }
    if (res.consequence.infectedSpreadTargetId && res.spreadSourceId) {
      this.bus.emit('infection:propagated', {
        sourceNpcId: res.spreadSourceId,
        targetNpcId: res.consequence.infectedSpreadTargetId,
        newLevel: res.spreadNewLevel,
      });
    }
    return { state: next, outcome: res.outcome };
  }

  getEscapeHuntSpeedMultiplier(): number {
    return InfectionDirector.computePeriodPressure(this.state.investigation).huntSpeedMultiplier;
  }

  triggerAdaptiveTampering(now = Date.now()): {
    state: GameStateSnapshot;
    tamperedTargetId: string | null;
    countermeasure: 'corrupt_dslr' | 'tamper_archive' | 'impersonate_witness' | 'rewrite_notebook';
  } {
    const res = SubstituteAI.applyEvidenceTampering(this.state.investigation);
    if (!res.tamperedTargetId) {
      return {
        state: this.state,
        tamperedTargetId: null,
        countermeasure: res.countermeasure,
      };
    }
    const next = this.setInvestigation(res.state, 4, now);
    this.bus.emit('evidence:tampered', {
      targetId: res.tamperedTargetId,
      countermeasure: res.countermeasure,
    });
    return {
      state: next,
      tamperedTargetId: res.tamperedTargetId,
      countermeasure: res.countermeasure,
    };
  }

  primeImpersonator(now = Date.now()): GameStateSnapshot {
    const picked = SubstituteAI.selectImpersonation(this.state.investigation);
    if (!picked) return this.state;
    return this.setInvestigation(
      {
        ...this.state.investigation,
        activeImpersonatorNpcId: picked.npcId,
      },
      0,
      now,
    );
  }

  markStudentVanished(npcId: string, now = Date.now()): GameStateSnapshot {
    const existing = this.state.investigation.npcStates[npcId];
    if (!existing || existing.vanished) return this.state;
    return this.setInvestigation(
      {
        ...this.state.investigation,
        npcStates: {
          ...this.state.investigation.npcStates,
          [npcId]: {
            ...existing,
            vanished: true,
          },
        },
      },
      6,
      now,
    );
  }

  startPeriodEscapeHunt(now = Date.now()): GameStateSnapshot {
    const period = this.state.investigation.period;
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(this.state.tension, 82),
      lastHorrorEventAtMs: now,
      investigation: {
        ...this.state.investigation,
        periodPhase: 'escape_hunt',
      },
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'heartbeat' });
    this.bus.emit('audio:cue', { cue: 'stinger' });
    this.bus.emit('atmosphere:jolt', { intensity: 0.9 });
    this.bus.emit('period:escape_started', {
      period,
      message: getTranslations(this.getLanguage()).investigation.toasts.escapeAlert,
    });
    return next;
  }

  startPeriod1EscapeHunt(now = Date.now()): GameStateSnapshot {
    return this.startPeriodEscapeHunt(now);
  }

  recordEscapeBlackoutReset(now = Date.now()): GameStateSnapshot {
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.min(98, this.state.tension + 8),
      investigation: {
        ...this.state.investigation,
        escapeCaughtCount: this.state.investigation.escapeCaughtCount + 1,
      },
      updatedAt: now,
    };
    this.setState(next);
    return next;
  }

  completePeriodEscape(now = Date.now()): GameStateSnapshot {
    const period = this.state.investigation.period;
    const outcome = this.state.investigation.quarantineOutcome ?? 'wrong_innocent';
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(45, this.state.tension - 20),
      investigation: {
        ...this.state.investigation,
        periodPhase: 'escaped',
      },
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('period:completed', { period, outcome });
    return next;
  }

  completePeriod1Escape(now = Date.now()): GameStateSnapshot {
    return this.completePeriodEscape(now);
  }

  advanceToNextPeriod(now = Date.now()): GameStateSnapshot {
    const nextPeriod = Math.min(5, this.state.investigation.period + 1);
    const advancedInv = CampaignDirector.advanceToPeriod(this.state.investigation, nextPeriod);
    const next: GameStateSnapshot = {
      ...this.state,
      layer: Math.max(
        this.state.layer,
        nextPeriod >= 5 ? 5 : nextPeriod >= 4 ? 4 : nextPeriod >= 3 ? 3 : 2,
      ) as 1 | 2 | 3 | 4 | 5,
      tension: nextPeriod >= 5 ? 78 : nextPeriod >= 4 ? 42 : nextPeriod >= 3 ? 34 : 28,
      investigation: advancedInv,
      updatedAt: now,
    };
    this.setState(next);
    if (nextPeriod >= 3) {
      this.primeImpersonator(now);
      this.triggerAdaptiveTampering(now);
    }
    const title = getTranslations(this.getLanguage()).investigation.labels.debriefTitleForPeriod(nextPeriod);
    this.bus.emit('period:advanced', { period: nextPeriod, title });
    return this.state;
  }

  getCharacterDisplayName(npcId: string): string {
    return getCharacterProfile(npcId)?.name ?? npcId;
  }

  triggerShoulderGrabEvent(now = Date.now(), force = false): boolean {
    if (!force) {
      if (this.state.ledger.shoulderGrabCount >= HorrorDirector.MAX_SHOULDER_GRABS) {
        return false;
      }
      if (
        this.lastShoulderGrabAtMs > 0 &&
        now - this.lastShoulderGrabAtMs < HorrorDirector.SHOULDER_GRAB_COOLDOWN_MS
      ) {
        return false;
      }
    }
    this.lastShoulderGrabAtMs = now;
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(this.state.tension, 90),
      lastHorrorEventAtMs: now,
      ledger: {
        ...this.state.ledger,
        shoulderGrabTriggered: true,
        shoulderGrabCount: this.state.ledger.shoulderGrabCount + 1,
      },
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'shoulder_grab' });
    this.bus.emit('atmosphere:jolt', { intensity: 0.6 });
    this.bus.emit('shoulder:grab', { durationMs: 2550 });
    return true;
  }
}

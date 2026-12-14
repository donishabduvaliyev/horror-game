/** Deterministic Chapter I pacing director: enforces silence intervals, triggers PA call, sighting, blackout, and reveal. */
import type { EventBus } from '../core/EventBus.ts';
import type { Chapter1Beat, EndingId, GameStateSnapshot, RoomId, ShotTargetId } from '../core/GameState.ts';
import { MemoryDirector } from './MemoryDirector.ts';

export class HorrorDirector {
  static readonly MIN_MINOR_COOLDOWN_MS = 12_000;
  static readonly BREAKER_SOLUTION: readonly string[] = ['204', '205', '206'];

  private readonly bus: EventBus;
  private state: GameStateSnapshot;

  constructor(bus: EventBus, initialState: GameStateSnapshot) {
    this.bus = bus;
    this.state = initialState;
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
      text: 'Final bell. All remaining students report to homeroom two-zero-four for last attendance.',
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
    this.bus.emit('chapter:end', {
      title: 'THE LAST ATTENDANCE',
      subtitle: 'END OF CHAPTER I',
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
      prompt: 'Final bell. Homeroom check... Mercer, Daniel?',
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

    const message =
      outcome === 'silent_dark'
        ? 'The PA speaker clicks dead. Staying still in the dark saved you.'
        : outcome === 'answered'
          ? 'You answered when your name was called. Something in the hall just marked you PRESENT.'
          : 'You moved or left your flashlight on — something heard you in the corridor.';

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
    });
    this.bus.emit('register:open', {
      entries: [...delta.registerLines],
      line21Text: delta.line21Text,
      revealed: true,
      isMasterHall: true,
      hiddenCluesCount: ledger.hiddenCluesFound.length,
      crossedOutName: ledger.crossedOutName,
      alteredMasterRegister: ledger.alteredMasterRegister,
    });
    return next;
  }

  onMasterRegisterAction(
    action: 'cross_out' | 'sign_dismissed' | 'mark_present',
    now = Date.now(),
  ): { state: GameStateSnapshot; immediateEnding: boolean } {
    if (
      action === 'sign_dismissed' &&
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
    const endingId = MemoryDirector.evaluateEnding(this.state.ledger);
    const next: GameStateSnapshot = {
      ...this.state,
      beat: 'CHAPTER_1_END',
      tension: 100,
      updatedAt: now,
    };
    this.setState(next);

    const copyMap: Record<
      EndingId,
      { title: string; subtitle: string; epilogue: string }
    > = {
      A_DISMISSED: {
        title: 'DISMISSED',
        subtitle: 'ENDING A OF 3 · ESCAPE',
        epilogue:
          'You push through into cold rain, sure you beat the building—until you wipe your brow and see fresh white chalk dust on your fingertips. Your phone shows zero service since Nov 14, 1994, Martin Halstead’s text is gone, and inside your final Attendance Hall photo, the figure at the blackboard is you—meaning someone else was sitting in Seat 21 holding your camera.',
      },
      B_PRESENT: {
        title: 'PRESENT',
        subtitle: 'ENDING B OF 3 · ASSIMILATED',
        epilogue:
          'The dismissal bell rings once. You sit down at Desk 21 only to realize you already know every name in the register by heart—including your own handwriting beside them. Down the hall, a door opens, footsteps walk away into the rain, and tomorrow another car will park outside the gate.',
      },
      C_NEW_TEACHER: {
        title: 'THE NEW TEACHER',
        subtitle: 'ENDING C OF 3 · CYCLE BROKEN',
        epilogue:
          'Writing "DISMISSED" on the teacher line freezes the entire building. When you step out into the night street, your keys scrape a laminated card beside your wallet—your own 1994 staff badge—and a whisper answers from the dark empty seat behind the wheel: "Class is dismissed, Mr. Mercer."',
      },
    };

    const copy = copyMap[endingId];
    this.bus.emit('ending:triggered', {
      endingId,
      title: copy.title,
      subtitle: copy.subtitle,
      epilogue: copy.epilogue,
      badgeLine: 'ALDERBROOK NO. 14 · STAFF ID: D. MERCER — SUBSTITUTE INSTRUCTOR (NOV 14, 1994)',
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

  triggerShoulderGrabEvent(now = Date.now(), force = false): boolean {
    if (this.state.ledger.shoulderGrabTriggered && !force) return false;
    const next: GameStateSnapshot = {
      ...this.state,
      tension: Math.max(this.state.tension, 90),
      lastHorrorEventAtMs: now,
      ledger: { ...this.state.ledger, shoulderGrabTriggered: true },
      updatedAt: now,
    };
    this.setState(next);
    this.bus.emit('audio:cue', { cue: 'shoulder_grab' });
    this.bus.emit('atmosphere:jolt', { intensity: 0.6 });
    this.bus.emit('shoulder:grab', { durationMs: 2450 });
    return true;
  }
}

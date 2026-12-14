/** Deterministic Chapter I pacing director: enforces silence intervals, triggers PA call, sighting, blackout, and reveal. */
import type { EventBus } from '../core/EventBus.ts';
import type { Chapter1Beat, GameStateSnapshot, RoomId, ShotTargetId } from '../core/GameState.ts';
import { MemoryDirector } from './MemoryDirector.ts';

export class HorrorDirector {
  static readonly MIN_MINOR_COOLDOWN_MS = 12_000;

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

  /** Guard minor atmospheric scares against violating the silence budget. */
  canTriggerMinorEvent(now: number): boolean {
    return now - this.state.lastHorrorEventAtMs >= HorrorDirector.MIN_MINOR_COOLDOWN_MS;
  }
}

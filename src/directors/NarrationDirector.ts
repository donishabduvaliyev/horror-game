/** Predatory unreliable narrator director: calm trust-building guidance (Stage 1) -> psychological cracks (Stage 2) -> gaslighting & dual-voice psychosis (Stage 3) -> mask off (Stage 4), plus distant children echo gating. */
import type { EventBus } from '../core/EventBus.ts';
import type { GameStateSnapshot, RoomId } from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

export type NarrationStage = 1 | 2 | 3 | 4;

export interface NarrationLineSpec {
  readonly id: string;
  readonly stage: NarrationStage;
  readonly text: string;
  readonly durationMs: number;
  readonly durationMsUz?: number;
  readonly binauralPan?: number;
  readonly dualVoiceEcho?: boolean;
  readonly priority?: boolean;
}

export const NARRATION_LINES: Readonly<Record<string, NarrationLineSpec>> = {
  nar_01_apartment: {
    id: 'nar_01_apartment',
    stage: 1,
    text: 'Just a routine survey before sunrise, Daniel. Keys and camera are on the desk—nothing to hurry for.',
    durationMs: 7800,
    durationMsUz: 9400,
    binauralPan: 0,
  },
  nar_02_gate: {
    id: 'nar_02_gate',
    stage: 1,
    text: 'Alderbrook closed November fourteenth, nineteen ninety-four. Look close—someone left a second-floor light burning for you.',
    durationMs: 9700,
    durationMsUz: 12000,
    binauralPan: 0,
  },
  nar_03_reception: {
    id: 'nar_03_reception',
    stage: 1,
    text: 'Twenty desks on the charter, yet they kept buying chalk after closing day. Check the ledger if you want, then head down the main corridor.',
    durationMs: 8800,
    durationMsUz: 11600,
    binauralPan: -0.08,
  },
  nar_04_corridor_first: {
    id: 'nar_04_corridor_first',
    stage: 1,
    text: 'Straight ahead to Classroom two-zero-four. Notice how warm the air still feels—as if the bell only rang a minute ago.',
    durationMs: 9300,
    durationMsUz: 12400,
    binauralPan: 0.1,
  },
  nar_05_room204_entry: {
    id: 'nar_05_room204_entry',
    stage: 2,
    text: 'Count the desks before you raise your lens, Daniel. Twenty for the roll… tell me if you notice why there is one spare chair.',
    durationMs: 8800,
    durationMsUz: 11500,
    binauralPan: -0.18,
  },
  nar_06_chair_anomaly: {
    id: 'nar_06_chair_anomaly',
    stage: 2,
    text: 'You turned around and it was gone. Still sure your camera is only showing things inside the room?',
    durationMs: 8300,
    durationMsUz: 11800,
    binauralPan: 0.25,
    priority: true,
  },
  nar_07_corridor_shifted: {
    id: 'nar_07_corridor_shifted',
    stage: 2,
    text: 'Funny how hallways stretch when you look away. Two-zero-five and two-zero-six were not locked yesterday—go see who sits there.',
    durationMs: 10000,
    durationMsUz: 13200,
    binauralPan: -0.22,
  },
  nar_08_hesitation: {
    id: 'nar_08_hesitation',
    stage: 2,
    text: 'Why did you stop walking? We can both hear the footsteps behind that door… unless you would rather stay here in the dark.',
    durationMs: 8500,
    durationMsUz: 11000,
    binauralPan: 0.35,
  },
  nar_09_room205_peek: {
    id: 'nar_09_room205_peek',
    stage: 2,
    text: 'Relax—that was only your reflection in the observation glass. Did it take a little too long to step out of frame?',
    durationMs: 9500,
    durationMsUz: 11600,
    binauralPan: -0.35,
    priority: true,
  },
  nar_10_exit_lie: {
    id: 'nar_10_exit_lie',
    stage: 3,
    text: 'You have enough photographs for Halcyon. Turn back toward Reception right now—the front courtyard doors are open. I promise.',
    durationMs: 9300,
    durationMsUz: 10300,
    binauralPan: -0.45,
    dualVoiceEcho: true,
  },
  nar_11_exit_mock: {
    id: 'nar_11_exit_mock',
    stage: 3,
    text: 'Oh, Daniel… you really believed the street was still outside that glass. Why did you think anyone leaves before the bell?',
    durationMs: 10300,
    durationMsUz: 13700,
    binauralPan: 0.5,
    dualVoiceEcho: true,
    priority: true,
  },
  nar_12_infinite_wing: {
    id: 'nar_12_infinite_wing',
    stage: 3,
    text: 'North if it looks normal, south when it lies—read carefully. Three right turns to wake up… though I so enjoy watching you circle.',
    durationMs: 11800,
    durationMsUz: 15200,
    binauralPan: -0.5,
    dualVoiceEcho: true,
  },
  nar_13_loop_reset: {
    id: 'nar_13_loop_reset',
    stage: 3,
    text: 'Wrong door. Did you forget what you saw five steps ago, or are you starting to remember why you came back here every night?',
    durationMs: 9600,
    durationMsUz: 11200,
    binauralPan: 0.55,
    dualVoiceEcho: true,
    priority: true,
  },
  nar_14_pre_grab: {
    id: 'nar_14_pre_grab',
    stage: 4,
    text: "Don't turn around, Daniel… I'm standing right behind you. Just stand still and let me mark you present.",
    durationMs: 9600,
    durationMsUz: 11600,
    binauralPan: -0.78,
    dualVoiceEcho: true,
    priority: true,
  },
  nar_15_hall_entry: {
    id: 'nar_15_hall_entry',
    stage: 4,
    text: 'Twenty-one desks waiting in the dark. Look at your jacket cuff, Daniel—white chalk dust. I never had to look far to find you.',
    durationMs: 10400,
    durationMsUz: 14400,
    binauralPan: 0.2,
    dualVoiceEcho: true,
    priority: true,
  },
  nar_16_register_final: {
    id: 'nar_16_register_final',
    stage: 4,
    text: 'There is the ledger. Cross your own name out and walk into the rain… or take seat twenty-one and stop pretending you ever went home.',
    durationMs: 11000,
    durationMsUz: 13100,
    binauralPan: -0.25,
    dualVoiceEcho: true,
    priority: true,
  },
};

export class NarrationDirector {
  private readonly bus: EventBus;
  private readonly getLanguage: () => Language;
  private readonly playedIds = new Set<string>();
  private lastPlayedAtMs = -Infinity;
  private activeUntilMs = -Infinity;
  private pending: {
    readonly id: string;
    readonly requiredRoomId: RoomId | null;
    readonly queuedAtMs: number;
  } | null = null;
  private readonly minGapMs = 11_000;

  constructor(bus: EventBus, getLanguage: () => Language = () => 'en') {
    this.bus = bus;
    this.getLanguage = getLanguage;
  }

  reset(): void {
    this.playedIds.clear();
    this.lastPlayedAtMs = -Infinity;
    this.activeUntilMs = -Infinity;
    this.pending = null;
    this.bus.emit('narration:clear', {});
  }

  hydratePlayed(ids: readonly string[]): void {
    this.playedIds.clear();
    for (const id of ids) {
      if (NARRATION_LINES[id]) {
        this.playedIds.add(id);
      }
    }
    this.lastPlayedAtMs = -Infinity;
    this.activeUntilMs = -Infinity;
    this.pending = null;
  }

  getPlayedIds(): string[] {
    return [...this.playedIds];
  }

  clearPending(): void {
    this.pending = null;
  }

  hasPlayed(id: string): boolean {
    return this.playedIds.has(id);
  }

  trigger(
    id: string,
    nowMs = Date.now(),
    requiredRoomId: RoomId | null = null,
  ): boolean {
    const spec = NARRATION_LINES[id];
    if (!spec || this.playedIds.has(id)) return false;

    const busy = nowMs < this.activeUntilMs;
    if (!spec.priority && (busy || nowMs - this.lastPlayedAtMs < this.minGapMs)) {
      this.pending = { id, requiredRoomId, queuedAtMs: nowMs };
      return false;
    }

    if (spec.priority) {
      this.pending = null;
    }

    const lang = this.getLanguage();
    const localizedText = getTranslations(lang).narration[spec.id] ?? spec.text;
    const durationMs =
      lang === 'uz' ? (spec.durationMsUz ?? spec.durationMs) : spec.durationMs;
    const audioUrl =
      lang === 'uz'
        ? `/assets/audio/narration/uz/${spec.id}`
        : `/assets/audio/narration/${spec.id}`;

    this.playedIds.add(id);
    this.lastPlayedAtMs = nowMs;
    this.activeUntilMs = nowMs + durationMs;
    this.bus.emit('narration:play', {
      id: spec.id,
      text: localizedText,
      stage: spec.stage,
      audioUrl,
      durationMs,
      binauralPan: spec.binauralPan,
      dualVoiceEcho: spec.dualVoiceEcho,
    });
    return true;
  }

  /**
   * Flush a queued non-priority narration once the active clip completes,
   * ONLY if the player is still inside the room that triggered it (prevents out-of-context lines).
   */
  tick(currentRoom: RoomId, nowMs = Date.now()): boolean {
    if (!this.pending) return false;
    if (nowMs - this.pending.queuedAtMs > 12_000) {
      this.pending = null;
      return false;
    }
    if (this.pending.requiredRoomId !== null && this.pending.requiredRoomId !== currentRoom) {
      this.pending = null;
      return false;
    }
    if (nowMs < this.activeUntilMs + 600) {
      return false;
    }
    const next = this.pending;
    this.pending = null;
    // Allow queued line to fire cleanly right after the previous voice finishes
    this.lastPlayedAtMs = Math.min(this.lastPlayedAtMs, nowMs - this.minGapMs);
    return this.trigger(next.id, nowMs, next.requiredRoomId);
  }

  onRoomEntered(
    roomId: RoomId,
    fromDoorId: string | null,
    state: GameStateSnapshot,
    nowMs = Date.now(),
  ): boolean {
    if (this.pending && this.pending.requiredRoomId !== null && this.pending.requiredRoomId !== roomId) {
      this.pending = null;
    }
    if (
      roomId === 'main_corridor' &&
      fromDoorId === 'reception_exit_door' &&
      state.layer >= 2
    ) {
      return this.trigger('nar_11_exit_mock', nowMs, roomId);
    }
    if (roomId === 'apartment') {
      return this.trigger('nar_01_apartment', nowMs, roomId);
    }
    if (roomId === 'gate_entrance') {
      return this.trigger('nar_02_gate', nowMs, roomId);
    }
    if (roomId === 'reception') {
      return this.trigger('nar_03_reception', nowMs, roomId);
    }
    if (roomId === 'classroom_204') {
      return this.trigger('nar_05_room204_entry', nowMs, roomId);
    }
    if (roomId === 'infinite_corridor') {
      // Avoid overriding wrong-turn mockery immediately when inf_north_door/inf_south_door looped
      if (this.pending?.id === 'nar_13_loop_reset') return false;
      return this.trigger('nar_12_infinite_wing', nowMs, roomId);
    }
    if (roomId === 'attendance_hall') {
      return this.trigger('nar_15_hall_entry', nowMs, roomId);
    }
    if (roomId === 'main_corridor') {
      if (state.layer === 1 && !this.hasPlayed('nar_04_corridor_first')) {
        return this.trigger('nar_04_corridor_first', nowMs, roomId);
      }
      if (state.layer >= 2 && state.ledger.visitedRooms.includes('classroom_204')) {
        if (!this.hasPlayed('nar_07_corridor_shifted')) {
          return this.trigger('nar_07_corridor_shifted', nowMs, roomId);
        }
        if (state.tension >= 52 && !this.hasPlayed('nar_10_exit_lie')) {
          return this.trigger('nar_10_exit_lie', nowMs, roomId);
        }
      }
    }
    return false;
  }

  onPhotoAnomalyInspected(nowMs = Date.now()): boolean {
    return this.trigger('nar_06_chair_anomaly', nowMs);
  }

  onWindowPeekVanished(nowMs = Date.now()): boolean {
    return this.trigger('nar_09_room205_peek', nowMs);
  }

  onLoopReset(nowMs = Date.now()): boolean {
    return this.trigger('nar_13_loop_reset', nowMs);
  }

  onShoulderGrab(nowMs = Date.now()): boolean {
    return this.trigger('nar_14_pre_grab', nowMs);
  }

  onMasterRegisterOpened(nowMs = Date.now()): boolean {
    return this.trigger('nar_16_register_final', nowMs);
  }

  onIdleCheck(roomId: RoomId, idleMs: number, nowMs = Date.now()): boolean {
    if (roomId === 'apartment' || roomId === 'gate_entrance') return false;
    if (idleMs < 22_000) return false;
    return this.trigger('nar_08_hesitation', nowMs, roomId);
  }

  /**
   * Decide whether a distant children's laugh or scream echo should fire in the background.
   * Disabled in apartment & courtyard, gated behind uneasy silence cooldowns.
   */
  static shouldTriggerChildEcho(
    roomId: RoomId,
    tension: number,
    layer: number,
    nowMs: number,
    lastEchoAtMs: number,
    roll: number,
  ): 'child_laugh' | 'child_scream' | null {
    if (roomId === 'apartment' || roomId === 'gate_entrance') return null;
    if (tension < 18) return null;

    const minCooldownMs = layer >= 3 || roomId === 'infinite_corridor' ? 24_000 : 32_000;
    if (nowMs - lastEchoAtMs < minCooldownMs) return null;

    if (tension >= 50 || layer >= 3) {
      if (roll < 0.25) return 'child_scream';
      if (roll < 0.7) return 'child_laugh';
      return null;
    }

    return roll < 0.45 ? 'child_laugh' : null;
  }
}

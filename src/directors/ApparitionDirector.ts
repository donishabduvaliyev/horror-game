/**
 * Unpredictable psychological hallucination & jumpscare encounter director.
 * Replaces static corridor/room stands with finite-lifespan apparitions that emerge,
 * animate (`HallucinationStare`, `DoorwayPeek`, `CorridorLunge`), react to player gaze/proximity,
 * and flicker/dissolve away—mixing ~40% dead-silent apparitions with ~60% horror-audio-synced encounters.
 */
import type { EventBus, GameEventMap } from '../core/EventBus.ts';
import type { GameStateSnapshot, RoomId } from '../core/GameState.ts';

export type ApparitionMode = 'lunge_fakeout' | 'doorway_peek' | 'corner_stare';
export type ApparitionPhase = 'hidden' | 'emerging' | 'lurking' | 'reacting' | 'vanishing';

export interface HallucinationAnchor {
  readonly id?: string;
  readonly position: readonly [number, number, number];
  readonly yaw: number;
  readonly allowedModes: readonly ApparitionMode[];
  readonly recoilOffset?: readonly [number, number, number];
}

export interface ApparitionFrameOutput {
  readonly visible: boolean;
  readonly phase: ApparitionPhase;
  readonly mode: ApparitionMode | null;
  readonly opacity: number;
  readonly clip: 'idle' | 'stare' | 'peek' | 'lunge';
  readonly position: readonly [number, number, number];
  readonly yaw: number;
  readonly rootOffset: readonly [number, number, number];
  readonly lampDimMultiplier: number;
  readonly facePlayer: boolean;
}

type AudioCue = GameEventMap['audio:cue']['cue'];

interface ActiveEncounter {
  readonly anchor: HallucinationAnchor;
  readonly mode: ApparitionMode;
  readonly silent: boolean;
  readonly phaseDuration: {
    emergingMs: number;
    lurkingMs: number;
    reactingMs: number;
    vanishingMs: number;
  };
  phase: Exclude<ApparitionPhase, 'hidden'>;
  phaseStartedAtMs: number;
  hasBeenSpotted: boolean;
  triggeredBurstOnReact: boolean;
}

const EXCLUDED_ROOMS: ReadonlySet<RoomId> = new Set([
  'apartment',
  'gate_entrance',
  'attendance_hall',
  'night_shift_hub',
]);

export class ApparitionDirector {
  private readonly bus: EventBus;
  private currentRoom: RoomId = 'apartment';
  private anchors: readonly HallucinationAnchor[] = [];
  private roomEnteredAtMs = 0;
  private nextEligibleAtMs = Infinity;
  private lastAnchorIdx = -1;
  private active: ActiveEncounter | null = null;
  private pendingForcedPaLunge = false;

  constructor(bus: EventBus) {
    this.bus = bus;
  }

  reset(): void {
    this.active = null;
    this.anchors = [];
    this.lastAnchorIdx = -1;
    this.pendingForcedPaLunge = false;
    this.nextEligibleAtMs = Infinity;
  }

  isActive(): boolean {
    return this.active !== null;
  }

  onRoomEntered(
    roomId: RoomId,
    anchors: readonly HallucinationAnchor[],
    state: GameStateSnapshot,
    nowMs: number,
    roll = Math.random(),
  ): void {
    this.currentRoom = roomId;
    this.anchors = anchors;
    this.active = null;
    this.lastAnchorIdx = -1;
    this.roomEnteredAtMs = nowMs;

    if (EXCLUDED_ROOMS.has(roomId) || anchors.length === 0) {
      this.nextEligibleAtMs = Infinity;
      this.pendingForcedPaLunge = false;
      return;
    }

    // Immediate dramatic corridor sighting if entering PA_ANNOUNCEMENT state
    if (roomId === 'main_corridor' && state.beat === 'PA_ANNOUNCEMENT') {
      this.pendingForcedPaLunge = true;
      this.nextEligibleAtMs = nowMs + 450;
      return;
    }

    // Act I calm baseline: keep reception & corridor subtle before classroom 204 anomaly unless high tension
    const hasTension = state.layer >= 2 || state.tension >= 24;
    if (!hasTension) {
      this.nextEligibleAtMs = Infinity;
      return;
    }

    const settleDelayMs = 2000 + Math.round(roll * 2600); // 2.0s – 4.6s unpredictable room settle
    this.nextEligibleAtMs = nowMs + settleDelayMs;
  }

  /** Force a PA-announcement lunge encounter immediately inside the current room (e.g., main_corridor). */
  triggerPaLungeEncounter(nowMs: number, roll = Math.random()): boolean {
    if (this.anchors.length === 0 || EXCLUDED_ROOMS.has(this.currentRoom)) return false;
    const lungeIdx = this.anchors.findIndex((a) => a.allowedModes.includes('lunge_fakeout'));
    const chosenIdx = lungeIdx >= 0 ? lungeIdx : 0;
    this.startEncounter(chosenIdx, 'lunge_fakeout', false, nowMs, roll);
    return true;
  }

  cancel(): void {
    this.active = null;
  }

  private startEncounter(
    anchorIdx: number,
    mode: ApparitionMode,
    silent: boolean,
    nowMs: number,
    roll: number,
  ): void {
    const anchor = this.anchors[anchorIdx]!;
    this.lastAnchorIdx = anchorIdx;
    const lurkingMs =
      mode === 'lunge_fakeout'
        ? 1400 + Math.round(roll * 1200)
        : mode === 'doorway_peek'
          ? 1200 + Math.round(roll * 1100)
          : 1800 + Math.round(roll * 1400);

    const reactingMs =
      mode === 'lunge_fakeout' ? 780 : mode === 'doorway_peek' ? 720 : 860;

    this.active = {
      anchor,
      mode,
      silent,
      phaseDuration: {
        emergingMs: 240,
        lurkingMs,
        reactingMs,
        vanishingMs: 220,
      },
      phase: 'emerging',
      phaseStartedAtMs: nowMs,
      hasBeenSpotted: false,
      triggeredBurstOnReact: false,
    };

    // Hallucination pulse & optional emerge audio cue (~40% dead-silent for psychological doubt)
    this.bus.emit('hallucination:pulse', {
      intensity: silent ? 0.55 : 0.72,
      durationMs: 240,
      silent,
    });

    if (!silent) {
      const emergeCue: AudioCue =
        mode === 'doorway_peek'
          ? 'chalk_scratch'
          : roll < 0.35
            ? 'substitute_breath'
            : roll < 0.65
              ? 'chair_scrape'
              : 'stinger';
      this.bus.emit('audio:cue', { cue: emergeCue });
    }
  }

  private pickNextCooldownMs(state: GameStateSnapshot, roll: number): number {
    const tensionScale = Math.max(0, (state.tension - 25) / 75);
    const minMs = 26_000 - tensionScale * 8_000; // 26s down to 18s at peak dread
    const maxMs = 40_000 - tensionScale * 10_000; // 40s down to 30s
    return Math.round(minMs + roll * (maxMs - minMs));
  }

  update(params: {
    nowMs: number;
    state: GameStateSnapshot;
    playerPos: { x: number; z: number };
    playerFwd: { x: number; z: number };
    blocked: boolean;
    roll?: number;
  }): ApparitionFrameOutput {
    const { nowMs, state, playerPos, playerFwd, blocked } = params;
    const roll = params.roll ?? Math.random();

    if (blocked || EXCLUDED_ROOMS.has(this.currentRoom) || this.anchors.length === 0) {
      if (this.active) this.active = null;
      return {
        visible: false,
        phase: 'hidden',
        mode: null,
        opacity: 1,
        clip: 'idle',
        position: [0, 0, 0],
        yaw: 0,
        rootOffset: [0, 0, 0],
        lampDimMultiplier: 1,
        facePlayer: false,
      };
    }

    // Spawn a new unpredictable encounter when eligible
    if (!this.active) {
      if (
        (this.pendingForcedPaLunge || state.layer >= 2 || state.tension >= 24) &&
        nowMs >= this.nextEligibleAtMs &&
        nowMs - this.roomEnteredAtMs >= 400
      ) {
        if (this.pendingForcedPaLunge) {
          this.pendingForcedPaLunge = false;
          // Pick the anchor farthest from player so PA lunge appears down the hall in front of them
          let bestIdx = 0;
          let bestDist = -1;
          this.anchors.forEach((a, i) => {
            if (!a.allowedModes.includes('lunge_fakeout')) return;
            const d = Math.hypot(a.position[0] - playerPos.x, a.position[2] - playerPos.z);
            if (d > bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          });
          this.startEncounter(bestIdx, 'lunge_fakeout', false, nowMs, roll);
        } else {
          // Filter anchors at least 3.2m away from player so Substitute never pops on top of camera
          const eligible = this.anchors
            .map((a, i) => ({
              anchor: a,
              idx: i,
              dist: Math.hypot(a.position[0] - playerPos.x, a.position[2] - playerPos.z),
            }))
            .filter((entry) => entry.dist >= 3.2);
          const pool =
            eligible.length > 0
              ? eligible
              : this.anchors.map((a, i) => ({ anchor: a, idx: i, dist: 5 }));
          let pick = pool[Math.floor(roll * pool.length) % pool.length]!;
          if (pool.length > 1 && pick.idx === this.lastAnchorIdx) {
            pick = pool[(pool.indexOf(pick) + 1) % pool.length]!;
          }
          const modeRoll = (roll * 7.13) % 1;
          const mode =
            pick.anchor.allowedModes[Math.floor(modeRoll * pick.anchor.allowedModes.length)]!;
          // ~40% completely silent hallucinations
          const silent = ((roll * 13.37) % 1) < 0.4;
          this.startEncounter(pick.idx, mode, silent, nowMs, roll);
        }
      }

      if (!this.active) {
        return {
          visible: false,
          phase: 'hidden',
          mode: null,
          opacity: 1,
          clip: 'idle',
          position: [0, 0, 0],
          yaw: 0,
          rootOffset: [0, 0, 0],
          lampDimMultiplier: 1,
          facePlayer: false,
        };
      }
    }

    const enc = this.active;
    let elapsed = nowMs - enc.phaseStartedAtMs;
    const dx = enc.anchor.position[0] - playerPos.x;
    const dz = enc.anchor.position[2] - playerPos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const dot = (playerFwd.x * dx + playerFwd.z * dz) / dist;
    const playerLooking = dist < 26 && dot > 0.72;
    if (playerLooking) {
      enc.hasBeenSpotted = true;
    }

    if (enc.phase === 'emerging') {
      if (elapsed >= enc.phaseDuration.emergingMs) {
        enc.phase = 'lurking';
        enc.phaseStartedAtMs = nowMs;
        elapsed = 0;
      } else {
        const t = Math.min(1, elapsed / enc.phaseDuration.emergingMs);
        return {
          visible: true,
          phase: 'emerging',
          mode: enc.mode,
          opacity: 0.15 + t * 0.85,
          clip: enc.mode === 'doorway_peek' ? 'peek' : 'stare',
          position: enc.anchor.position,
          yaw: enc.anchor.yaw,
          rootOffset: [0, 0, 0],
          lampDimMultiplier: 0.76 - 0.18 * Math.sin(t * Math.PI),
          facePlayer: enc.mode !== 'doorway_peek',
        };
      }
    }

    if (enc.phase === 'lurking') {
      const triggerDist = enc.mode === 'lunge_fakeout' ? 7.6 : enc.mode === 'doorway_peek' ? 5.8 : 4.5;
      const shouldReact =
        elapsed >= enc.phaseDuration.lurkingMs ||
        dist < triggerDist ||
        (enc.mode === 'lunge_fakeout' && playerLooking && elapsed >= 520) ||
        (enc.mode === 'doorway_peek' && playerLooking && elapsed >= 750) ||
        (enc.mode === 'corner_stare' && enc.hasBeenSpotted && !playerLooking && elapsed >= 900);

      if (shouldReact) {
        enc.phase = 'reacting';
        enc.phaseStartedAtMs = nowMs;
        elapsed = 0;
        if (!enc.silent && !enc.triggeredBurstOnReact) {
          enc.triggeredBurstOnReact = true;
          if (enc.mode === 'lunge_fakeout') {
            this.bus.emit('audio:cue', { cue: 'substitute_rasp' });
            this.bus.emit('audio:cue', { cue: 'heartbeat' });
            this.bus.emit('atmosphere:jolt', { intensity: 0.82 });
          } else if (enc.mode === 'doorway_peek') {
            this.bus.emit('audio:cue', { cue: 'stinger' });
            this.bus.emit('atmosphere:jolt', { intensity: 0.55 });
          } else {
            this.bus.emit('audio:cue', { cue: roll < 0.45 ? 'child_laugh' : 'heartbeat' });
            this.bus.emit('atmosphere:jolt', { intensity: 0.45 });
          }
        }
      } else {
        return {
          visible: true,
          phase: 'lurking',
          mode: enc.mode,
          opacity: 1,
          clip: enc.mode === 'doorway_peek' ? 'peek' : 'stare',
          position: enc.anchor.position,
          yaw: enc.anchor.yaw,
          rootOffset: [0, 0, 0],
          lampDimMultiplier: enc.mode === 'lunge_fakeout' ? 0.72 : 0.84,
          facePlayer: enc.mode !== 'doorway_peek',
        };
      }
    }

    if (enc.phase === 'reacting') {
      if (elapsed >= enc.phaseDuration.reactingMs) {
        enc.phase = 'vanishing';
        enc.phaseStartedAtMs = nowMs;
        elapsed = 0;
        this.bus.emit('hallucination:pulse', {
          intensity: enc.mode === 'lunge_fakeout' ? 1.0 : 0.68,
          durationMs: 260,
          silent: enc.silent,
        });
      } else {
        const u = Math.min(1, elapsed / enc.phaseDuration.reactingMs);
        const ease = u * u * (3 - 2 * u);
        let rootOffset: readonly [number, number, number] = [0, 0, 0];
        let clip: 'idle' | 'stare' | 'peek' | 'lunge' = 'stare';
        let dim = 0.78;

        if (enc.mode === 'lunge_fakeout') {
          clip = 'lunge';
          rootOffset = [0, 0, -2.25 * ease];
          dim = u > 0.72 ? 0.22 : 0.58;
        } else if (enc.mode === 'doorway_peek') {
          clip = 'peek';
          const rx = enc.anchor.recoilOffset?.[0] ?? 0;
          const ry = enc.anchor.recoilOffset?.[1] ?? 0;
          const rz = enc.anchor.recoilOffset?.[2] ?? 0.65;
          rootOffset = [rx * ease, ry * ease, rz * ease];
        } else {
          clip = 'stare';
          rootOffset = [0, 0, -0.35 * ease];
          dim = u > 0.75 ? 0.3 : 0.75;
        }

        return {
          visible: true,
          phase: 'reacting',
          mode: enc.mode,
          opacity: 1,
          clip,
          position: enc.anchor.position,
          yaw: enc.anchor.yaw,
          rootOffset,
          lampDimMultiplier: dim,
          facePlayer: enc.mode !== 'doorway_peek',
        };
      }
    }

    // phase === 'vanishing'
    const vt = Math.min(1, elapsed / enc.phaseDuration.vanishingMs);
    const keepLastOffset: readonly [number, number, number] =
      enc.mode === 'lunge_fakeout'
        ? [0, 0, -2.25]
        : enc.mode === 'doorway_peek'
          ? enc.anchor.recoilOffset ?? [0, 0, 0.65]
          : [0, 0, -0.35];

    if (elapsed >= enc.phaseDuration.vanishingMs) {
      this.active = null;
      this.nextEligibleAtMs = nowMs + this.pickNextCooldownMs(state, roll);
      return {
        visible: false,
        phase: 'hidden',
        mode: null,
        opacity: 1,
        clip: 'idle',
        position: [0, 0, 0],
        yaw: 0,
        rootOffset: [0, 0, 0],
        lampDimMultiplier: 1,
        facePlayer: false,
      };
    }

    return {
      visible: true,
      phase: 'vanishing',
      mode: enc.mode,
      opacity: Math.max(0, 1 - vt),
      clip: enc.mode === 'lunge_fakeout' ? 'lunge' : enc.mode === 'doorway_peek' ? 'peek' : 'stare',
      position: enc.anchor.position,
      yaw: enc.anchor.yaw,
      rootOffset: keepLastOffset,
      lampDimMultiplier: 0.25 + vt * 0.75,
      facePlayer: enc.mode !== 'doorway_peek',
    };
  }
}

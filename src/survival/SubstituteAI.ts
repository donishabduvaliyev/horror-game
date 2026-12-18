/**
 * 4-State Substitute Intelligence (Observer, Manipulator, Impersonator, Predator).
 * Composes PerceptionSystem + SubstituteChaseAI for non-omniscient stealth & hunt behavior.
 */
import { getCharactersForPeriod } from '../characters/CharacterDatabase.ts';
import type { AdaptiveCountermeasure, InvestigationState } from '../core/GameState.ts';
import { createRng, hashStringToSeed } from '../core/SeededRng.ts';
import type { BoxCollider } from '../world/CollisionSystem.ts';
import { HuntDirector, type HuntEncounterConfig } from './HuntDirector.ts';
import { PerceptionSystem, type NoiseEvent, type PerceptionSnapshot } from './PerceptionSystem.ts';
import type { StealthProfile } from './StealthSystem.ts';
import {
  SubstituteChaseAI,
  type ChaseAudioCue,
  type ChaseClip,
  type ChaseMode,
  type Vec2XZ,
} from './SubstituteChaseAI.ts';

export type SubstituteBehaviorState =
  | 'observer'
  | 'manipulator'
  | 'impersonator'
  | 'predator';

export type PredatorSubState =
  | 'patrol'
  | 'investigate'
  | 'pursue'
  | 'search'
  | 'recede';

export type ImpersonationTellType =
  | 'wrong_cadence'
  | 'repeated_earlier_line'
  | 'forgets_personal_detail'
  | 'wrong_standing_spot';

export interface ImpersonationProfile {
  readonly npcId: string;
  readonly tells: readonly ImpersonationTellType[];
  readonly mimicVoicePitch: number;
}

export interface SubstitutePredatorStep {
  readonly nextX: number;
  readonly nextZ: number;
  readonly lookX: number;
  readonly lookZ: number;
  readonly behavior: SubstituteBehaviorState;
  readonly predatorSubState: PredatorSubState;
  readonly subStateChanged: boolean;
  readonly mode: ChaseMode;
  readonly speed: number;
  readonly clip: ChaseClip;
  readonly clipTimeScale: number;
  readonly opacity: number;
  readonly lampDimMultiplier: number;
  readonly audioCues: readonly ChaseAudioCue[];
  readonly triggerHallucinationPulse: boolean;
  readonly didTeleportBlink: boolean;
  readonly perception: PerceptionSnapshot;
}

export const CLASSROOM_204_PATROL_WAYPOINTS: readonly Vec2XZ[] = [
  { x: -3.2, z: 2.2 },
  { x: -3.2, z: -1.9 },
  { x: 3.1, z: -2.6 },
  { x: 3.1, z: 2.2 },
];

export const FACULTY_OFFICE_PATROL_WAYPOINTS: readonly Vec2XZ[] = [
  { x: 2.2, z: 1.5 },
  { x: -2.1, z: -2.2 },
  { x: 2.1, z: -2.1 },
  { x: -1.4, z: 1.3 },
];

export const INFINITE_CLASSROOM_PATROL_WAYPOINTS: readonly Vec2XZ[] = [
  { x: -2.95, z: 3.65 },
  { x: 2.72, z: 3.65 },
  { x: 2.72, z: -3.35 },
  { x: -1.85, z: -3.35 },
];

export const ATTENDANCE_HALL_PATROL_WAYPOINTS: readonly Vec2XZ[] = [
  { x: -5.5, z: 6.5 },
  { x: 5.5, z: 6.5 },
  { x: 5.5, z: -5.5 },
  { x: -5.5, z: -5.5 },
];

const ALL_IMPERSONATION_TELLS: readonly ImpersonationTellType[] = [
  'wrong_cadence',
  'repeated_earlier_line',
  'forgets_personal_detail',
  'wrong_standing_spot',
];

export class SubstituteAI {
  private readonly perception = new PerceptionSystem();
  private readonly chaseAI = new SubstituteChaseAI();
  private config: HuntEncounterConfig = HuntDirector.getEncounterConfig(1);
  private subState: PredatorSubState = 'patrol';
  private patrolWaypoints: readonly Vec2XZ[] = CLASSROOM_204_PATROL_WAYPOINTS;
  private waypointIdx = 0;
  private searchTimer = 0;
  private searchElapsed = 0;
  private searchAnchorYaw = 0;
  private recedeTimer = 0;
  private stepTimer = 0;
  private pendingNoises: NoiseEvent[] = [];

  startHunt(
    period: number,
    colliders: readonly BoxCollider[],
    waypoints: readonly Vec2XZ[] = CLASSROOM_204_PATROL_WAYPOINTS,
    infectionSpeedMultiplier = 1.0,
    seed = 19941114,
  ): void {
    this.config = HuntDirector.getEncounterConfig(period, infectionSpeedMultiplier);
    this.chaseAI.reset(seed);
    this.chaseAI.buildNavGrid(colliders);
    this.perception.reset();
    this.subState = 'patrol';
    this.patrolWaypoints =
      waypoints.length > 0 ? waypoints : CLASSROOM_204_PATROL_WAYPOINTS;
    this.waypointIdx = 0;
    this.searchTimer = 0;
    this.searchElapsed = 0;
    this.recedeTimer = 0;
    this.stepTimer = 0;
    this.pendingNoises = [];
  }

  getSubState(): PredatorSubState {
    return this.subState;
  }

  getEncounterConfig(): HuntEncounterConfig {
    return this.config;
  }

  reportNoise(x: number, z: number, radius: number): void {
    this.pendingNoises.push({ x, z, radius });
  }

  private steerAlongPath(
    dt: number,
    subX: number,
    subZ: number,
    targetX: number,
    targetZ: number,
    speed: number,
  ): { nextX: number; nextZ: number; lookX: number; lookZ: number } {
    const path = this.chaseAI.findPath(subX, subZ, targetX, targetZ);
    const wp = path[0] ?? { x: targetX, z: targetZ };
    const dx = wp.x - subX;
    const dz = wp.z - subZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 1e-4) {
      return { nextX: subX, nextZ: subZ, lookX: targetX, lookZ: targetZ };
    }
    const stepDist = Math.min(dist, speed * dt);
    return {
      nextX: subX + (dx / dist) * stepDist,
      nextZ: subZ + (dz / dist) * stepDist,
      lookX: wp.x,
      lookZ: wp.z,
    };
  }

  updatePredator(input: {
    readonly dt: number;
    readonly nowMs: number;
    readonly subX: number;
    readonly subZ: number;
    readonly subYaw: number;
    readonly playerX: number;
    readonly playerZ: number;
    readonly stealth: StealthProfile;
    readonly colliders: readonly BoxCollider[];
  }): SubstitutePredatorStep {
    const dt = Math.max(0.001, Math.min(0.08, input.dt));
    const noises = this.pendingNoises;
    this.pendingNoises = [];

    const perception = this.perception.evaluate({
      dt,
      nowMs: input.nowMs,
      subX: input.subX,
      subZ: input.subZ,
      subYaw: input.subYaw,
      playerX: input.playerX,
      playerZ: input.playerZ,
      stealth: input.stealth,
      colliders: input.colliders,
      noiseEvents: noises,
      searchMemoryMs: this.config.searchMemoryMs,
    });

    const prevSubState = this.subState;

    if (perception.seesPlayer || perception.awareness >= 72) {
      this.subState = 'pursue';
    } else if (
      perception.lastKnownPos &&
      (perception.hearsPlayer ||
        perception.awareness >= 32 ||
        prevSubState === 'pursue' ||
        prevSubState === 'investigate')
    ) {
      this.subState = 'investigate';
    } else if (prevSubState === 'search') {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) {
        this.subState = 'recede';
        this.recedeTimer = this.config.recedeCooldownSec;
      }
    } else if (prevSubState === 'recede') {
      this.recedeTimer -= dt;
      if (this.recedeTimer <= 0) {
        this.subState = 'patrol';
      }
    } else {
      this.subState = 'patrol';
    }

    if (this.subState === 'pursue') {
      const chase = this.chaseAI.update(
        dt * this.config.speedMultiplier,
        input.subX,
        input.subZ,
        input.playerX,
        input.playerZ,
      );
      return {
        nextX: chase.nextX,
        nextZ: chase.nextZ,
        lookX: chase.lookX,
        lookZ: chase.lookZ,
        behavior: 'predator',
        predatorSubState: 'pursue',
        subStateChanged: prevSubState !== 'pursue',
        mode: chase.mode,
        speed: chase.speed,
        clip: chase.clip,
        clipTimeScale: chase.clipTimeScale,
        opacity: chase.opacity,
        lampDimMultiplier: chase.lampDimMultiplier,
        audioCues: chase.audioCues,
        triggerHallucinationPulse: chase.triggerHallucinationPulse,
        didTeleportBlink: chase.didTeleportBlink,
        perception,
      };
    }

    if (this.subState === 'investigate' && perception.lastKnownPos) {
      const lkp = perception.lastKnownPos;
      const distToLkp = Math.hypot(lkp.x - input.subX, lkp.z - input.subZ);
      if (distToLkp <= 0.55) {
        this.subState = 'search';
        this.searchTimer = this.config.searchDurationSec;
        this.searchElapsed = 0;
        this.searchAnchorYaw = input.subYaw;
      } else {
        const move = this.steerAlongPath(
          dt,
          input.subX,
          input.subZ,
          lkp.x,
          lkp.z,
          this.config.investigateSpeed,
        );
        const cues: ChaseAudioCue[] = [];
        this.stepTimer += dt;
        if (this.stepTimer >= 0.62) {
          this.stepTimer = 0;
          cues.push('footstep');
        }
        return {
          ...move,
          behavior: 'predator',
          predatorSubState: 'investigate',
          subStateChanged: prevSubState !== 'investigate',
          mode: 'stalk_burst',
          speed: this.config.investigateSpeed,
          clip: 'stalk',
          clipTimeScale: 1.12,
          opacity: 1.0,
          lampDimMultiplier: 0.92,
          audioCues: cues,
          triggerHallucinationPulse: false,
          didTeleportBlink: false,
          perception,
        };
      }
    }

    if (this.subState === 'search') {
      this.searchElapsed += dt;
      const sweepYaw = this.searchAnchorYaw + Math.sin(this.searchElapsed * 2.8) * 1.1;
      const lookX = input.subX - Math.sin(sweepYaw) * 2.5;
      const lookZ = input.subZ - Math.cos(sweepYaw) * 2.5;
      return {
        nextX: input.subX,
        nextZ: input.subZ,
        lookX,
        lookZ,
        behavior: 'predator',
        predatorSubState: 'search',
        subStateChanged: prevSubState !== 'search',
        mode: 'freeze_twitch',
        speed: 0,
        clip: 'stare',
        clipTimeScale: 1.25,
        opacity: 1.0,
        lampDimMultiplier: 0.85,
        audioCues: prevSubState !== 'search' ? ['substitute_breath'] : [],
        triggerHallucinationPulse: false,
        didTeleportBlink: false,
        perception,
      };
    }

    if (this.subState === 'recede') {
      const targetWp = this.patrolWaypoints[this.waypointIdx] ?? { x: 3.1, z: -2.6 };
      const move = this.steerAlongPath(
        dt,
        input.subX,
        input.subZ,
        targetWp.x,
        targetWp.z,
        this.config.patrolSpeed * 0.85,
      );
      return {
        ...move,
        behavior: 'predator',
        predatorSubState: 'recede',
        subStateChanged: prevSubState !== 'recede',
        mode: 'stalk_burst',
        speed: this.config.patrolSpeed * 0.85,
        clip: 'stalk',
        clipTimeScale: 0.9,
        opacity: 0.72,
        lampDimMultiplier: 1.0,
        audioCues: [],
        triggerHallucinationPulse: false,
        didTeleportBlink: false,
        perception,
      };
    }

    // Patrol state
    const wp = this.patrolWaypoints[this.waypointIdx] ?? { x: 3.1, z: -2.6 };
    if (Math.hypot(wp.x - input.subX, wp.z - input.subZ) <= 0.55) {
      this.waypointIdx = (this.waypointIdx + 1) % this.patrolWaypoints.length;
    }
    const nextWp = this.patrolWaypoints[this.waypointIdx] ?? wp;
    const move = this.steerAlongPath(
      dt,
      input.subX,
      input.subZ,
      nextWp.x,
      nextWp.z,
      this.config.patrolSpeed,
    );
    const cues: ChaseAudioCue[] = [];
    this.stepTimer += dt;
    if (this.stepTimer >= 0.74) {
      this.stepTimer = 0;
      cues.push('footstep');
    }
    return {
      ...move,
      behavior: 'predator',
      predatorSubState: 'patrol',
      subStateChanged: prevSubState !== 'patrol',
      mode: 'stalk_burst',
      speed: this.config.patrolSpeed,
      clip: 'stalk',
      clipTimeScale: 0.95,
      opacity: 1.0,
      lampDimMultiplier: 1.0,
      audioCues: cues,
      triggerHallucinationPulse: false,
      didTeleportBlink: false,
      perception,
    };
  }

  /** Manipulator state: target records aligned with the player's dominant InvestigationProfiler habit. */
  static applyEvidenceTampering(state: InvestigationState): {
    state: InvestigationState;
    tamperedTargetId: string | null;
    countermeasure: AdaptiveCountermeasure;
  } {
    const countermeasure = state.profiler.countermeasure;
    const already = new Set(state.tamperedRecordIds);
    let candidateId: string | null = null;

    const categoryPrefix =
      countermeasure === 'corrupt_dslr'
        ? 'dslr_'
        : countermeasure === 'tamper_archive'
          ? 'archive_'
          : countermeasure === 'impersonate_witness'
            ? 'talk_'
            : 'nb_';

    const matchingCollected = state.evidence.find(
      (e) => e.id.startsWith(categoryPrefix) && !already.has(e.id),
    );
    if (matchingCollected) {
      candidateId = matchingCollected.id;
    } else {
      const fallbackByCountermeasure: Record<AdaptiveCountermeasure, string> = {
        corrupt_dslr: 'dslr_lens_drift',
        tamper_archive: 'archive_stu_204_oliver',
        impersonate_witness: 'talk_tch_204_vance_lesson',
        rewrite_notebook: 'nb_stu_204_maya',
      };
      const fb = fallbackByCountermeasure[countermeasure];
      if (!already.has(fb)) {
        candidateId = fb;
      }
    }

    if (!candidateId) {
      return { state, tamperedTargetId: null, countermeasure };
    }

    return {
      state: {
        ...state,
        tamperedRecordIds: [...state.tamperedRecordIds, candidateId],
      },
      tamperedTargetId: candidateId,
      countermeasure,
    };
  }

  /** Impersonator state: deterministically pick a surviving human NPC to subtly impersonate. */
  static selectImpersonation(state: InvestigationState): ImpersonationProfile | null {
    const eligible = getCharactersForPeriod(state.period).filter((c) => {
      const npc = state.npcStates[c.id];
      const inf = state.infectionMap[c.id];
      return npc && !npc.quarantined && !npc.vanished && inf?.identityStatus !== 'mimic';
    });
    if (eligible.length === 0) return null;

    const rng = createRng(state.seed ^ hashStringToSeed(`imp:${state.period}`));
    const picked = eligible[Math.floor(rng() * eligible.length)]!;

    const tellsPool = [...ALL_IMPERSONATION_TELLS];
    for (let i = tellsPool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = tellsPool[i]!;
      tellsPool[i] = tellsPool[j]!;
      tellsPool[j] = tmp;
    }
    const count = rng() < 0.5 ? 1 : 2;

    return {
      npcId: picked.id,
      tells: tellsPool.slice(0, count),
      mimicVoicePitch: Math.round((0.92 + rng() * 0.14) * 100) / 100,
    };
  }
}

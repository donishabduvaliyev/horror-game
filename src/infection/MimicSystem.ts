/** Non-uniform behavioral & physical mimic tell system backed by hidden infectionMap state. */
import type { InvestigationState, MimicTellType } from '../core/GameState.ts';
import { createRng, hashStringToSeed } from '../core/SeededRng.ts';

export interface MimicTellProfile {
  readonly npcId: string;
  readonly tells: readonly MimicTellType[];
  readonly stareChance: number;
  readonly reactionDelaySec: number;
}

const ALL_MIMIC_TELLS: readonly MimicTellType[] = [
  'handedness_flip',
  'future_date',
  'verbatim_repeat',
  'prolonged_stare',
  'dslr_silhouette',
  'flat_affect',
  'outdated_name',
];

export class MimicSystem {
  static getTellProfile(npcId: string, state: InvestigationState): MimicTellProfile | null {
    const inf = state.infectionMap[npcId];
    if (!inf || inf.identityStatus !== 'mimic') {
      return null;
    }

    if (npcId === 'stu_204_oliver') {
      return {
        npcId,
        tells: ['handedness_flip', 'future_date', 'prolonged_stare', 'dslr_silhouette'],
        stareChance: 0.72,
        reactionDelaySec: 0.35,
      };
    }

    if (npcId === 'stu_205_sam') {
      return {
        npcId,
        tells: ['verbatim_repeat', 'outdated_name', 'prolonged_stare', 'dslr_silhouette'],
        stareChance: 0.76,
        reactionDelaySec: 0.28,
      };
    }
    if (npcId === 'tch_301_brennan') {
      return {
        npcId,
        tells: ['flat_affect', 'verbatim_repeat', 'prolonged_stare', 'dslr_silhouette'],
        stareChance: 0.8,
        reactionDelaySec: 0.25,
      };
    }
    if (npcId === 'dop_401_daniel') {
      return {
        npcId,
        tells: ['handedness_flip', 'flat_affect', 'prolonged_stare', 'dslr_silhouette'],
        stareChance: 0.85,
        reactionDelaySec: 0.22,
      };
    }

    const rng = createRng(state.seed ^ hashStringToSeed(npcId));
    const pool = [...ALL_MIMIC_TELLS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i]!;
      pool[i] = pool[j]!;
      pool[j] = tmp;
    }
    const tellCount = rng() < 0.5 ? 2 : 3;
    return {
      npcId,
      tells: pool.slice(0, tellCount),
      stareChance: Math.round((0.45 + rng() * 0.35) * 100) / 100,
      reactionDelaySec: Math.round((0.25 + rng() * 0.4) * 100) / 100,
    };
  }

  static hasTell(npcId: string, tell: MimicTellType, state: InvestigationState): boolean {
    const profile = MimicSystem.getTellProfile(npcId, state);
    return profile ? profile.tells.includes(tell) : false;
  }
}

/** Hidden deterministic infection propagation & period pressure engine (never shown to UI). */
import { getCharacterProfile, getCharactersForPeriod } from '../characters/CharacterDatabase.ts';
import type { HiddenNpcInfection, InvestigationState } from '../core/GameState.ts';
import { createRng, hashStringToSeed } from '../core/SeededRng.ts';

export class InfectionDirector {
  static getHiddenRecord(
    state: InvestigationState,
    npcId: string,
  ): HiddenNpcInfection | undefined {
    return state.infectionMap[npcId];
  }

  static getActiveMimicIds(state: InvestigationState): readonly string[] {
    const active: string[] = [];
    for (const [id, rec] of Object.entries(state.infectionMap)) {
      const npc = state.npcStates[id];
      if (rec.identityStatus === 'mimic' && !npc?.quarantined && !npc?.vanished) {
        active.push(id);
      }
    }
    return active;
  }

  static applyExposure(
    state: InvestigationState,
    npcId: string,
    deltaLevel: number,
    integrityLoss = 25,
  ): InvestigationState {
    const existing = state.infectionMap[npcId];
    if (!existing) return state;

    const nextLevel = Math.max(0, Math.min(100, existing.infectionLevel + deltaLevel));
    const nextIntegrity = Math.max(0, Math.min(100, existing.memoryIntegrity - integrityLoss));
    const nextStatus =
      nextLevel >= 75 ? 'mimic' : existing.identityStatus === 'mimic' ? 'mimic' : 'human';

    return {
      ...state,
      infectionMap: {
        ...state.infectionMap,
        [npcId]: {
          ...existing,
          identityStatus: nextStatus,
          infectionLevel: nextLevel,
          memoryIntegrity: nextIntegrity,
          exposureCount: existing.exposureCount + 1,
        },
      },
    };
  }

  static propagateMissedMimic(
    state: InvestigationState,
    quarantinedNpcId: string,
  ): {
    state: InvestigationState;
    sourceMimicId: string | null;
    spreadTargetId: string | null;
    newLevel: number;
  } {
    const activeMimics = InfectionDirector.getActiveMimicIds(state);
    if (activeMimics.length === 0) {
      return {
        state,
        sourceMimicId: null,
        spreadTargetId: null,
        newLevel: 0,
      };
    }

    const sourceMimicId = activeMimics[0]!;
    const sourceProfile = getCharacterProfile(sourceMimicId);
    const friendIds = sourceProfile?.closeFriendIds ?? [];

    const eligibleHumans = getCharactersForPeriod(state.period).filter((c) => {
      if (c.id === quarantinedNpcId) return false;
      const npc = state.npcStates[c.id];
      const inf = state.infectionMap[c.id];
      if (!npc || npc.quarantined || npc.vanished) return false;
      return inf?.identityStatus !== 'mimic';
    }).map((c) => c.id);

    if (eligibleHumans.length === 0) {
      return {
        state,
        sourceMimicId,
        spreadTargetId: null,
        newLevel: 0,
      };
    }

    const prioritizedFriends = eligibleHumans.filter((id) => friendIds.includes(id));
    const pool = prioritizedFriends.length > 0 ? prioritizedFriends : eligibleHumans;
    const rng = createRng(state.seed ^ hashStringToSeed(`${quarantinedNpcId}:${state.period}`));
    const chosenId = pool[Math.floor(rng() * pool.length)]!;

    const nextState = InfectionDirector.applyExposure(state, chosenId, 45, 28);
    const newLevel = nextState.infectionMap[chosenId]?.infectionLevel ?? 0;

    return {
      state: nextState,
      sourceMimicId,
      spreadTargetId: chosenId,
      newLevel,
    };
  }

  static computePeriodPressure(state: InvestigationState): {
    readonly extraAnomalies: number;
    readonly huntSpeedMultiplier: number;
    readonly compromisedCount: number;
  } {
    let activeMimics = 0;
    let exposedHumans = 0;
    for (const [id, rec] of Object.entries(state.infectionMap)) {
      const npc = state.npcStates[id];
      if (npc?.quarantined || npc?.vanished) continue;
      if (rec.identityStatus === 'mimic') {
        activeMimics += 1;
      } else if (rec.infectionLevel > 0) {
        exposedHumans += 1;
      }
    }

    const wrongVotes = state.quarantineConsequences.filter(
      (q) => q.outcome === 'wrong_innocent',
    ).length;

    const compromisedCount = activeMimics + exposedHumans;
    const extraAnomalies = activeMimics + exposedHumans + wrongVotes;
    const rawMultiplier =
      wrongVotes > 0 || (activeMimics > 0 && exposedHumans > 0)
        ? 1.12 + Math.min(0.1, wrongVotes * 0.04)
        : 1.0;

    return {
      extraAnomalies,
      huntSpeedMultiplier: Math.round(Math.min(1.22, rawMultiplier) * 100) / 100,
      compromisedCount,
    };
  }
}

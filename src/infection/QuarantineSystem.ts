/** Consequence-rich Quarantine Resolution linking trust collapse, altered testimony & infection spread. */
import { getCharacterProfile, getCharactersForPeriod } from '../characters/CharacterDatabase.ts';
import type {
  EvidenceRecord,
  HiddenNpcInfection,
  InvestigationState,
  NpcRuntimeState,
  QuarantineConsequenceRecord,
  QuarantineOutcome,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { EvidenceManager } from '../investigation/EvidenceManager.ts';
import { InfectionDirector } from './InfectionDirector.ts';

export class QuarantineSystem {
  static executeQuarantine(
    state: InvestigationState,
    targetNpcId: string,
    lang: Language = 'en',
    now = Date.now(),
  ): {
    state: InvestigationState;
    outcome: QuarantineOutcome;
    consequence: QuarantineConsequenceRecord;
    alteredEvidence: EvidenceRecord | null;
    spreadSourceId: string | null;
    spreadNewLevel: number;
  } {
    const targetProfile = getCharacterProfile(targetNpcId);
    const targetInf = state.infectionMap[targetNpcId];
    const isActualMimic = targetInf
      ? targetInf.identityStatus === 'mimic'
      : Boolean(targetProfile?.isMimic);
    const outcome: QuarantineOutcome = isActualMimic ? 'correct_mimic' : 'wrong_innocent';

    const updatedNpcStates: Record<string, NpcRuntimeState> = {};
    const updatedInfectionMap: Record<string, HiddenNpcInfection> = { ...state.infectionMap };
    const alienatedSet = new Set<string>();

    if (outcome === 'wrong_innocent') {
      for (const profile of getCharactersForPeriod(state.period)) {
        if (profile.id === targetNpcId) continue;
        const npc = state.npcStates[profile.id];
        if (!npc || npc.quarantined || npc.vanished) continue;
        const mutualFriend =
          Boolean(targetProfile?.closeFriendIds.includes(profile.id)) ||
          profile.closeFriendIds.includes(targetNpcId);
        if (mutualFriend) {
          alienatedSet.add(profile.id);
        }
      }
    }

    for (const [id, npc] of Object.entries(state.npcStates)) {
      if (id === targetNpcId) {
        updatedNpcStates[id] = {
          ...npc,
          quarantined: true,
          vanished: true,
          trust: 0,
        };
        continue;
      }

      if (outcome === 'wrong_innocent') {
        if (alienatedSet.has(id)) {
          updatedNpcStates[id] = {
            ...npc,
            trust: Math.min(20, Math.max(5, npc.trust - 45)),
            suspicion: Math.min(100, npc.suspicion + 30),
          };
          const infRec = updatedInfectionMap[id];
          if (infRec) {
            updatedInfectionMap[id] = {
              ...infRec,
              refusedCooperation: true,
            };
          }
        } else {
          updatedNpcStates[id] = {
            ...npc,
            trust: Math.max(10, npc.trust - 24),
            suspicion: Math.min(100, npc.suspicion + 20),
          };
        }
      } else {
        updatedNpcStates[id] = {
          ...npc,
          trust: Math.min(100, npc.trust + 8),
        };
      }
    }

    let nextState: InvestigationState = {
      ...state,
      periodPhase: 'quarantine_resolved',
      quarantinedNpcId: targetNpcId,
      quarantineOutcome: outcome,
      npcStates: updatedNpcStates,
      infectionMap: updatedInfectionMap,
      suspectMarks: {
        ...state.suspectMarks,
        [targetNpcId]: 'quarantine',
      },
    };

    const alienatedNpcIds = Array.from(alienatedSet);
    let alteredWitnessId: string | null = null;
    let alteredEvidence: EvidenceRecord | null = null;
    let spreadSourceId: string | null = null;
    let spreadTargetId: string | null = null;
    let spreadNewLevel = 0;

    if (outcome === 'wrong_innocent') {
      const preferredTeacherId =
        state.period === 4
          ? 'tch_401_mercer'
          : state.period === 3
            ? 'stf_301_cross'
            : state.period === 2
              ? 'tch_205_hale'
              : 'tch_204_vance';
      const teacherState = nextState.npcStates[preferredTeacherId];
      if (
        targetNpcId !== preferredTeacherId &&
        teacherState &&
        !teacherState.quarantined &&
        !teacherState.vanished
      ) {
        alteredWitnessId = preferredTeacherId;
      } else {
        alteredWitnessId = alienatedNpcIds[0] ?? null;
      }

      if (alteredWitnessId) {
        const witnessInf = nextState.infectionMap[alteredWitnessId];
        if (witnessInf) {
          nextState = {
            ...nextState,
            infectionMap: {
              ...nextState.infectionMap,
              [alteredWitnessId]: {
                ...witnessInf,
                statementAltered: true,
              },
            },
          };
        }

        const t = getTranslations(lang).investigation;
        const witnessName = getCharacterProfile(alteredWitnessId)?.name ?? alteredWitnessId;
        const targetName = targetProfile?.name ?? targetNpcId;
        const candidateRecord: EvidenceRecord = {
          id: `altered_witness_${alteredWitnessId}`,
          sourceId: alteredWitnessId,
          subjectId: alteredWitnessId,
          category: 'interrogation',
          classification: 'disputed',
          title: t.alteredWitness.title(witnessName),
          detail: t.alteredWitness.detail(witnessName, targetName),
          discoveredAt: now,
          relatedEvidenceIds: [],
        };
        const evRes = EvidenceManager.addEvidence(nextState, candidateRecord);
        nextState = evRes.state;
        alteredEvidence = evRes.added ? candidateRecord : null;
      }

      const spread = InfectionDirector.propagateMissedMimic(nextState, targetNpcId);
      nextState = spread.state;
      spreadSourceId = spread.sourceMimicId;
      spreadTargetId = spread.spreadTargetId;
      spreadNewLevel = spread.newLevel;
    }

    const teacherDefensive =
      outcome === 'wrong_innocent' &&
      (alienatedNpcIds.includes('tch_204_vance') || targetProfile?.role === 'student');

    const consequence: QuarantineConsequenceRecord = {
      period: state.period,
      targetNpcId,
      outcome,
      alienatedNpcIds,
      alteredWitnessId,
      infectedSpreadTargetId: spreadTargetId,
      teacherDefensive,
      summaryKey: outcome === 'correct_mimic' ? 'correct_contained' : 'wrong_spread',
    };

    return {
      outcome,
      consequence,
      alteredEvidence,
      spreadSourceId,
      spreadNewLevel,
      state: {
        ...nextState,
        quarantineConsequences: [...nextState.quarantineConsequences, consequence],
      },
    };
  }
}

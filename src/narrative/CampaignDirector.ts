/** Multi-Period Campaign Progression Director orchestrating Periods 1–5 & cross-period fallout. */
import { getCharactersForPeriod } from '../characters/CharacterDatabase.ts';
import type {
  HiddenNpcInfection,
  InvestigationState,
  NpcRuntimeState,
  PeriodHistoryEntry,
  RoomId,
} from '../core/GameState.ts';

export interface PeriodMetadata {
  readonly period: number;
  readonly primaryRoom: RoomId;
  readonly investigationRooms: readonly RoomId[];
  readonly escapeExitDoorIds: readonly string[];
  readonly hasPlayableContent: boolean;
}

const PERIOD_METADATA: Readonly<Record<number, PeriodMetadata>> = {
  1: {
    period: 1,
    primaryRoom: 'classroom_204',
    investigationRooms: ['classroom_204'],
    escapeExitDoorIds: ['exit_204'],
    hasPlayableContent: true,
  },
  2: {
    period: 2,
    primaryRoom: 'classroom_205',
    investigationRooms: ['classroom_205', 'classroom_206'],
    escapeExitDoorIds: ['exit_205', 'exit_206'],
    hasPlayableContent: true,
  },
  3: {
    period: 3,
    primaryRoom: 'faculty_office',
    investigationRooms: ['faculty_office'],
    escapeExitDoorIds: ['exit_faculty'],
    hasPlayableContent: true,
  },
  4: {
    period: 4,
    primaryRoom: 'infinite_classroom',
    investigationRooms: ['infinite_corridor', 'infinite_classroom'],
    escapeExitDoorIds: ['inf_exit_classroom', 'inf_north_door', 'inf_escape_hall'],
    hasPlayableContent: true,
  },
  5: {
    period: 5,
    primaryRoom: 'attendance_hall',
    investigationRooms: ['attendance_hall'],
    escapeExitDoorIds: ['hall_exit_door'],
    hasPlayableContent: true,
  },
};

export class CampaignDirector {
  static getPeriodMeta(period: number): PeriodMetadata {
    const clamped = Math.max(1, Math.min(5, Math.round(period)));
    return PERIOD_METADATA[clamped] ?? PERIOD_METADATA[1]!;
  }

  static canAdvanceToNextPeriod(inv: InvestigationState): boolean {
    return inv.period >= 1 && inv.period <= 4 && inv.periodPhase === 'escaped';
  }

  static advanceToPeriod(
    state: InvestigationState,
    nextPeriod: number,
  ): InvestigationState {
    const targetPeriod = Math.max(1, Math.min(5, Math.round(nextPeriod)));
    const chars = getCharactersForPeriod(targetPeriod);

    const historyEntry: PeriodHistoryEntry | null =
      state.period !== targetPeriod && state.periodPhase === 'escaped'
        ? {
            period: state.period,
            quarantinedNpcId: state.quarantinedNpcId,
            outcome: state.quarantineOutcome,
            linkedDeductionCount: state.linkedDeductions.length,
            evidenceCount: state.evidence.length,
          }
        : null;

    const nextNpcStates: Record<string, NpcRuntimeState> = {};
    const nextInfectionMap: Record<string, HiddenNpcInfection> = {};

    const wrongPrevOutcome =
      state.period !== targetPeriod && state.quarantineOutcome === 'wrong_innocent';

    for (const c of chars) {
      const trust = c.role === 'teacher' ? 66 : c.isMimic ? 58 : 70;
      const suspicion = c.isMimic ? 16 : 10;
      nextNpcStates[c.id] = {
        id: c.id,
        questionsAsked: 0,
        askedTopics: [],
        trust,
        suspicion,
        quarantined: false,
        vanished: false,
        dialogueLog: [],
      };

      const spillover =
        wrongPrevOutcome &&
        ((targetPeriod === 2 && c.id === 'stu_205_nora') ||
          (targetPeriod === 3 && c.id === 'stf_301_cross') ||
          (targetPeriod === 4 && c.id === 'mem_401_clara'));
      nextInfectionMap[c.id] = {
        npcId: c.id,
        identityStatus: c.isMimic ? 'mimic' : 'human',
        infectionLevel: c.isMimic ? 100 : spillover ? 25 : 0,
        memoryIntegrity: c.isMimic ? 42 : spillover ? 85 : 100,
        exposureCount: spillover ? 1 : 0,
        statementAltered: false,
        refusedCooperation: false,
      };
    }

    return {
      ...state,
      period: targetPeriod,
      periodPhase: 'investigate',
      evidence: [],
      archiveQueriedIds: [],
      inspectedNotebookIds: [],
      npcStates: nextNpcStates,
      infectionMap: nextInfectionMap,
      suspectMarks: {},
      quarantinedNpcId: null,
      quarantineOutcome: null,
      linkedDeductions: [],
      activeImpersonatorNpcId: null,
      periodHistory: historyEntry
        ? [...state.periodHistory, historyEntry]
        : state.periodHistory,
    };
  }
}

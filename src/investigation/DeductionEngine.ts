/** Interactive Contradiction Linking & Case Strength Engine for Milestone 2. */
import { getCharacterProfile } from '../characters/CharacterDatabase.ts';
import type {
  InvestigationState,
  LinkedDeduction,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

export type CaseStrength = 'thin' | 'developing' | 'compelling';

export type LinkEvaluationResult =
  | {
      readonly status: 'contradiction_confirmed';
      readonly deduction: LinkedDeduction;
      readonly summary: string;
      readonly alreadyLinked: boolean;
    }
  | {
      readonly status: 'corroborated';
      readonly subjectId: string;
      readonly message: string;
    }
  | {
      readonly status: 'no_link';
      readonly message: string;
    };

interface SymmetricContradictionRule {
  readonly id: string;
  readonly subjectId: string;
  readonly sideA: readonly string[];
  readonly sideB: readonly string[];
}

const LINK_RULES: readonly SymmetricContradictionRule[] = [
  {
    id: 'oliver_mother_vs_archive',
    subjectId: 'stu_204_oliver',
    sideA: ['archive_stu_204_oliver'],
    sideB: ['talk_stu_204_oliver_personal'],
  },
  {
    id: 'oliver_attendance_vs_archive',
    subjectId: 'stu_204_oliver',
    sideA: ['talk_stu_204_oliver_lesson'],
    sideB: ['archive_stu_204_oliver', 'talk_tch_204_vance_lesson', 'nb_stu_204_evelyn'],
  },
  {
    id: 'oliver_handedness_vs_archive',
    subjectId: 'stu_204_oliver',
    sideA: ['nb_stu_204_oliver'],
    sideB: ['archive_stu_204_oliver', 'talk_stu_204_evelyn_peers'],
  },
  {
    id: 'oliver_dslr_vs_archive',
    subjectId: 'stu_204_oliver',
    sideA: ['dslr_stu_204_oliver'],
    sideB: ['archive_stu_204_oliver', 'nb_stu_204_oliver'],
  },
  {
    id: 'oliver_nickname_vs_personal',
    subjectId: 'stu_204_oliver',
    sideA: ['nb_stu_204_maya'],
    sideB: ['talk_stu_204_oliver_personal'],
  },
  // Period 2 contradiction rules (Classrooms 205 & 206)
  {
    id: 'sam_duplicate_enrollment',
    subjectId: 'stu_205_sam',
    sideA: ['archive_stu_205_sam'],
    sideB: ['archive_dup_206_sam', 'nb_stu_206_devon'],
  },
  {
    id: 'sam_simultaneous_alibi',
    subjectId: 'stu_205_sam',
    sideA: ['talk_stu_205_nora_peers'],
    sideB: ['talk_stu_206_iris_peers'],
  },
  {
    id: 'sam_verbatim_memory_loop',
    subjectId: 'stu_205_sam',
    sideA: ['nb_stu_205_sam'],
    sideB: ['talk_stu_205_sam_personal', 'talk_stu_205_claire_peers'],
  },
  {
    id: 'hale_coverup_vs_records',
    subjectId: 'tch_205_hale',
    sideA: ['talk_tch_205_hale_peers'],
    sideB: ['archive_dup_206_sam', 'nb_stu_206_devon', 'dslr_stu_205_sam'],
  },
  {
    id: 'brennan_continuity_denial',
    subjectId: 'tch_301_brennan',
    sideA: ['talk_tch_301_brennan_lesson'],
    sideB: ['archive_tch_301_brennan', 'nb_stf_301_wade'],
  },
  {
    id: 'brennan_boiler_badge',
    subjectId: 'tch_301_brennan',
    sideA: ['talk_tch_301_brennan_personal', 'talk_stf_301_cross_peers'],
    sideB: ['nb_stf_301_keller', 'dslr_tch_301_brennan'],
  },
  {
    id: 'brennan_handwriting_flip',
    subjectId: 'tch_301_brennan',
    sideA: ['talk_stf_301_wade_peers'],
    sideB: ['nb_stf_301_wade', 'archive_tch_301_brennan'],
  },
  {
    id: 'daniel_1994_prearrival',
    subjectId: 'emp_1994_daniel',
    sideA: ['archive_photo_1994_daniel'],
    sideB: ['archive_emp_1994_daniel', 'talk_stf_301_keller_peers'],
  },
  {
    id: 'daniel_doppelganger_scar',
    subjectId: 'dop_401_daniel',
    sideA: ['talk_dop_401_daniel_personal'],
    sideB: ['nb_mem_401_elena', 'talk_mem_401_elena_peers'],
  },
  {
    id: 'daniel_seat21_double',
    subjectId: 'dop_401_daniel',
    sideA: ['talk_dop_401_daniel_lesson', 'dslr_dop_401_daniel'],
    sideB: ['nb_mem_401_arthur', 'talk_mem_401_arthur_peers'],
  },
  {
    id: 'daniel_halcyon_lure',
    subjectId: 'emp_1994_daniel',
    sideA: ['archive_halcyon_contract_daniel'],
    sideB: ['archive_emp_1994_daniel', 'talk_tch_401_mercer_lesson'],
  },
  {
    id: 'daniel_blackout_memory',
    subjectId: 'dop_401_daniel',
    sideA: ['talk_mem_401_clara_peers'],
    sideB: ['nb_dop_401_daniel', 'archive_dop_401_daniel'],
  },
];

function matchRule(idA: string, idB: string): SymmetricContradictionRule | null {
  for (const rule of LINK_RULES) {
    const forward = rule.sideA.includes(idA) && rule.sideB.includes(idB);
    const reverse = rule.sideA.includes(idB) && rule.sideB.includes(idA);
    if (forward || reverse) {
      return rule;
    }
  }
  return null;
}

export class DeductionEngine {
  static linkEvidencePair(
    state: InvestigationState,
    evidenceIdA: string,
    evidenceIdB: string,
    lang: Language = 'en',
    now = Date.now(),
  ): { state: InvestigationState; result: LinkEvaluationResult } {
    const t = getTranslations(lang).investigation;

    if (!evidenceIdA || !evidenceIdB || evidenceIdA === evidenceIdB) {
      return {
        state,
        result: {
          status: 'no_link',
          message: t.toasts.deductionNoLink,
        },
      };
    }

    const recA = state.evidence.find((e) => e.id === evidenceIdA);
    const recB = state.evidence.find((e) => e.id === evidenceIdB);
    if (!recA || !recB) {
      return {
        state,
        result: {
          status: 'no_link',
          message: t.toasts.deductionNoLink,
        },
      };
    }

    const matchedRule = matchRule(recA.id, recB.id);
    if (matchedRule) {
      const summary = t.contradictions[matchedRule.id] ?? matchedRule.id;
      const existing = state.linkedDeductions.find(
        (d) => d.contradictionId === matchedRule.id,
      );
      if (existing) {
        return {
          state,
          result: {
            status: 'contradiction_confirmed',
            deduction: existing,
            summary,
            alreadyLinked: true,
          },
        };
      }

      const deduction: LinkedDeduction = {
        id: `ded_${matchedRule.id}`,
        evidenceIds: [evidenceIdA, evidenceIdB],
        subjectId: matchedRule.subjectId,
        contradictionId: matchedRule.id,
        linkedAt: now,
      };

      const targetNpc = state.npcStates[matchedRule.subjectId];
      const nextNpcStates = targetNpc
        ? {
            ...state.npcStates,
            [matchedRule.subjectId]: {
              ...targetNpc,
              suspicion: Math.min(100, targetNpc.suspicion + 10),
            },
          }
        : state.npcStates;

      return {
        state: {
          ...state,
          npcStates: nextNpcStates,
          linkedDeductions: [...state.linkedDeductions, deduction],
        },
        result: {
          status: 'contradiction_confirmed',
          deduction,
          summary,
          alreadyLinked: false,
        },
      };
    }

    if (recA.subjectId === recB.subjectId) {
      const subjectName = getCharacterProfile(recA.subjectId)?.name ?? recA.subjectId;
      return {
        state,
        result: {
          status: 'corroborated',
          subjectId: recA.subjectId,
          message: t.toasts.deductionCorroborated(subjectName),
        },
      };
    }

    return {
      state,
      result: {
        status: 'no_link',
        message: t.toasts.deductionNoLink,
      },
    };
  }

  static getLinkedDeductionsForSubject(
    state: InvestigationState,
    subjectId: string,
  ): readonly LinkedDeduction[] {
    return state.linkedDeductions.filter((d) => d.subjectId === subjectId);
  }

  static getCaseStrength(state: InvestigationState, subjectId: string): CaseStrength {
    const linkCount = DeductionEngine.getLinkedDeductionsForSubject(state, subjectId).length;
    const evCount = state.evidence.filter((e) => e.subjectId === subjectId).length;

    if (linkCount >= 2 || (linkCount >= 1 && evCount >= 3)) {
      return 'compelling';
    }
    if (linkCount >= 1 || evCount >= 2) {
      return 'developing';
    }
    return 'thin';
  }
}

/** Immutable Evidence collector, suspect dossier marking, and deterministic Contradiction Engine. */
import type {
  EvidenceCategory,
  EvidenceRecord,
  InvestigationState,
  SuspectMark,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { InvestigationProfiler } from './InvestigationProfiler.ts';

export interface ContradictionFinding {
  readonly id: string;
  readonly subjectId: string;
  readonly evidenceIds: readonly [string, string];
  readonly summary: string;
}

interface ContradictionRule {
  readonly id: string;
  readonly subjectId: string;
  readonly a: string;
  readonly b: string;
}

const CONTRADICTION_RULES: readonly ContradictionRule[] = [
  {
    id: 'oliver_mother_vs_archive',
    subjectId: 'stu_204_oliver',
    a: 'archive_stu_204_oliver',
    b: 'talk_stu_204_oliver_personal',
  },
  {
    id: 'oliver_attendance_vs_archive',
    subjectId: 'stu_204_oliver',
    a: 'archive_stu_204_oliver',
    b: 'talk_stu_204_oliver_lesson',
  },
  {
    id: 'oliver_handedness_vs_archive',
    subjectId: 'stu_204_oliver',
    a: 'archive_stu_204_oliver',
    b: 'nb_stu_204_oliver',
  },
];

export class EvidenceManager {
  static addEvidence(
    state: InvestigationState,
    record: EvidenceRecord,
  ): { state: InvestigationState; added: boolean } {
    if (state.evidence.some((e) => e.id === record.id)) {
      return { state, added: false };
    }
    const nextEvidence = [...state.evidence, record];
    const nextCounts: Record<EvidenceCategory, number> = {
      ...state.dominantToolCounts,
      [record.category]: (state.dominantToolCounts[record.category] ?? 0) + 1,
    };
    return {
      added: true,
      state: {
        ...state,
        evidence: nextEvidence,
        dominantToolCounts: nextCounts,
        profiler: InvestigationProfiler.computeProfile(nextCounts),
      },
    };
  }

  static setSuspectMark(
    state: InvestigationState,
    npcId: string,
    mark: SuspectMark,
  ): InvestigationState {
    return {
      ...state,
      suspectMarks: {
        ...state.suspectMarks,
        [npcId]: mark,
      },
    };
  }

  static detectContradictions(
    evidence: readonly EvidenceRecord[],
    lang: Language = 'en',
  ): ContradictionFinding[] {
    const ids = new Set(evidence.map((e) => e.id));
    const dict = getTranslations(lang).investigation.contradictions;
    const out: ContradictionFinding[] = [];

    for (const rule of CONTRADICTION_RULES) {
      const hasA = ids.has(rule.a);
      // Allow Evelyn or Vance absence log to also trigger attendance/handedness contradictions against Oliver!
      const hasAltHanded =
        rule.id === 'oliver_handedness_vs_archive' &&
        ids.has('talk_stu_204_evelyn_peers') &&
        ids.has('nb_stu_204_oliver');
      const hasAltAbsent =
        rule.id === 'oliver_attendance_vs_archive' &&
        ids.has('talk_stu_204_oliver_lesson') &&
        (ids.has('talk_tch_204_vance_lesson') || ids.has('nb_stu_204_evelyn'));

      if ((hasA && ids.has(rule.b)) || hasAltHanded || hasAltAbsent) {
        const pairA = hasA
          ? rule.a
          : rule.id === 'oliver_handedness_vs_archive'
            ? 'talk_stu_204_evelyn_peers'
            : ids.has('talk_tch_204_vance_lesson')
              ? 'talk_tch_204_vance_lesson'
              : 'nb_stu_204_evelyn';
        out.push({
          id: rule.id,
          subjectId: rule.subjectId,
          evidenceIds: [pairA, rule.b],
          summary: dict[rule.id] ?? rule.id,
        });
      }
    }
    return out;
  }

  static getDominantTool(state: InvestigationState): EvidenceCategory {
    const counts = state.dominantToolCounts;
    const order: readonly EvidenceCategory[] = ['dslr', 'archive', 'interrogation', 'notebook'];
    let best: EvidenceCategory = 'dslr';
    let bestVal = -1;
    for (const key of order) {
      if ((counts[key] ?? 0) > bestVal) {
        bestVal = counts[key] ?? 0;
        best = key;
      }
    }
    return best;
  }
}

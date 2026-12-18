/** Evaluates the three earned Campaign Endings across all 5 Periods & player choices. */
import type { EndingId, GameStateSnapshot } from '../core/GameState.ts';

export type CampaignEndingId = 'DEPARTURE' | 'REPLACEMENT' | 'CONTINUITY';

export interface CampaignSummary {
  readonly correctPeriods: number;
  readonly wrongPeriods: number;
  readonly totalPeriodsCompleted: number;
  readonly totalLinkedDeductions: number;
  readonly totalEvidenceFound: number;
  readonly understoodContinuity: boolean;
  readonly canRestoreContinuity: boolean;
}

export interface CampaignEndingEvaluation extends CampaignSummary {
  readonly endingId: CampaignEndingId;
  readonly legacyEndingId: EndingId;
  readonly variant: 'clean' | 'scarred';
}

export class EndingDirector {
  static summarizeCampaign(state: GameStateSnapshot): CampaignSummary {
    const history = state.investigation.periodHistory;
    let correctPeriods = 0;
    let wrongPeriods = 0;
    let totalLinkedDeductions = state.investigation.linkedDeductions.length;
    let totalEvidenceFound = state.investigation.evidence.length;

    for (const entry of history) {
      if (entry.outcome === 'correct_mimic') {
        correctPeriods += 1;
      } else if (entry.outcome === 'wrong_innocent') {
        wrongPeriods += 1;
      }
      totalLinkedDeductions += entry.linkedDeductionCount;
      totalEvidenceFound += entry.evidenceCount;
    }

    const queried = state.investigation.archiveQueriedIds;
    const understoodContinuity =
      correctPeriods >= 2 ||
      totalLinkedDeductions >= 3 ||
      state.ledger.hiddenCluesFound.length >= 4 ||
      state.ledger.archivalDecadesRead.length >= 4 ||
      queried.includes('halcyon_contract_daniel') ||
      queried.includes('photo_1994_daniel') ||
      queried.includes('emp_1994_daniel');

    const canRestoreContinuity =
      (understoodContinuity && wrongPeriods <= 1) ||
      state.ledger.hiddenCluesFound.length >= 4 ||
      state.ledger.archivalDecadesRead.length >= 4;

    return {
      correctPeriods,
      wrongPeriods,
      totalPeriodsCompleted: history.length,
      totalLinkedDeductions,
      totalEvidenceFound,
      understoodContinuity,
      canRestoreContinuity,
    };
  }

  static canUnlockContinuity(state: GameStateSnapshot): boolean {
    return this.summarizeCampaign(state).canRestoreContinuity;
  }

  static evaluateCampaignEnding(state: GameStateSnapshot): CampaignEndingEvaluation {
    const summary = this.summarizeCampaign(state);
    const variant: 'clean' | 'scarred' = summary.wrongPeriods > 0 ? 'scarred' : 'clean';

    if (state.ledger.paResponses.includes('answered')) {
      return {
        ...summary,
        endingId: 'REPLACEMENT',
        legacyEndingId: 'B_PRESENT',
        variant,
      };
    }

    if (state.ledger.alteredMasterRegister && summary.canRestoreContinuity) {
      return {
        ...summary,
        endingId: 'CONTINUITY',
        legacyEndingId: 'C_NEW_TEACHER',
        variant,
      };
    }

    return {
      ...summary,
      endingId: 'DEPARTURE',
      legacyEndingId: 'A_DISMISSED',
      variant,
    };
  }
}

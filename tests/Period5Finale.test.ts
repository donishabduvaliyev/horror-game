import { describe, expect, it } from 'vitest';
import { getArchiveEntryOrder } from '../src/characters/CharacterDatabase.ts';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import {
  createDefaultInvestigationState,
  createInitialGameState,
  type GameStateSnapshot,
} from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { QuarantineSystem } from '../src/infection/QuarantineSystem.ts';
import { pickFarthestHuntCorner } from '../src/investigation/EscapeHuntHelper.ts';
import { CampaignDirector } from '../src/narrative/CampaignDirector.ts';
import { EndingDirector } from '../src/narrative/EndingDirector.ts';
import { ATTENDANCE_HALL_PATROL_WAYPOINTS } from '../src/survival/SubstituteAI.ts';

function buildCampaignSnapshot(
  outcomes: readonly ('correct_mimic' | 'wrong_innocent')[],
  opts: {
    linkedPerPeriod?: number;
    evidencePerPeriod?: number;
    queriedIds?: readonly string[];
    crossedOutName?: boolean;
    alteredMasterRegister?: boolean;
    answeredRollCall?: boolean;
  } = {},
): GameStateSnapshot {
  const base = createInitialGameState(1000);
  const linkedPerPeriod = opts.linkedPerPeriod ?? 1;
  const evidencePerPeriod = opts.evidencePerPeriod ?? 3;
  const periodHistory = outcomes.map((outcome, idx) => ({
    period: idx + 1,
    quarantinedNpcId: outcome === 'correct_mimic' ? 'mimic' : 'innocent',
    outcome,
    linkedDeductionCount: linkedPerPeriod,
    evidenceCount: evidencePerPeriod,
  }));

  let inv = CampaignDirector.advanceToPeriod(base.investigation, 5);
  inv = {
    ...inv,
    periodHistory,
    archiveQueriedIds: [...(opts.queriedIds ?? [])],
  };

  return {
    ...base,
    layer: 5,
    tension: 78,
    investigation: inv,
    ledger: {
      ...base.ledger,
      pickedUpKeys: true,
      pickedUpCamera: true,
      crossedOutName: opts.crossedOutName ?? false,
      alteredMasterRegister: opts.alteredMasterRegister ?? false,
      paResponses: opts.answeredRollCall ? ['answered'] : [],
    },
  };
}

describe('Period 5 — The Last Attendance & Campaign Endings', () => {
  it('advances Period 4 -> Period 5 raising layer to 5, tension to 78, and exposing 5 Period 5 archive records', () => {
    let p4 = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 4);
    p4 = QuarantineSystem.executeQuarantine(p4, 'dop_401_daniel', 'en', 20).state;
    p4 = { ...p4, periodPhase: 'escaped' };

    expect(CampaignDirector.canAdvanceToNextPeriod(p4)).toBe(true);
    expect(getArchiveEntryOrder(5)).toEqual([
      'emp_1994_daniel',
      'halcyon_contract_daniel',
      'photo_1994_daniel',
      'dop_401_daniel',
      'tch_301_brennan',
    ]);

    const bus = new EventBus();
    const director = new HorrorDirector(
      bus,
      {
        ...createInitialGameState(),
        layer: 4,
        investigation: p4,
      },
      () => 'en',
    );

    const p5 = director.advanceToNextPeriod(200);
    expect(p5.layer).toBe(5);
    expect(p5.tension).toBeGreaterThanOrEqual(78);
    expect(p5.investigation.period).toBe(5);
    expect(p5.investigation.periodPhase).toBe('investigate');
    expect(p5.investigation.periodHistory).toHaveLength(1);
  });

  it('evaluates DEPARTURE (clean vs scarred), REPLACEMENT, and locked/unlocked CONTINUITY endings', () => {
    const cleanDep = buildCampaignSnapshot(
      ['correct_mimic', 'correct_mimic', 'correct_mimic', 'correct_mimic'],
      { crossedOutName: true },
    );
    const depCleanEval = EndingDirector.evaluateCampaignEnding(cleanDep);
    expect(depCleanEval.endingId).toBe('DEPARTURE');
    expect(depCleanEval.legacyEndingId).toBe('A_DISMISSED');
    expect(depCleanEval.variant).toBe('clean');

    const scarredDep = buildCampaignSnapshot(
      ['correct_mimic', 'wrong_innocent', 'correct_mimic', 'correct_mimic'],
      { crossedOutName: true },
    );
    const depScarredEval = EndingDirector.evaluateCampaignEnding(scarredDep);
    expect(depScarredEval.endingId).toBe('DEPARTURE');
    expect(depScarredEval.variant).toBe('scarred');

    const repState = buildCampaignSnapshot(
      ['correct_mimic', 'correct_mimic', 'correct_mimic', 'correct_mimic'],
      { answeredRollCall: true },
    );
    const repEval = EndingDirector.evaluateCampaignEnding(repState);
    expect(repEval.endingId).toBe('REPLACEMENT');
    expect(repEval.legacyEndingId).toBe('B_PRESENT');

    // Multiple wrong votes & low deductions keep Continuity locked
    const lockedCont = buildCampaignSnapshot(
      ['wrong_innocent', 'wrong_innocent', 'correct_mimic', 'wrong_innocent'],
      { linkedPerPeriod: 0, queriedIds: [] },
    );
    expect(EndingDirector.canUnlockContinuity(lockedCont)).toBe(false);
    expect(
      EndingDirector.evaluateCampaignEnding({
        ...lockedCont,
        ledger: { ...lockedCont.ledger, alteredMasterRegister: true },
      }).endingId,
    ).toBe('DEPARTURE');

    // Understanding Continuity & <= 1 wrong vote unlocks Ending C
    const unlockedCont = buildCampaignSnapshot(
      ['correct_mimic', 'correct_mimic', 'correct_mimic', 'wrong_innocent'],
      {
        linkedPerPeriod: 1,
        queriedIds: ['halcyon_contract_daniel'],
        alteredMasterRegister: true,
      },
    );
    expect(EndingDirector.canUnlockContinuity(unlockedCont)).toBe(true);
    const contEval = EndingDirector.evaluateCampaignEnding(unlockedCont);
    expect(contEval.endingId).toBe('CONTINUITY');
    expect(contEval.legacyEndingId).toBe('C_NEW_TEACHER');
    expect(contEval.variant).toBe('scarred');
  });

  it('emits localized EN & UZ campaignStats endings in Period 5 while preserving legacy Period 1 endings', () => {
    const busUz = new EventBus();
    const uzPayloads: GameEventMap['ending:triggered'][] = [];
    busUz.on('ending:triggered', (e) => uzPayloads.push(e));

    const contState = buildCampaignSnapshot(
      ['correct_mimic', 'correct_mimic', 'correct_mimic', 'correct_mimic'],
      { queriedIds: ['halcyon_contract_daniel'] },
    );
    const hdUz = new HorrorDirector(busUz, contState, () => 'uz');
    const regAction = hdUz.onMasterRegisterAction('sign_dismissed', 300);
    expect(regAction.state.ledger.alteredMasterRegister).toBe(true);
    expect(regAction.immediateEnding).toBe(false);

    const triggeredUz = hdUz.triggerEnding(400);
    expect(triggeredUz.endingId).toBe('C_NEW_TEACHER');
    expect(uzPayloads).toHaveLength(1);
    expect(uzPayloads[0]!.title).toBe('UZVIYLIK');
    expect(uzPayloads[0]!.campaignStats).toBeDefined();
    expect(uzPayloads[0]!.campaignStats!.correctPeriods).toBe(4);
    expect(uzPayloads[0]!.campaignStats!.totalPeriods).toBe(4);

    // Immediate REPLACEMENT ending via mark_present
    const busEn = new EventBus();
    const enPayloads: GameEventMap['ending:triggered'][] = [];
    busEn.on('ending:triggered', (e) => enPayloads.push(e));
    const hdEn = new HorrorDirector(busEn, contState, () => 'en');
    const repRes = hdEn.onMasterRegisterAction('mark_present', 500);
    expect(repRes.immediateEnding).toBe(true);
    expect(enPayloads[0]!.title).toBe('THE REPLACEMENT');
    expect(enPayloads[0]!.campaignStats).toBeDefined();

    // Legacy Period 1 ending keeps campaignStats undefined
    const busLegacy = new EventBus();
    const legacyPayloads: GameEventMap['ending:triggered'][] = [];
    busLegacy.on('ending:triggered', (e) => legacyPayloads.push(e));
    const hdLegacy = new HorrorDirector(busLegacy, createInitialGameState(100), () => 'en');
    hdLegacy.triggerEnding(600);
    expect(legacyPayloads[0]!.title).toBe('DISMISSED');
    expect(legacyPayloads[0]!.campaignStats).toBeUndefined();
  });

  it('defines Attendance Hall patrol waypoints and farthest hunt corner inside Hall bounds', () => {
    expect(ATTENDANCE_HALL_PATROL_WAYPOINTS).toHaveLength(4);
    for (const wp of ATTENDANCE_HALL_PATROL_WAYPOINTS) {
      expect(Math.abs(wp.x)).toBeLessThan(6.8);
      expect(Math.abs(wp.z)).toBeLessThan(9.5);
    }

    const corner = pickFarthestHuntCorner(-1.05, 8.2, 'attendance_hall');
    expect(corner).toEqual([-5.6, 0, -5.8]);
  });
});

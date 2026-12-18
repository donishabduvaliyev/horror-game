import { describe, expect, it } from 'vitest';
import {
  getArchiveEntryOrder,
  getCharactersForPeriod,
} from '../src/characters/CharacterDatabase.ts';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createDefaultInvestigationState, createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { QuarantineSystem } from '../src/infection/QuarantineSystem.ts';
import { DeductionEngine } from '../src/investigation/DeductionEngine.ts';
import { CampaignDirector } from '../src/narrative/CampaignDirector.ts';

describe('CampaignDirector & Period 2 (Nobody Remembers)', () => {
  it('advances Period 1 -> Period 2 preserving profiler & history while applying spillover on wrong Period 1 vote', () => {
    let p1 = createDefaultInvestigationState(19941114);
    p1 = IdentitySimulator.queryArchiveRecord(p1, 'stu_204_oliver', 'en', 10).state;
    p1 = QuarantineSystem.executeQuarantine(p1, 'stu_204_maya', 'en', 20).state;
    p1 = { ...p1, periodPhase: 'escaped' };

    expect(CampaignDirector.canAdvanceToNextPeriod(p1)).toBe(true);
    const p2 = CampaignDirector.advanceToPeriod(p1, 2);

    expect(p2.period).toBe(2);
    expect(p2.periodPhase).toBe('investigate');
    expect(p2.evidence).toEqual([]);
    expect(p2.periodHistory).toHaveLength(1);
    expect(p2.periodHistory[0]!.outcome).toBe('wrong_innocent');
    expect(p2.profiler.countermeasure).toBe(p1.profiler.countermeasure);

    // Cross-period spillover on wrong Period 1 vote exposes Nora Lind slightly
    expect(p2.infectionMap['stu_205_nora']?.infectionLevel).toBe(25);
    expect(p2.infectionMap['stu_205_sam']?.identityStatus).toBe('mimic');
    expect(Object.keys(p2.npcStates)).toHaveLength(7);
  });

  it('exposes Period 2 roster, 9 archive entries, and all 4 Period 2 contradictions in EN and UZ', () => {
    expect(getCharactersForPeriod(2)).toHaveLength(7);
    expect(getArchiveEntryOrder(2)).toHaveLength(9);
    expect(getArchiveEntryOrder(2)).toContain('dup_206_sam');

    let inv = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 2);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_205_sam', 'en', 10).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'dup_206_sam', 'en', 20).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_205_sam', 'en', 30).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_205_nora', 'peers', 'en', 40).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_206_iris', 'peers', 'en', 50).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_205_sam', 'personal', 'en', 60).state;
    inv = DialogueSystem.askQuestion(inv, 'tch_205_hale', 'peers', 'en', 70).state;

    const rDup = DeductionEngine.linkEvidencePair(inv, 'archive_stu_205_sam', 'archive_dup_206_sam', 'en', 80);
    expect(rDup.result.status).toBe('contradiction_confirmed');
    inv = rDup.state;

    const rAlibi = DeductionEngine.linkEvidencePair(inv, 'talk_stu_205_nora_peers', 'talk_stu_206_iris_peers', 'uz', 90);
    expect(rAlibi.result.status).toBe('contradiction_confirmed');
    if (rAlibi.result.status === 'contradiction_confirmed') {
      expect(rAlibi.result.summary).toContain('ZIDDIYAT');
    }
    inv = rAlibi.state;

    const rLoop = DeductionEngine.linkEvidencePair(inv, 'nb_stu_205_sam', 'talk_stu_205_sam_personal', 'en', 100);
    expect(rLoop.result.status).toBe('contradiction_confirmed');
    inv = rLoop.state;

    const rHale = DeductionEngine.linkEvidencePair(inv, 'talk_tch_205_hale_peers', 'archive_dup_206_sam', 'en', 110);
    expect(rHale.result.status).toBe('contradiction_confirmed');
    expect(rHale.state.linkedDeductions).toHaveLength(4);
  });

  it('resolves Period 2 Quarantine cleanly for Samuel Ortiz vs Nora fallout & HorrorDirector advancement', () => {
    const p2Base = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 2);
    const wrongVote = QuarantineSystem.executeQuarantine(p2Base, 'stu_205_nora', 'en', 100);
    expect(wrongVote.outcome).toBe('wrong_innocent');
    expect(wrongVote.consequence.alteredWitnessId).toBe('tch_205_hale');
    expect(wrongVote.consequence.alienatedNpcIds).toContain('stu_205_claire');
    expect(wrongVote.consequence.alienatedNpcIds).toContain('tch_205_hale');

    const haleRefuse = DialogueSystem.askQuestion(wrongVote.state, 'tch_205_hale', 'lesson', 'en', 120);
    expect(haleRefuse.refused).toBe(true);

    const bus = new EventBus();
    const advancedEvents: GameEventMap['period:advanced'][] = [];
    bus.on('period:advanced', (e) => advancedEvents.push(e));

    const hd = new HorrorDirector(bus, createInitialGameState(1000), () => 'en');
    hd.submitQuarantineVote('stu_204_oliver', 1100);
    hd.completePeriodEscape(1200);
    const next = hd.advanceToNextPeriod(1300);

    expect(next.investigation.period).toBe(2);
    expect(advancedEvents).toHaveLength(1);
    expect(advancedEvents[0]!.period).toBe(2);
  });
});

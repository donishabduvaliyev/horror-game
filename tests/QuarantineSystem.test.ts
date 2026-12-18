import { describe, expect, it } from 'vitest';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createInitialGameState, createDefaultInvestigationState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { QuarantineSystem } from '../src/infection/QuarantineSystem.ts';

describe('QuarantineSystem & HorrorDirector Milestones 2–3', () => {
  it('applies full wrong-innocent fallout: alienates friends, adds altered witness log & spreads infection', () => {
    const base = createDefaultInvestigationState(19941114);
    const res = QuarantineSystem.executeQuarantine(base, 'stu_204_maya', 'en', 100);

    expect(res.outcome).toBe('wrong_innocent');
    expect(res.consequence.alienatedNpcIds).toContain('stu_204_evelyn');
    expect(res.consequence.alteredWitnessId).toBe('tch_204_vance');
    expect(res.consequence.infectedSpreadTargetId).toBe('stu_204_thomas');
    expect(res.alteredEvidence?.id).toBe('altered_witness_tch_204_vance');
    expect(res.alteredEvidence?.classification).toBe('disputed');
    expect(res.state.infectionMap['stu_204_evelyn']?.refusedCooperation).toBe(true);
    expect(res.state.infectionMap['tch_204_vance']?.statementAltered).toBe(true);

    // Alienated witness refuses questions
    const evelynReply = DialogueSystem.askQuestion(res.state, 'stu_204_evelyn', 'personal', 'en', 200);
    expect(evelynReply.refused).toBe(true);
  });

  it('contains infection cleanly when Oliver is quarantined', () => {
    const base = createDefaultInvestigationState(19941114);
    const res = QuarantineSystem.executeQuarantine(base, 'stu_204_oliver', 'en', 100);

    expect(res.outcome).toBe('correct_mimic');
    expect(res.consequence.summaryKey).toBe('correct_contained');
    expect(res.consequence.alienatedNpcIds).toEqual([]);
    expect(res.alteredEvidence).toBeNull();
    expect(res.consequence.infectedSpreadTargetId).toBeNull();
    expect(res.state.npcStates['stu_204_maya']!.trust).toBeGreaterThan(base.npcStates['stu_204_maya']!.trust);
  });

  it('emits deduction:linked, quarantine:consequence, and infection:propagated through HorrorDirector', () => {
    const bus = new EventBus();
    const linked: GameEventMap['deduction:linked'][] = [];
    const consequences: GameEventMap['quarantine:consequence'][] = [];
    const spreads: GameEventMap['infection:propagated'][] = [];

    bus.on('deduction:linked', (e) => linked.push(e));
    bus.on('quarantine:consequence', (e) => consequences.push(e));
    bus.on('infection:propagated', (e) => spreads.push(e));

    const hd = new HorrorDirector(bus, createInitialGameState(1000), () => 'en');
    hd.queryArchiveRecord('stu_204_oliver', 1010);
    hd.inspectStudentNotebook('stu_204_oliver', 1020);

    const linkOut = hd.linkEvidencePair('archive_stu_204_oliver', 'nb_stu_204_oliver', 1030);
    expect(linkOut.result.status).toBe('contradiction_confirmed');
    expect(linked).toHaveLength(1);
    expect(linked[0]!.contradictionId).toBe('oliver_handedness_vs_archive');

    // Also verify IdentitySimulator wrapper remains aligned
    expect(IdentitySimulator.isActualMimic('stu_204_oliver')).toBe(true);

    hd.submitQuarantineVote('stu_204_maya', 1040);
    expect(consequences).toHaveLength(1);
    expect(consequences[0]!.outcome).toBe('wrong_innocent');
    expect(consequences[0]!.alienatedCount).toBeGreaterThanOrEqual(2);
    expect(spreads).toHaveLength(1);
    expect(hd.getEscapeHuntSpeedMultiplier()).toBeGreaterThan(1.0);
  });
});

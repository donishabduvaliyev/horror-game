import { describe, expect, it } from 'vitest';
import {
  getArchiveEntryOrder,
  getCharactersForPeriod,
} from '../src/characters/CharacterDatabase.ts';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { EventBus } from '../src/core/EventBus.ts';
import { createDefaultInvestigationState, createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { MimicSystem } from '../src/infection/MimicSystem.ts';
import { QuarantineSystem } from '../src/infection/QuarantineSystem.ts';
import { DeductionEngine } from '../src/investigation/DeductionEngine.ts';
import { pickFarthestHuntCorner } from '../src/investigation/EscapeHuntHelper.ts';
import { CampaignDirector } from '../src/narrative/CampaignDirector.ts';
import { INFINITE_CLASSROOM_PATROL_WAYPOINTS } from '../src/survival/SubstituteAI.ts';

describe('Period 4 — The School Remembers (Infinite Wing)', () => {
  it('exposes Period 4 roster (5 characters, Seat 21 Daniel doppelganger) and 8 archive entries', () => {
    const roster = getCharactersForPeriod(4);
    expect(roster).toHaveLength(5);
    expect(roster.find((c) => c.id === 'dop_401_daniel')?.isMimic).toBe(true);
    expect(roster.filter((c) => !c.isMimic)).toHaveLength(4);

    const archiveOrder = getArchiveEntryOrder(4);
    expect(archiveOrder).toHaveLength(8);
    expect(archiveOrder).toContain('dop_401_daniel');
    expect(archiveOrder).toContain('halcyon_contract_daniel');
    expect(archiveOrder).toContain('emp_1994_daniel');
  });

  it('advances Period 3 -> Period 4 with spillover on wrong vote, primes impersonator, and raises layer to 4', () => {
    let p3 = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 3);
    p3 = QuarantineSystem.executeQuarantine(p3, 'stf_301_grant', 'en', 20).state;
    p3 = { ...p3, periodPhase: 'escaped' };

    expect(CampaignDirector.canAdvanceToNextPeriod(p3)).toBe(true);

    const bus = new EventBus();
    const director = new HorrorDirector(
      bus,
      {
        ...createInitialGameState(),
        layer: 3,
        investigation: p3,
      },
      () => 'en',
    );

    const p4Snap = director.advanceToNextPeriod(100);
    expect(p4Snap.layer).toBe(4);
    expect(p4Snap.investigation.period).toBe(4);
    expect(p4Snap.investigation.periodPhase).toBe('investigate');
    expect(p4Snap.investigation.periodHistory).toHaveLength(1);
    expect(p4Snap.investigation.infectionMap['mem_401_clara']?.infectionLevel).toBe(25);
    expect(p4Snap.investigation.activeImpersonatorNpcId).not.toBeNull();
  });

  it('logs Period 4 archive, notebooks, DSLR, dialogue attribution, and all 4 contradictions in EN and UZ', () => {
    let inv = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 4);

    inv = IdentitySimulator.queryArchiveRecord(inv, 'dop_401_daniel', 'en', 10).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'halcyon_contract_daniel', 'en', 15).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'emp_1994_daniel', 'en', 20).state;

    const charterRec = inv.evidence.find((e) => e.id === 'archive_halcyon_contract_daniel');
    expect(charterRec?.classification).toBe('disputed');
    expect(charterRec?.subjectId).toBe('emp_1994_daniel');

    inv = IdentitySimulator.inspectNotebook(inv, 'dop_401_daniel', 'en', 25).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'mem_401_arthur', 'en', 30).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'mem_401_elena', 'en', 35).state;

    const elenaNb = inv.evidence.find((e) => e.id === 'nb_mem_401_elena');
    expect(elenaNb?.classification).toBe('disputed');
    expect(elenaNb?.subjectId).toBe('dop_401_daniel');
    expect(elenaNb?.relatedEvidenceIds).toContain('archive_dop_401_daniel');

    inv = IdentitySimulator.recordDslrSubjectEvidence(
      inv,
      'dop_401_daniel',
      'data:daniel-double',
      'en',
      40,
    ).state;
    const dslrRec = inv.evidence.find((e) => e.id === 'dslr_dop_401_daniel');
    expect(dslrRec?.title).toContain('Seat 21');

    inv = DialogueSystem.askQuestion(inv, 'dop_401_daniel', 'personal', 'en', 45).state;
    inv = DialogueSystem.askQuestion(inv, 'dop_401_daniel', 'lesson', 'en', 50).state;
    inv = DialogueSystem.askQuestion(inv, 'mem_401_clara', 'peers', 'en', 55).state;
    inv = DialogueSystem.askQuestion(inv, 'mem_401_arthur', 'peers', 'en', 60).state;
    inv = DialogueSystem.askQuestion(inv, 'mem_401_elena', 'peers', 'en', 65).state;
    inv = DialogueSystem.askQuestion(inv, 'tch_401_mercer', 'lesson', 'en', 70).state;

    expect(inv.evidence.find((e) => e.id === 'talk_mem_401_clara_peers')?.subjectId).toBe(
      'dop_401_daniel',
    );
    expect(inv.evidence.find((e) => e.id === 'talk_tch_401_mercer_lesson')?.subjectId).toBe(
      'emp_1994_daniel',
    );
    expect(inv.evidence.find((e) => e.id === 'talk_tch_401_mercer_lesson')?.classification).toBe(
      'disputed',
    );

    const r1 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_dop_401_daniel_personal',
      'nb_mem_401_elena',
      'en',
      75,
    );
    expect(r1.result.status).toBe('contradiction_confirmed');
    inv = r1.state;

    const r2 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_dop_401_daniel_lesson',
      'nb_mem_401_arthur',
      'uz',
      80,
    );
    expect(r2.result.status).toBe('contradiction_confirmed');
    if (r2.result.status === 'contradiction_confirmed') {
      expect(r2.result.summary).toContain('ZIDDIYAT');
    }
    inv = r2.state;

    const r3 = DeductionEngine.linkEvidencePair(
      inv,
      'archive_halcyon_contract_daniel',
      'archive_emp_1994_daniel',
      'en',
      85,
    );
    expect(r3.result.status).toBe('contradiction_confirmed');
    inv = r3.state;

    const r4 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_mem_401_clara_peers',
      'nb_dop_401_daniel',
      'uz',
      90,
    );
    expect(r4.result.status).toBe('contradiction_confirmed');
    expect(r4.state.linkedDeductions).toHaveLength(4);
    expect(DeductionEngine.getCaseStrength(r4.state, 'dop_401_daniel')).toBe('compelling');
  });

  it('configures dop_401_daniel mimic tells, wrong-vote Mercer fallout, waypoints, and hunt corners', () => {
    const inv = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 4);
    const mimicProfile = MimicSystem.getTellProfile('dop_401_daniel', inv);
    expect(mimicProfile).not.toBeNull();
    expect(mimicProfile!.tells).toContain('handedness_flip');
    expect(mimicProfile!.tells).toContain('dslr_silhouette');
    expect(mimicProfile!.stareChance).toBe(0.85);

    const wrong = QuarantineSystem.executeQuarantine(inv, 'mem_401_clara', 'en', 50);
    expect(wrong.outcome).toBe('wrong_innocent');
    expect(wrong.consequence.alteredWitnessId).toBe('tch_401_mercer');

    expect(INFINITE_CLASSROOM_PATROL_WAYPOINTS).toHaveLength(4);
    for (const wp of INFINITE_CLASSROOM_PATROL_WAYPOINTS) {
      expect(Math.abs(wp.x)).toBeLessThan(4.2);
      expect(Math.abs(wp.z)).toBeLessThan(4.0);
    }

    const corner = pickFarthestHuntCorner(-3.45, 2.6, 'infinite_classroom');
    expect(corner).toEqual([2.75, 0, -3.35]);
  });
});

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
import { FACULTY_OFFICE_PATROL_WAYPOINTS } from '../src/survival/SubstituteAI.ts';

describe('Period 3 — The Continuity Project (Faculty Office)', () => {
  it('exposes Period 3 roster (5 faculty, Dr. Brennan as mimic) and 7 archive entries including photo_1994_daniel', () => {
    const roster = getCharactersForPeriod(3);
    expect(roster).toHaveLength(5);
    expect(roster.find((c) => c.id === 'tch_301_brennan')?.isMimic).toBe(true);
    expect(roster.filter((c) => !c.isMimic)).toHaveLength(4);

    const archiveOrder = getArchiveEntryOrder(3);
    expect(archiveOrder).toHaveLength(7);
    expect(archiveOrder).toContain('tch_301_brennan');
    expect(archiveOrder).toContain('photo_1994_daniel');
    expect(archiveOrder).toContain('emp_1994_daniel');
  });

  it('advances Period 2 -> Period 3 with spillover on wrong vote, primes impersonator, and raises layer to 3', () => {
    let p2 = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 2);
    p2 = QuarantineSystem.executeQuarantine(p2, 'stu_205_nora', 'en', 20).state;
    p2 = { ...p2, periodPhase: 'escaped' };

    expect(CampaignDirector.canAdvanceToNextPeriod(p2)).toBe(true);

    const bus = new EventBus();
    const director = new HorrorDirector(
      bus,
      {
        ...createInitialGameState(),
        layer: 2,
        investigation: p2,
      },
      () => 'en',
    );

    const p3Snap = director.advanceToNextPeriod(100);
    expect(p3Snap.layer).toBe(3);
    expect(p3Snap.investigation.period).toBe(3);
    expect(p3Snap.investigation.periodPhase).toBe('investigate');
    expect(p3Snap.investigation.periodHistory).toHaveLength(1);
    expect(p3Snap.investigation.infectionMap['stf_301_cross']?.infectionLevel).toBe(25);
    expect(p3Snap.investigation.activeImpersonatorNpcId).not.toBeNull();
  });

  it('logs Period 3 archive, notebooks, DSLR, dialogue attribution, and all 4 contradictions in EN and UZ', () => {
    let inv = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 3);

    inv = IdentitySimulator.queryArchiveRecord(inv, 'tch_301_brennan', 'en', 10).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'photo_1994_daniel', 'en', 15).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'emp_1994_daniel', 'en', 20).state;

    const photoRec = inv.evidence.find((e) => e.id === 'archive_photo_1994_daniel');
    expect(photoRec?.classification).toBe('disputed');
    expect(photoRec?.subjectId).toBe('tch_301_brennan');

    inv = IdentitySimulator.inspectNotebook(inv, 'stf_301_keller', 'en', 25).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stf_301_wade', 'en', 30).state;
    const wadeNb = inv.evidence.find((e) => e.id === 'nb_stf_301_wade');
    expect(wadeNb?.classification).toBe('disputed');
    expect(wadeNb?.subjectId).toBe('tch_301_brennan');
    expect(wadeNb?.relatedEvidenceIds).toContain('archive_tch_301_brennan');

    inv = IdentitySimulator.recordDslrSubjectEvidence(
      inv,
      'tch_301_brennan',
      'data:brennan',
      'en',
      35,
    ).state;
    const dslrRec = inv.evidence.find((e) => e.id === 'dslr_tch_301_brennan');
    expect(dslrRec?.title).toContain('Brennan');

    inv = DialogueSystem.askQuestion(inv, 'tch_301_brennan', 'lesson', 'en', 40).state;
    inv = DialogueSystem.askQuestion(inv, 'tch_301_brennan', 'personal', 'en', 45).state;
    inv = DialogueSystem.askQuestion(inv, 'stf_301_wade', 'peers', 'en', 50).state;
    inv = DialogueSystem.askQuestion(inv, 'stf_301_keller', 'peers', 'en', 55).state;
    inv = DialogueSystem.askQuestion(inv, 'stf_301_cross', 'peers', 'en', 60).state;

    expect(inv.evidence.find((e) => e.id === 'talk_stf_301_wade_peers')?.subjectId).toBe(
      'tch_301_brennan',
    );
    expect(inv.evidence.find((e) => e.id === 'talk_tch_301_brennan_lesson')?.classification).toBe(
      'disputed',
    );

    const r1 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_tch_301_brennan_lesson',
      'archive_tch_301_brennan',
      'en',
      70,
    );
    expect(r1.result.status).toBe('contradiction_confirmed');
    inv = r1.state;

    const r2 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_tch_301_brennan_personal',
      'nb_stf_301_keller',
      'uz',
      75,
    );
    expect(r2.result.status).toBe('contradiction_confirmed');
    if (r2.result.status === 'contradiction_confirmed') {
      expect(r2.result.summary).toContain('ZIDDIYAT');
    }
    inv = r2.state;

    const r3 = DeductionEngine.linkEvidencePair(
      inv,
      'talk_stf_301_wade_peers',
      'nb_stf_301_wade',
      'en',
      80,
    );
    expect(r3.result.status).toBe('contradiction_confirmed');
    inv = r3.state;

    const r4 = DeductionEngine.linkEvidencePair(
      inv,
      'archive_photo_1994_daniel',
      'archive_emp_1994_daniel',
      'uz',
      85,
    );
    expect(r4.result.status).toBe('contradiction_confirmed');
    expect(r4.state.linkedDeductions).toHaveLength(4);
    expect(DeductionEngine.getCaseStrength(r4.state, 'tch_301_brennan')).toBe('compelling');
  });

  it('configures Brennan mimic tells, wrong-vote stf_301_cross fallout, and Faculty Office patrol waypoints', () => {
    const inv = CampaignDirector.advanceToPeriod(createDefaultInvestigationState(19941114), 3);
    const mimicProfile = MimicSystem.getTellProfile('tch_301_brennan', inv);
    expect(mimicProfile).not.toBeNull();
    expect(mimicProfile!.tells).toContain('flat_affect');
    expect(mimicProfile!.tells).toContain('dslr_silhouette');
    expect(mimicProfile!.stareChance).toBe(0.8);

    const wrong = QuarantineSystem.executeQuarantine(inv, 'stf_301_grant', 'en', 50);
    expect(wrong.outcome).toBe('wrong_innocent');
    expect(wrong.consequence.alteredWitnessId).toBe('stf_301_cross');

    expect(FACULTY_OFFICE_PATROL_WAYPOINTS).toHaveLength(4);
    for (const wp of FACULTY_OFFICE_PATROL_WAYPOINTS) {
      expect(Math.abs(wp.x)).toBeLessThan(3.2);
      expect(Math.abs(wp.z)).toBeLessThan(3.0);
    }

    const corner = pickFarthestHuntCorner(2.25, 1.6, 'faculty_office');
    expect(Math.abs(corner[0])).toBeLessThanOrEqual(2.5);
    expect(Math.abs(corner[2])).toBeLessThanOrEqual(2.5);
  });
});

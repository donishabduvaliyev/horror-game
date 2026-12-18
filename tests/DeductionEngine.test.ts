import { describe, expect, it } from 'vitest';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { DeductionEngine } from '../src/investigation/DeductionEngine.ts';

describe('DeductionEngine', () => {
  it('links contradicting Oliver records symmetrically and rejects duplicates or self-links', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 10).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 20).state;

    // Self-link is rejected
    const selfRes = DeductionEngine.linkEvidencePair(inv, 'archive_stu_204_oliver', 'archive_stu_204_oliver', 'en', 25);
    expect(selfRes.result.status).toBe('no_link');

    // Reverse order still matches oliver_handedness_vs_archive
    const linkRes = DeductionEngine.linkEvidencePair(inv, 'nb_stu_204_oliver', 'archive_stu_204_oliver', 'en', 30);
    expect(linkRes.result.status).toBe('contradiction_confirmed');
    if (linkRes.result.status === 'contradiction_confirmed') {
      expect(linkRes.result.alreadyLinked).toBe(false);
      expect(linkRes.result.deduction.contradictionId).toBe('oliver_handedness_vs_archive');
    }
    expect(linkRes.state.linkedDeductions).toHaveLength(1);
    expect(linkRes.state.npcStates['stu_204_oliver']!.suspicion).toBe(25);

    // Duplicate link in opposite order returns alreadyLinked: true without adding a second entry
    const dupRes = DeductionEngine.linkEvidencePair(
      linkRes.state,
      'archive_stu_204_oliver',
      'nb_stu_204_oliver',
      'en',
      40,
    );
    expect(dupRes.result.status).toBe('contradiction_confirmed');
    if (dupRes.result.status === 'contradiction_confirmed') {
      expect(dupRes.result.alreadyLinked).toBe(true);
    }
    expect(dupRes.state.linkedDeductions).toHaveLength(1);
  });

  it('distinguishes same-subject corroboration from unrelated records and computes CaseStrength', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_maya', 'en', 10).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_maya', 'en', 20).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_thomas', 'en', 30).state;

    const corr = DeductionEngine.linkEvidencePair(inv, 'archive_stu_204_maya', 'nb_stu_204_maya', 'en', 40);
    expect(corr.result.status).toBe('corroborated');

    const unrelated = DeductionEngine.linkEvidencePair(inv, 'archive_stu_204_maya', 'archive_stu_204_thomas', 'en', 50);
    expect(unrelated.result.status).toBe('no_link');

    expect(DeductionEngine.getCaseStrength(inv, 'stu_204_oliver')).toBe('thin');
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 60).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 70).state;
    expect(DeductionEngine.getCaseStrength(inv, 'stu_204_oliver')).toBe('developing');

    inv = DeductionEngine.linkEvidencePair(inv, 'archive_stu_204_oliver', 'nb_stu_204_oliver', 'en', 80).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'personal', 'en', 90).state;
    inv = DeductionEngine.linkEvidencePair(inv, 'archive_stu_204_oliver', 'talk_stu_204_oliver_personal', 'en', 100).state;
    expect(DeductionEngine.getLinkedDeductionsForSubject(inv, 'stu_204_oliver')).toHaveLength(2);
    expect(DeductionEngine.getCaseStrength(inv, 'stu_204_oliver')).toBe('compelling');
  });

  it('supports DSLR silhouette and Maya nickname contradictions in EN and UZ', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'uz', 10).state;
    inv = IdentitySimulator.recordDslrSubjectEvidence(inv, 'stu_204_oliver', 'data:a', 'uz', 20).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_maya', 'uz', 30).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'personal', 'uz', 40).state;

    const r1 = DeductionEngine.linkEvidencePair(inv, 'dslr_stu_204_oliver', 'archive_stu_204_oliver', 'uz', 50);
    expect(r1.result.status).toBe('contradiction_confirmed');
    if (r1.result.status === 'contradiction_confirmed') {
      expect(r1.result.summary).toContain('ZIDDIYAT');
    }

    const r2 = DeductionEngine.linkEvidencePair(r1.state, 'nb_stu_204_maya', 'talk_stu_204_oliver_personal', 'en', 60);
    expect(r2.result.status).toBe('contradiction_confirmed');
    if (r2.result.status === 'contradiction_confirmed') {
      expect(r2.result.deduction.contradictionId).toBe('oliver_nickname_vs_personal');
      expect(r2.result.summary).toContain('Olly');
    }
  });
});

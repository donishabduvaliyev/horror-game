import { describe, expect, it } from 'vitest';
import { DialogueSystem } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { EvidenceManager } from '../src/investigation/EvidenceManager.ts';

describe('EvidenceManager', () => {
  it('deduplicates repeated evidence IDs and updates suspect marks immutably', () => {
    const init = createDefaultInvestigationState(19941114);
    const r1 = IdentitySimulator.queryArchiveRecord(init, 'stu_204_oliver', 'en', 10);
    const dup = EvidenceManager.addEvidence(r1.state, r1.evidenceAdded!);
    expect(dup.added).toBe(false);
    expect(dup.state.evidence).toHaveLength(1);
    expect(dup.state.dominantToolCounts.archive).toBe(1);

    const marked = EvidenceManager.setSuspectMark(dup.state, 'stu_204_oliver', 'suspicious');
    expect(init.suspectMarks['stu_204_oliver']).toBeUndefined();
    expect(marked.suspectMarks['stu_204_oliver']).toBe('suspicious');
  });

  it('detects all three Oliver contradictions in EN and UZ using archive + notebook + dialogue', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 10).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 20).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'personal', 'en', 30).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'lesson', 'en', 40).state;

    const enFindings = EvidenceManager.detectContradictions(inv.evidence, 'en');
    expect(enFindings.map((c) => c.id)).toEqual([
      'oliver_mother_vs_archive',
      'oliver_attendance_vs_archive',
      'oliver_handedness_vs_archive',
    ]);

    const uzFindings = EvidenceManager.detectContradictions(inv.evidence, 'uz');
    expect(uzFindings).toHaveLength(3);
    expect(uzFindings[0]!.summary).not.toBe(enFindings[0]!.summary);
  });

  it('detects handedness and absence contradictions via Evelyn/Vance alt paths without archive', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 10).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_evelyn', 'peers', 'en', 20).state;
    inv = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'lesson', 'en', 30).state;
    inv = DialogueSystem.askQuestion(inv, 'tch_204_vance', 'lesson', 'en', 40).state;

    const findings = EvidenceManager.detectContradictions(inv.evidence, 'en');
    expect(findings.map((f) => f.id)).toEqual([
      'oliver_attendance_vs_archive',
      'oliver_handedness_vs_archive',
    ]);
    expect(findings[0]!.evidenceIds[0]).toBe('talk_tch_204_vance_lesson');
    expect(findings[1]!.evidenceIds[0]).toBe('talk_stu_204_evelyn_peers');
  });

  it('reports dominant investigative tool accurately', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.recordDslrSubjectEvidence(inv, 'stu_204_oliver', 'data:a', 'en', 10).state;
    inv = IdentitySimulator.recordDslrSubjectEvidence(inv, 'stu_204_maya', 'data:b', 'en', 20).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 30).state;
    expect(EvidenceManager.getDominantTool(inv)).toBe('dslr');
  });
});

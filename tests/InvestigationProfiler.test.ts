import { describe, expect, it } from 'vitest';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { InvestigationProfiler } from '../src/investigation/InvestigationProfiler.ts';

describe('InvestigationProfiler', () => {
  it('maps each investigative tool to the matching Substitute countermeasure deterministically', () => {
    expect(InvestigationProfiler.mapToolToCountermeasure('dslr')).toBe('corrupt_dslr');
    expect(InvestigationProfiler.mapToolToCountermeasure('archive')).toBe('tamper_archive');
    expect(InvestigationProfiler.mapToolToCountermeasure('interrogation')).toBe('impersonate_witness');
    expect(InvestigationProfiler.mapToolToCountermeasure('notebook')).toBe('rewrite_notebook');

    const tied = InvestigationProfiler.computeProfile({
      dslr: 2,
      archive: 2,
      interrogation: 1,
      notebook: 0,
    });
    expect(tied.dominantTool).toBe('dslr');
    expect(tied.relianceRatio).toBe(0.4);
    expect(tied.totalEvidenceActions).toBe(5);
  });

  it('automatically updates profiler snapshot on EvidenceManager additions & localizes EN/UZ notes', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 10).state;
    inv = IdentitySimulator.inspectNotebook(inv, 'stu_204_maya', 'en', 20).state;
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 30).state;

    expect(inv.profiler.dominantTool).toBe('notebook');
    expect(inv.profiler.countermeasure).toBe('rewrite_notebook');
    expect(inv.profiler.totalEvidenceActions).toBe(3);
    expect(inv.profiler.relianceRatio).toBe(0.67);

    const enNote = InvestigationProfiler.getLocalizedObservation(inv.profiler, 'en');
    const uzNote = InvestigationProfiler.getLocalizedObservation(inv.profiler, 'uz');
    expect(enNote).toContain('handwriting');
    expect(uzNote).toContain('husnixatini');
  });
});

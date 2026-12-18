import { describe, expect, it } from 'vitest';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { InfectionDirector } from '../src/infection/InfectionDirector.ts';
import { QuarantineSystem } from '../src/infection/QuarantineSystem.ts';

describe('InfectionDirector', () => {
  it('propagates hidden infection deterministically prioritizing close friends of active mimics', () => {
    const base = createDefaultInvestigationState(19941114);
    expect(InfectionDirector.getActiveMimicIds(base)).toEqual(['stu_204_oliver']);

    // Oliver's closeFriendIds is ['stu_204_maya']
    const spread = InfectionDirector.propagateMissedMimic(base, 'stu_204_thomas');
    expect(spread.sourceMimicId).toBe('stu_204_oliver');
    expect(spread.spreadTargetId).toBe('stu_204_maya');
    expect(spread.newLevel).toBe(45);
    expect(InfectionDirector.getHiddenRecord(spread.state, 'stu_204_maya')?.memoryIntegrity).toBe(72);

    // Identical inputs yield identical spread output
    const spreadRepeat = InfectionDirector.propagateMissedMimic(base, 'stu_204_thomas');
    expect(spreadRepeat.spreadTargetId).toBe(spread.spreadTargetId);
  });

  it('flips identityStatus to mimic when clamped exposure reaches >= 75 and scales hunt pressure', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = InfectionDirector.applyExposure(inv, 'stu_204_thomas', 80, 50);
    const rec = InfectionDirector.getHiddenRecord(inv, 'stu_204_thomas')!;
    expect(rec.infectionLevel).toBe(80);
    expect(rec.memoryIntegrity).toBe(50);
    expect(rec.identityStatus).toBe('mimic');
    expect(InfectionDirector.getActiveMimicIds(inv)).toContain('stu_204_thomas');

    const cleanContained = QuarantineSystem.executeQuarantine(createDefaultInvestigationState(), 'stu_204_oliver').state;
    expect(InfectionDirector.computePeriodPressure(cleanContained).huntSpeedMultiplier).toBe(1.0);

    const missed = QuarantineSystem.executeQuarantine(createDefaultInvestigationState(), 'stu_204_thomas').state;
    expect(InfectionDirector.computePeriodPressure(missed).huntSpeedMultiplier).toBeGreaterThan(1.0);
  });
});

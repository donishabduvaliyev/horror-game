import { describe, expect, it } from 'vitest';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { InfectionDirector } from '../src/infection/InfectionDirector.ts';
import { MimicSystem } from '../src/infection/MimicSystem.ts';

describe('MimicSystem', () => {
  it('returns authored Period 1 tells for Oliver and null for uninfected humans', () => {
    const inv = createDefaultInvestigationState(19941114);
    const oliver = MimicSystem.getTellProfile('stu_204_oliver', inv);
    expect(oliver).not.toBeNull();
    expect(oliver!.tells).toContain('prolonged_stare');
    expect(oliver!.tells).toContain('handedness_flip');
    expect(MimicSystem.hasTell('stu_204_oliver', 'dslr_silhouette', inv)).toBe(true);

    expect(MimicSystem.getTellProfile('stu_204_maya', inv)).toBeNull();
    expect(MimicSystem.hasTell('stu_204_maya', 'prolonged_stare', inv)).toBe(false);
  });

  it('assigns non-uniform deterministic tell profiles to newly converted mimics', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = InfectionDirector.applyExposure(inv, 'stu_204_maya', 80);
    inv = InfectionDirector.applyExposure(inv, 'stu_204_thomas', 80);

    const mayaA = MimicSystem.getTellProfile('stu_204_maya', inv);
    const mayaB = MimicSystem.getTellProfile('stu_204_maya', inv);
    const thomas = MimicSystem.getTellProfile('stu_204_thomas', inv);

    expect(mayaA).toEqual(mayaB);
    expect(mayaA!.tells.length).toBeGreaterThanOrEqual(2);
    expect(mayaA!.tells.length).toBeLessThanOrEqual(3);
    expect(thomas!.tells.length).toBeGreaterThanOrEqual(2);
    expect(mayaA!.tells).not.toEqual(thomas!.tells);
  });
});

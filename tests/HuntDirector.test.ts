import { describe, expect, it } from 'vitest';
import { HuntDirector } from '../src/survival/HuntDirector.ts';

describe('HuntDirector', () => {
  it('returns distinct encounter archetypes and escalating speed multipliers across Periods 1-5', () => {
    const p1 = HuntDirector.getEncounterConfig(1);
    const p2 = HuntDirector.getEncounterConfig(2);
    const p3 = HuntDirector.getEncounterConfig(3);
    const p4 = HuntDirector.getEncounterConfig(4);
    const p5 = HuntDirector.getEncounterConfig(5);

    expect(p1.archetype).toBe('brief_pursuit');
    expect(p2.archetype).toBe('stealth_sweep');
    expect(p3.archetype).toBe('active_pursuit');
    expect(p4.archetype).toBe('deceptive_impersonation');
    expect(p5.archetype).toBe('full_hunt');

    expect(p5.speedMultiplier).toBeGreaterThan(p1.speedMultiplier);
    expect(p3.allowImpersonation).toBe(true);
    expect(p1.allowImpersonation).toBe(false);
  });

  it('clamps infection speed scaling safely within [0.85, 1.32]', () => {
    const boosted = HuntDirector.getEncounterConfig(5, 1.5);
    expect(boosted.speedMultiplier).toBeLessThanOrEqual(1.32);

    const outOfRangePeriod = HuntDirector.getEncounterConfig(99, 0.5);
    expect(outOfRangePeriod.period).toBe(5);
    expect(outOfRangePeriod.speedMultiplier).toBeGreaterThanOrEqual(0.85);
  });
});

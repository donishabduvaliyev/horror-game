import { describe, expect, it } from 'vitest';
import { getStoryNightConfig, getEndlessNightConfig } from '../src/nightshift/NightShiftConfig.ts';
import {
  buildNightPlan,
  validateVisitorConsistency,
} from '../src/nightshift/EncounterDirector.ts';
import { NightShiftDirector } from '../src/nightshift/NightShiftDirector.ts';
import {
  VisitorMemoryStore,
  createDefaultNightShiftSave,
  recordRecurringDecision,
} from '../src/nightshift/VisitorMemoryStore.ts';
import { MicDetector } from '../src/nightshift/MicDetector.ts';
import { NIGHT_SHIFT_NAMED_COLLIDERS, getActiveNightShiftColliders } from '../src/world/rooms/nightShiftHubRoom.ts';
import { SubstituteChaseAI } from '../src/survival/SubstituteChaseAI.ts';
import { StealthSystem } from '../src/survival/StealthSystem.ts';
import { AtmosphereController } from '../src/world/AtmosphereController.ts';

describe('Night-Shift Reception Rebuild — Milestone 1', () => {
  it('validates all 5 Night 1 visitors and includes the mandatory 3-visitor identity trio', () => {
    const plan = buildNightPlan(getStoryNightConfig(1));
    expect(plan.visitors).toHaveLength(5);

    const byId = new Map(plan.visitors.map((v) => [v.id, v]));
    const bike = byId.get('vis_bicycle_boy');
    const walker = byId.get('vis_ceiling_walker');
    const perfect = byId.get('vis_perfect_visitor');

    expect(bike?.groundTruth).toBe('harmless_anomaly');
    expect(bike?.isRecurring).toBe(true);
    expect(walker?.groundTruth).toBe('harmless_anomaly');
    expect(walker?.visual.heightScale).toBe(1.58);
    expect(perfect?.groundTruth).toBe('mimic');
    expect(perfect?.idCard.hasBarcode).toBe(true);
    expect(perfect?.dslrAnomaly).toBe('twisted_expression');
    expect(perfect?.reflectionAnomaly).toBe('staring_while_away');

    // Consistency validator must reject corrupted innocent profiles
    const badHuman = {
      ...bike!,
      groundTruth: 'human' as const,
      idCard: { ...bike!.idCard, hasBarcode: false },
      dslrAnomaly: 'twisted_expression' as const,
    };
    const check = validateVisitorConsistency(badHuman);
    expect(check.valid).toBe(false);
    expect(check.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('runs a clean zero-lockdown Night 1 shift to 5:50 AM finale and 6:00 AM debrief', () => {
    const dir = new NightShiftDirector(createDefaultNightShiftSave(), getStoryNightConfig(1));
    dir.startNight(getStoryNightConfig(1));
    expect(dir.getSnapshot().phase).toBe('briefing');
    expect(dir.getSnapshot().clockLabel).toBe('12:00 AM');

    dir.skipBriefing();
    expect(dir.getSnapshot().phase).toBe('chores_idle');

    // Clear all 5 Night 1 visitors accurately
    const actions: Array<'approve' | 'quarantine' | 'flare'> = [
      'approve', // Hannah (human)
      'approve', // Bicycle Boy (harmless)
      'quarantine', // Oliver (mimic)
      'approve', // Ceiling Walker (harmless)
      'flare', // Perfect Visitor (mimic)
    ];

    for (let i = 0; i < actions.length; i++) {
      dir.skipToVisitor(i);
      expect(dir.getSnapshot().phase).toBe('desk_check');
      expect(dir.submitVerdict(actions[i]!)).toBe(true);
      expect(dir.getSnapshot().phase).toBe('verdict_resolve');
      dir.update(0.1);
      dir.update(0.1);
      // Step resolve timer to completion
      for (let t = 0; t < 40; t++) dir.update(0.1);
    }

    const snap = dir.getSnapshot();
    expect(snap.phase).toBe('shift_scare_finale');
    expect(snap.clockLabel).toBe('5:50 AM');
    expect(snap.approvedCorrect).toBe(3);
    expect(snap.quarantinedCorrect).toBe(1);
    expect(snap.flaredMimics).toBe(1);
    expect(snap.flareAmmo).toBe(1);
    expect(snap.nightCasualties).toHaveLength(0);

    // Advance 12s finale -> 6:00 AM shift_complete
    for (let t = 0; t < 130; t++) dir.update(0.1);
    expect(dir.getSnapshot().phase).toBe('shift_complete');
    expect(dir.getSnapshot().clockLabel).toBe('6:00 AM');
  });

  it('enforces the graduated hidden incidentLevel matrix and UV-on-human casualty lockdown', () => {
    const dir = new NightShiftDirector(createDefaultNightShiftSave(), getStoryNightConfig(1));
    dir.startNight(getStoryNightConfig(1));

    // Wrong quarantine on Hannah -> incident +1 (no lockdown yet)
    dir.skipToVisitor(0);
    dir.submitVerdict('quarantine');
    for (let t = 0; t < 30; t++) dir.update(0.1);
    expect(dir.getSnapshot().incidentLevel).toBe(1);
    expect(dir.getSnapshot().nightCasualties).toContain('vis_hannah_ellis');
    expect(dir.getSnapshot().phase).toBe('chores_idle');

    // Wrong quarantine on Ceiling Walker -> incident +2 = 3 -> lockdown_prep!
    dir.skipToVisitor(3);
    dir.submitVerdict('quarantine');
    for (let t = 0; t < 30; t++) dir.update(0.1);
    expect(dir.getSnapshot().incidentLevel).toBe(3);
    expect(dir.getSnapshot().phase).toBe('lockdown_prep');

    // Fresh night: approve mimic -> immediate lockdown + missedMimicCount++
    dir.startNight(getStoryNightConfig(1), createDefaultNightShiftSave());
    dir.skipToVisitor(2); // Oliver (mimic)
    dir.submitVerdict('approve');
    for (let t = 0; t < 30; t++) dir.update(0.1);
    expect(dir.getSnapshot().phase).toBe('lockdown_prep');
    expect(dir.getSnapshot().missedMimicCount).toBe(1);

    // Fresh night: Halcyon UV flare on Hannah -> dead silence -> immediate lockdown + casualty
    dir.startNight(getStoryNightConfig(1), createDefaultNightShiftSave());
    dir.skipToVisitor(0); // Hannah (human)
    dir.submitVerdict('flare');
    for (let t = 0; t < 20; t++) dir.update(0.1);
    expect(dir.getSnapshot().phase).toBe('lockdown_prep');
    expect(dir.getSnapshot().flareAmmo).toBe(1);
    expect(dir.getSnapshot().nightCasualties).toContain('vis_hannah_ellis');
  });

  it('tracks RecurringVisitorMemory and rolls back failed night attempts on Retry Night', () => {
    const store = new VisitorMemoryStore();
    store.clear();

    const approved = recordRecurringDecision(undefined, 'vis_bicycle_boy', 'approved', 1);
    expect(approved.relationship).toBe('friendly');
    expect(approved.appearances).toBe(1);
    expect(approved.dialogueFlags).toContain('approved_first');

    const flared = recordRecurringDecision(approved, 'vis_bicycle_boy', 'flared', 2);
    expect(flared.relationship).toBe('hostile');
    expect(flared.appearances).toBe(2);
    expect(flared.dialogueFlags).toContain('flared_by_daniel');

    const dir = new NightShiftDirector(createDefaultNightShiftSave(), getStoryNightConfig(1));
    dir.startNight(getStoryNightConfig(1));
    dir.skipToVisitor(1); // Bicycle Boy
    dir.submitVerdict('approve');
    expect(dir.getSaveState().recurringMemory['vis_bicycle_boy']?.appearances).toBe(1);

    dir.startLockdownNow('hunt');
    dir.triggerCapture('TEST');
    for (let t = 0; t < 20; t++) dir.update(0.1);
    expect(dir.getSnapshot().phase).toBe('game_over');

    dir.retryNight();
    expect(dir.getSnapshot().phase).toBe('briefing');
    // Rolled back so failed attempt never duplicates memory appearances!
    expect(dir.getSaveState().recurringMemory['vis_bicycle_boy']).toBeUndefined();
  });

  it('supports impatience ignore timeout, lockdown defense math, snare, and UV crate restock', () => {
    const dir = new NightShiftDirector(createDefaultNightShiftSave(), getStoryNightConfig(1));
    dir.startNight(getStoryNightConfig(1));
    dir.skipToVisitor(2); // Oliver (mimic)
    // Advance 91s -> forced ignore timeout (+1 incident, +1 missedMimic)
    for (let t = 0; t < 910; t++) dir.update(0.1);
    expect(dir.getSnapshot().ignoredCount).toBe(1);
    expect(dir.getSnapshot().missedMimicCount).toBe(1);
    expect(dir.getSnapshot().incidentLevel).toBe(1);

    // UV crate restock works once only
    expect(dir.pickupCartridge()).toBe(true);
    expect(dir.getSnapshot().flareAmmo).toBe(3);
    expect(dir.pickupCartridge()).toBe(false);

    // Planks: 4 in stack, carry max 2, max 2 per entry, 3 bangs per plank
    expect(dir.pickupPlank()).toBe(true);
    expect(dir.pickupPlank()).toBe(true);
    expect(dir.pickupPlank()).toBe(false); // carry cap 2
    expect(dir.nailPlank('entry_b')).toBe(true);
    expect(dir.nailPlank('entry_b')).toBe(true);
    expect(dir.nailPlank('entry_b')).toBe(false);
    expect(dir.getSnapshot().entries.entry_b.planks).toBe(2);

    expect(dir.hitEntryPlank('entry_b')).toBe('plank_hit');
    expect(dir.hitEntryPlank('entry_b')).toBe('plank_hit');
    expect(dir.hitEntryPlank('entry_b')).toBe('plank_break');
    expect(dir.getSnapshot().entries.entry_b.planks).toBe(1);
    dir.hitEntryPlank('entry_b');
    dir.hitEntryPlank('entry_b');
    dir.hitEntryPlank('entry_b');
    expect(dir.hitEntryPlank('entry_b')).toBe('breached');

    // Snare pick/arm/trigger
    expect(dir.pickupSnare()).toBe(true);
    expect(dir.armSnare()).toBe(true);
    expect(dir.getSnapshot().snareArmed).toBe(true);
    expect(dir.triggerSnare()).toBe(true);
    expect(dir.getSnapshot().snareArmed).toBe(false);

    // Endless config formula sanity
    const e5 = getEndlessNightConfig(5);
    expect(e5.mode).toBe('endless');
    expect(e5.substituteSpeed).toBeLessThanOrEqual(4.35);
  });

  it('builds a valid 2-loop navgrid connecting Entry A & B to Booth and both lockers', () => {
    expect(NIGHT_SHIFT_NAMED_COLLIDERS).toHaveLength(28);
    const colliders = getActiveNightShiftColliders({
      entryABreached: true,
      entryBBreached: true,
      sideDoorOpen: true,
    });
    const ai = new SubstituteChaseAI(19940101);
    ai.buildNavGrid(colliders, 0.24, 0.25);

    const pathAToBooth = ai.findPath(0, 6.4, -0.2, 2.55);
    const pathBToLocker1 = ai.findPath(0, -5.8, -5.9, -3.7);
    const pathBToLocker2 = ai.findPath(0, -5.8, 5.9, -3.7);
    const pathAToLocker2 = ai.findPath(0, 6.4, 5.9, -3.7);

    expect(pathAToBooth.length).toBeGreaterThan(0);
    expect(pathBToLocker1.length).toBeGreaterThan(0);
    expect(pathBToLocker2.length).toBeGreaterThan(0);
    expect(pathAToLocker2.length).toBeGreaterThan(0);

    // Block the Center Spine: both West & East outer loops must still reach Entry B from Lobby!
    const blockedSpine = [
      ...colliders,
      { minX: -1.2, maxX: 1.2, minZ: -3.0, maxZ: -2.2 },
    ];
    ai.buildNavGrid(blockedSpine, 0.24, 0.25);
    const detourPath = ai.findPath(0, 0.2, 0, -5.6);
    expect(detourPath.length).toBeGreaterThan(0);
  });

  it('handles StealthSystem sprint/locker flags, sprint FOV kick, and MicDetector safe fallback', async () => {
    const sprintStealth = StealthSystem.computeProfile({
      playerX: 0,
      playerZ: 0,
      isMoving: true,
      slowWalk: false,
      sprinting: true,
      crouching: false,
      flashlightOn: false,
      colliders: [],
    });
    expect(sprintStealth.noiseRadius).toBe(10.5);

    const lockerStealth = StealthSystem.computeProfile({
      playerX: -6.7,
      playerZ: -3.7,
      isMoving: false,
      slowWalk: false,
      crouching: true,
      flashlightOn: false,
      inLocker: true,
      colliders: [],
    });
    expect(lockerStealth.posture).toBe('hidden');
    expect(lockerStealth.visibilityFactor).toBe(0);

    expect(AtmosphereController.computeTargetFov(10, false, false, true)).toBe(71);

    const mic = new MicDetector(0.24);
    expect(mic.getStatus()).toBe('off');
    expect(mic.setThreshold(5.0)).toBe(0.65);
    expect(mic.setThreshold(0.01)).toBe(0.08);
    const status = await mic.enable();
    expect(['unsupported', 'denied', 'active']).toContain(status);
    expect(mic.sample(0.016).isSpiking).toBe(false);
    mic.disable();
  });
});

import { describe, expect, it } from 'vitest';
import { AtmosphereController } from '../src/world/AtmosphereController.ts';

describe('AtmosphereController', () => {
  it('keeps lamps steady and heartbeat silent at calm Act I baseline', () => {
    const calm = AtmosphereController.computeLampFlickerMultiplier(0, 12.5, 0, 1);
    expect(calm.multiplier).toBe(1.0);
    expect(calm.sputterTriggered).toBe(false);

    expect(AtmosphereController.computeFlashlightIntensity(11.5, 5.2, 10, false)).toBe(11.5);
    expect(
      AtmosphereController.shouldTriggerAmbientHeartbeatBurst(30, true, 60_000, 0, 40_000),
    ).toBe(false);
    expect(AtmosphereController.computeTargetFov(10, false, false)).toBe(64);
  });

  it('escalates flicker, flashlight sag, intermittent heartbeat bursts, and dread FOV under high tension', () => {
    // Sample across time steps to observe sputter window & deep voltage cut
    let minLamp = 1.0;
    let sawSputter = false;
    let minFlashlight = 11.5;

    for (let t = 0; t < 20; t += 0.05) {
      const lamp = AtmosphereController.computeLampFlickerMultiplier(0, t, 85, 3);
      if (lamp.multiplier < minLamp) minLamp = lamp.multiplier;
      if (lamp.sputterTriggered) sawSputter = true;

      const flash = AtmosphereController.computeFlashlightIntensity(11.5, t, 85, true);
      if (flash < minFlashlight) minFlashlight = flash;
    }

    expect(minLamp).toBeLessThan(0.4);
    expect(sawSputter).toBe(true);
    expect(minFlashlight).toBeLessThan(8.0);

    const cooldownCalm = AtmosphereController.nextHeartbeatBurstCooldownMs(60, 0.5);
    const cooldownMax = AtmosphereController.nextHeartbeatBurstCooldownMs(100, 0.5);
    expect(cooldownCalm).toBeGreaterThanOrEqual(35_000);
    expect(cooldownMax).toBeGreaterThanOrEqual(32_000);
    expect(cooldownMax).toBeLessThan(cooldownCalm);

    // Heartbeat never loops continuously every second: respects cooldown & indoor gate
    expect(
      AtmosphereController.shouldTriggerAmbientHeartbeatBurst(85, false, 90_000, 10_000, 40_000),
    ).toBe(false);
    expect(
      AtmosphereController.shouldTriggerAmbientHeartbeatBurst(85, true, 30_000, 10_000, 40_000),
    ).toBe(false);
    expect(
      AtmosphereController.shouldTriggerAmbientHeartbeatBurst(85, true, 52_000, 10_000, 40_000),
    ).toBe(true);

    // Narrow dread FOV without overriding the 46deg DSLR viewfinder
    expect(AtmosphereController.computeTargetFov(85, true, false)).toBeLessThan(56);
    expect(AtmosphereController.computeTargetFov(95, true, true)).toBe(46);
  });

  it('computes organic breathing rig offsets and decays camera shock-shake smoothly', () => {
    const breathCalm = AtmosphereController.computeBreathingRig(1.0, 10, false);
    const breathPanic = AtmosphereController.computeBreathingRig(1.0, 95, true);
    expect(Math.abs(breathCalm.offsetY)).toBeGreaterThanOrEqual(0);
    expect(Math.abs(breathPanic.rollZ)).toBeLessThan(0.02);

    const atm = new AtmosphereController();
    atm.triggerShock(0.9);
    expect(atm.getShockEnergy()).toBeCloseTo(0.9);

    const first = atm.sampleShock(0.05, 1.2);
    expect(Math.abs(first.pitchOffset) + Math.abs(first.rollOffset)).toBeGreaterThan(0);

    for (let i = 0; i < 20; i++) {
      atm.sampleShock(0.05, 1.25 + i * 0.05);
    }
    expect(atm.getShockEnergy()).toBe(0);
    const rested = atm.sampleShock(0.016, 3.0);
    expect(rested).toEqual({ pitchOffset: 0, yawOffset: 0, rollOffset: 0 });
  });
});

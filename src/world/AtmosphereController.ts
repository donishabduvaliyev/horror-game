/** Tension-driven lamp flicker, flashlight sag, breathing rig, dread FOV, heartbeat BPM, and camera shock-shake. */

export class AtmosphereController {
  private shockEnergy = 0;

  triggerShock(strength = 1.0): void {
    this.shockEnergy = Math.min(1.0, Math.max(this.shockEnergy, strength));
  }

  getShockEnergy(): number {
    return this.shockEnergy;
  }

  sampleShock(
    dt: number,
    timeSec: number,
  ): { pitchOffset: number; yawOffset: number; rollOffset: number } {
    if (this.shockEnergy <= 0.001) {
      this.shockEnergy = 0;
      return { pitchOffset: 0, yawOffset: 0, rollOffset: 0 };
    }
    const e = this.shockEnergy * this.shockEnergy;
    const pitchOffset = Math.sin(timeSec * 47.0) * 0.024 * e;
    const yawOffset = Math.cos(timeSec * 39.0) * 0.018 * e;
    const rollOffset = Math.sin(timeSec * 53.0) * 0.032 * e;
    this.shockEnergy = Math.max(0, this.shockEnergy - dt * 3.4);
    return { pitchOffset, yawOffset, rollOffset };
  }

  static computeLampFlickerMultiplier(
    lightIndex: number,
    timeSec: number,
    tension: number,
    layer: number,
  ): { multiplier: number; sputterTriggered: boolean } {
    if (tension < 20 && layer <= 1) {
      return { multiplier: 1.0, sputterTriggered: false };
    }

    const severity = Math.min(1, Math.max(0.15, (tension - 15) / 80 + (layer - 1) * 0.14));
    const phase = lightIndex * 2.37;
    const slowWave = Math.sin(timeSec * 2.1 + phase) * Math.sin(timeSec * 5.7 + phase * 1.4);
    const fastSputter = Math.sin(timeSec * 37.0 + phase * 3.1) * Math.sin(timeSec * 61.0 + phase);

    // Occasional irregular sputter window when harmonics align
    const inSputterWindow = slowWave > 0.72 - severity * 0.24;
    if (!inSputterWindow) {
      // Subtle ambient ballast tremble at high tension
      const subtleTremor = 1.0 - Math.max(0, fastSputter) * 0.06 * severity;
      return { multiplier: subtleTremor, sputterTriggered: false };
    }

    const deepCut = fastSputter > 0.15;
    const multiplier = deepCut
      ? Math.max(0.12, 0.38 - severity * 0.24)
      : Math.max(0.32, 0.76 - severity * 0.32);

    return {
      multiplier,
      sputterTriggered: deepCut && severity >= 0.45,
    };
  }

  static computeFlashlightIntensity(
    baseIntensity: number,
    timeSec: number,
    tension: number,
    nearEntity: boolean,
  ): number {
    if (tension < 45 && !nearEntity) return baseIntensity;

    const stress = nearEntity ? Math.max(0.65, tension / 100) : (tension - 40) / 60;
    const wave = Math.sin(timeSec * 3.4) * Math.sin(timeSec * 19.3) * Math.sin(timeSec * 43.0);
    if (wave > 0.62 - stress * 0.22) {
      return baseIntensity * Math.max(0.24, 0.62 - stress * 0.36);
    }
    return baseIntensity * (1.0 - stress * 0.06 * (0.5 + 0.5 * Math.sin(timeSec * 11.0)));
  }

  static computeTargetFov(
    tension: number,
    staringAtSubstitute: boolean,
    viewfinderOpen: boolean,
    sprinting = false,
  ): number {
    if (viewfinderOpen) return 46;
    const tensionDrop = Math.max(0, (tension - 30) / 70) * 6.0;
    const entityDrop = staringAtSubstitute ? 4.5 : 0;
    const sprintBoost = sprinting ? 7.0 : 0;
    return Math.min(72, Math.max(52, 64 - tensionDrop - entityDrop + sprintBoost));
  }

  static computeBreathingRig(
    timeSec: number,
    tension: number,
    isMoving: boolean,
  ): { offsetY: number; rollZ: number } {
    const tNorm = Math.min(1, Math.max(0, tension / 100));
    const freq = 1.55 + tNorm * 2.15;
    const ampY = isMoving ? 0.004 : 0.008 + tNorm * 0.012;
    const ampRoll = isMoving ? 0.006 + tNorm * 0.006 : 0.002 + tNorm * 0.0045;
    return {
      offsetY: Math.sin(timeSec * freq) * ampY,
      rollZ: Math.sin(timeSec * (freq * 0.55)) * ampRoll,
    };
  }

  static shouldTriggerAmbientHeartbeatBurst(
    tension: number,
    isSchoolInterior: boolean,
    nowMs: number,
    lastHeartbeatAtMs: number,
    cooldownMs: number,
  ): boolean {
    if (!isSchoolInterior || tension < 55) return false;
    return nowMs - lastHeartbeatAtMs >= cooldownMs;
  }

  static nextHeartbeatBurstCooldownMs(tension: number, roll = Math.random()): number {
    const tNorm = Math.min(1, Math.max(0, (tension - 55) / 45));
    const minMs = 38_000 - tNorm * 6_000; // 38s down to 32s at max tension
    const maxMs = 56_000 - tNorm * 8_000; // 56s down to 48s at max tension
    return Math.round(minMs + Math.max(0, Math.min(1, roll)) * (maxMs - minMs));
  }
}

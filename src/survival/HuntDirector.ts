/** Period-calibrated Hunt Director pacing Periods 1-5 encounters (brief pursuit -> full hunt). */

export type HuntArchetype =
  | 'brief_pursuit'
  | 'stealth_sweep'
  | 'active_pursuit'
  | 'deceptive_impersonation'
  | 'full_hunt';

export interface HuntEncounterConfig {
  readonly period: number;
  readonly archetype: HuntArchetype;
  readonly speedMultiplier: number;
  readonly patrolSpeed: number;
  readonly investigateSpeed: number;
  readonly searchDurationSec: number;
  readonly searchMemoryMs: number;
  readonly recedeCooldownSec: number;
  readonly initialAlertDelayMs: number;
  readonly allowImpersonation: boolean;
  readonly allowTampering: boolean;
}

const BASE_PERIOD_CONFIGS: Readonly<Record<number, Omit<HuntEncounterConfig, 'speedMultiplier'> & { readonly baseSpeed: number }>> = {
  1: {
    period: 1,
    archetype: 'brief_pursuit',
    baseSpeed: 0.94,
    patrolSpeed: 1.45,
    investigateSpeed: 1.85,
    searchDurationSec: 2.4,
    searchMemoryMs: 6500,
    recedeCooldownSec: 1.6,
    initialAlertDelayMs: 1200,
    allowImpersonation: false,
    allowTampering: true,
  },
  2: {
    period: 2,
    archetype: 'stealth_sweep',
    baseSpeed: 0.98,
    patrolSpeed: 1.55,
    investigateSpeed: 2.0,
    searchDurationSec: 3.1,
    searchMemoryMs: 8000,
    recedeCooldownSec: 1.4,
    initialAlertDelayMs: 1400,
    allowImpersonation: false,
    allowTampering: true,
  },
  3: {
    period: 3,
    archetype: 'active_pursuit',
    baseSpeed: 1.04,
    patrolSpeed: 1.7,
    investigateSpeed: 2.15,
    searchDurationSec: 2.9,
    searchMemoryMs: 9000,
    recedeCooldownSec: 1.1,
    initialAlertDelayMs: 900,
    allowImpersonation: true,
    allowTampering: true,
  },
  4: {
    period: 4,
    archetype: 'deceptive_impersonation',
    baseSpeed: 1.06,
    patrolSpeed: 1.75,
    investigateSpeed: 2.2,
    searchDurationSec: 3.3,
    searchMemoryMs: 9500,
    recedeCooldownSec: 1.2,
    initialAlertDelayMs: 1000,
    allowImpersonation: true,
    allowTampering: true,
  },
  5: {
    period: 5,
    archetype: 'full_hunt',
    baseSpeed: 1.12,
    patrolSpeed: 1.9,
    investigateSpeed: 2.35,
    searchDurationSec: 3.6,
    searchMemoryMs: 11000,
    recedeCooldownSec: 0.85,
    initialAlertDelayMs: 700,
    allowImpersonation: true,
    allowTampering: true,
  },
};

export class HuntDirector {
  static getEncounterConfig(
    period: number,
    infectionSpeedMultiplier = 1.0,
  ): HuntEncounterConfig {
    const clampedPeriod = Math.max(1, Math.min(5, Math.round(period)));
    const base = BASE_PERIOD_CONFIGS[clampedPeriod] ?? BASE_PERIOD_CONFIGS[1]!;
    const rawMult = base.baseSpeed * infectionSpeedMultiplier;
    const speedMultiplier = Math.round(Math.max(0.85, Math.min(1.32, rawMult)) * 100) / 100;

    return {
      period: base.period,
      archetype: base.archetype,
      speedMultiplier,
      patrolSpeed: base.patrolSpeed,
      investigateSpeed: base.investigateSpeed,
      searchDurationSec: base.searchDurationSec,
      searchMemoryMs: base.searchMemoryMs,
      recedeCooldownSec: base.recedeCooldownSec,
      initialAlertDelayMs: base.initialAlertDelayMs,
      allowImpersonation: base.allowImpersonation,
      allowTampering: base.allowTampering,
    };
  }
}

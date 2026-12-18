/** Canonical Nights 1–5 balance table & Endless Mode scaling formulas (doc 04 Sections 2 & 8). */
import type { NightConfig } from './types.ts';

export const NIGHT_CONFIGS: Readonly<Record<1 | 2 | 3 | 4 | 5, NightConfig>> = {
  1: {
    night: 1,
    seed: 19940101,
    mode: 'story',
    visitorCount: 5,
    mimicCount: 2,
    flareAmmo: 2,
    prepDurationSec: 45,
    huntDurationSec: 45,
    impatienceSec: 90,
    substituteSpeed: 2.85,
    enabledAnomalies: [
      'deceased_status',
      'missing_barcode',
      'reflection_lag',
      'dslr_eye_glow',
      'dslr_expression',
      'reflection_stare',
    ],
    enabledChores: ['rattling_door', 'handprints', 'breaker', 'phone'],
  },
  2: {
    night: 2,
    seed: 19940202,
    mode: 'story',
    visitorCount: 5,
    mimicCount: 2,
    flareAmmo: 2,
    prepDurationSec: 45,
    huntDurationSec: 50,
    impatienceSec: 90,
    substituteSpeed: 3.05,
    enabledAnomalies: [
      'deceased_status',
      'missing_barcode',
      'memory_mismatch',
      'delayed_reaction',
      'reflection_lag',
      'reflection_stare',
      'dslr_expression',
      'dslr_eye_glow',
    ],
    enabledChores: ['breaker', 'handprints', 'phone', 'rattling_door'],
  },
  3: {
    night: 3,
    seed: 19940303,
    mode: 'story',
    visitorCount: 6,
    mimicCount: 2,
    flareAmmo: 3,
    prepDurationSec: 45,
    huntDurationSec: 55,
    impatienceSec: 90,
    substituteSpeed: 3.25,
    enabledAnomalies: [
      'deceased_status',
      'duplicate_id',
      'missing_barcode',
      'reflection_extra',
      'dslr_eye_glow',
      'photo_from_1994',
    ],
    enabledChores: ['phone', 'breaker', 'rattling_door', 'handprints'],
  },
  4: {
    night: 4,
    seed: 19940404,
    mode: 'story',
    visitorCount: 6,
    mimicCount: 3,
    flareAmmo: 3,
    prepDurationSec: 40,
    huntDurationSec: 60,
    impatienceSec: 75,
    substituteSpeed: 3.5,
    enabledAnomalies: [
      'swapped_photo',
      'nonexistent_room',
      'verbatim_repeat',
      'deceased_status',
      'delayed_reaction',
      'reflection_extra',
      'reflection_stare',
      'dslr_expression',
    ],
    enabledChores: ['disconnected_handset', 'breaker', 'handprints', 'rattling_door'],
  },
  5: {
    night: 5,
    seed: 19940505,
    mode: 'story',
    visitorCount: 4,
    mimicCount: 2,
    flareAmmo: 3,
    prepDurationSec: 35,
    huntDurationSec: 60,
    impatienceSec: 75,
    substituteSpeed: 3.75,
    enabledAnomalies: ['inverted_booth', 'reflection_extra', 'dslr_expression'],
    enabledChores: ['phone', 'breaker'],
  },
};

export function getStoryNightConfig(night: number): NightConfig {
  const clamped = Math.max(1, Math.min(5, Math.floor(night))) as 1 | 2 | 3 | 4 | 5;
  return NIGHT_CONFIGS[clamped];
}

export function getEndlessNightConfig(night: number): NightConfig {
  const n = Math.max(1, Math.floor(night));
  const visitorCount = Math.min(7, 5 + Math.floor((n - 1) / 3));
  const mimicCount = Math.min(visitorCount - 1, 2 + Math.floor(n / 2));
  return {
    night: n,
    seed: 20260000 + n * 7919,
    mode: 'endless',
    visitorCount,
    mimicCount,
    flareAmmo: n >= 4 ? 2 : 3,
    prepDurationSec: Math.max(28, 45 - (n - 1) * 2),
    huntDurationSec: Math.min(75, 45 + (n - 1) * 4),
    impatienceSec: Math.max(55, 85 - (n - 1) * 4),
    substituteSpeed: Math.min(4.35, 3.1 + (n - 1) * 0.14),
    enabledAnomalies: [
      'deceased_status',
      'missing_barcode',
      'swapped_photo',
      'nonexistent_room',
      'delayed_reaction',
      'dslr_expression',
      'dslr_eye_glow',
      'reflection_lag',
      'reflection_stare',
    ],
    enabledChores: ['rattling_door', 'handprints', 'breaker', 'phone'],
  };
}

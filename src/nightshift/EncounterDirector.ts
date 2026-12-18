/** Deterministic EncounterDirector: consistency validator + authored Night 1 pacing plan. */
import { createRng } from '../core/SeededRng.ts';
import { buildNight1Visitors } from './VisitorArchetypeDatabase.ts';
import type {
  AnomalyId,
  EncounterBeat,
  EncounterPlan,
  NightConfig,
  RecurringVisitorMemory,
  VisitorDossier,
} from './types.ts';

const LEVEL_1_ANOMALIES: ReadonlySet<AnomalyId> = new Set([
  'deceased_status',
  'missing_barcode',
  'duplicate_id',
  'swapped_photo',
  'nonexistent_room',
]);

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/** Enforces the 3 hard consistency invariants from doc 03 Section 2. */
export function validateVisitorConsistency(
  dossier: VisitorDossier,
  existingCodes?: ReadonlySet<string>,
): ValidationResult {
  const errors: string[] = [];

  if (dossier.groundTruth === 'human' || dossier.groundTruth === 'harmless_anomaly') {
    for (const a of dossier.anomalies) {
      if (LEVEL_1_ANOMALIES.has(a)) {
        errors.push(`Innocent visitor ${dossier.id} cannot carry Level-1 anomaly: ${a}`);
      }
    }
    if (!dossier.idCard.hasBarcode) {
      errors.push(`Innocent visitor ${dossier.id} must have a barcode.`);
    }
    if (dossier.dslrAnomaly !== 'none') {
      errors.push(`Innocent visitor ${dossier.id} must have dslrAnomaly === 'none'.`);
    }
    if (dossier.reflectionAnomaly !== 'none' && dossier.reflectionAnomaly !== 'booth_intruder') {
      errors.push(`Innocent visitor ${dossier.id} cannot carry visitor reflection anomaly: ${dossier.reflectionAnomaly}`);
    }
    const upperCard = dossier.idCard.name.toUpperCase();
    if (!dossier.crtRecord.nameId.toUpperCase().startsWith(upperCard)) {
      errors.push(`Innocent visitor ${dossier.id} ID name does not match CRT nameId.`);
    }
    if (existingCodes?.has(dossier.idCard.code)) {
      errors.push(`Duplicate student code on innocent visitor ${dossier.id}: ${dossier.idCard.code}`);
    }
  } else {
    if (dossier.anomalies.length === 0) {
      errors.push(`Mimic/climax visitor ${dossier.id} must carry at least 1 anomaly.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function buildNightPlan(
  config: NightConfig,
  recurringMemory: Readonly<Record<string, RecurringVisitorMemory>> = {},
): EncounterPlan {
  const rng = createRng(config.seed);
  const visitors = buildNight1Visitors(recurringMemory);

  const seenCodes = new Set<string>();
  for (const v of visitors) {
    const res = validateVisitorConsistency(v, seenCodes);
    if (!res.valid) {
      throw new Error(`Invalid visitor dossier (${v.id}): ${res.errors.join('; ')}`);
    }
    seenCodes.add(v.idCard.code);
  }

  // Exact Night 1 pacing sequence (doc 04 Section 3)
  const beats: readonly EncounterBeat[] = [
    { beforeVisitorIndex: 1, chore: 'rattling_door' },
    { beforeVisitorIndex: 2, chore: 'handprints', phoneCallId: 'call_2', clueId: 'clue_n1_1994' },
    { beforeVisitorIndex: 3, chore: 'breaker' },
    { beforeVisitorIndex: 4, phoneCallId: 'call_3' },
  ];

  const shadowDirection: 1 | -1 = rng() < 0.5 ? 1 : -1;

  return {
    config,
    visitors,
    beats,
    shadowDirection,
    chalkboardKey: 'night1',
  };
}

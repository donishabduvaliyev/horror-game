/** Persistent Night-Shift save store (tla_nightshift_v1) + RecurringVisitorMemory FSM + retry rollback. */
import type { MemoryDecision, NightShiftSave, RecurringVisitorMemory } from './types.ts';

const SAVE_KEY = 'tla_nightshift_v1';

export function createDefaultNightShiftSave(): NightShiftSave {
  return {
    schemaVersion: 1,
    highestUnlockedNight: 1,
    storyCompleted: false,
    endlessUnlocked: false,
    endlessBestNight: 0,
    totalRuns: 0,
    recurringMemory: {},
    casualtyIds: [],
    missedMimicCount: 0,
    continuityCluesFound: [],
    micThreshold: 0.24,
  };
}

export function clampMicThreshold(value: unknown, fallback = 0.24): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0.08, Math.min(0.65, value));
}

export function recordRecurringDecision(
  prev: RecurringVisitorMemory | undefined,
  visitorId: string,
  decision: MemoryDecision,
  night: number,
): RecurringVisitorMemory {
  const base: RecurringVisitorMemory = prev ?? {
    visitorId,
    appearances: 0,
    previousDecisions: [],
    remembersDaniel: false,
    dialogueFlags: [],
    visualEvolutionStage: 1,
    relationship: 'unknown',
  };

  let relationship = base.relationship;
  const flags = new Set(base.dialogueFlags);

  if (decision === 'approved') {
    relationship = relationship === 'hostile' ? 'neutral' : 'friendly';
    if (base.appearances === 0) flags.add('approved_first');
  } else if (decision === 'quarantined') {
    relationship = relationship === 'friendly' ? 'neutral' : 'hostile';
    flags.add('quarantined_once');
  } else if (decision === 'flared') {
    relationship = 'hostile';
    flags.add('flared_by_daniel');
  } else if (decision === 'ignored') {
    if (relationship === 'unknown') relationship = 'neutral';
  }

  return {
    visitorId,
    appearances: base.appearances + 1,
    previousDecisions: [...base.previousDecisions, decision],
    remembersDaniel: true,
    dialogueFlags: [...flags],
    visualEvolutionStage: Math.min(5, Math.max(1, night + 1)),
    relationship,
  };
}

export function cloneNightShiftSave(src: NightShiftSave): NightShiftSave {
  const memCopy: Record<string, RecurringVisitorMemory> = {};
  for (const [k, v] of Object.entries(src.recurringMemory)) {
    memCopy[k] = {
      ...v,
      previousDecisions: [...v.previousDecisions],
      dialogueFlags: [...v.dialogueFlags],
    };
  }
  return {
    ...src,
    recurringMemory: memCopy,
    casualtyIds: [...src.casualtyIds],
    continuityCluesFound: [...src.continuityCluesFound],
  };
}

export class VisitorMemoryStore {
  private memoryFallback: NightShiftSave = createDefaultNightShiftSave();

  load(): NightShiftSave {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return cloneNightShiftSave(this.memoryFallback);
      }
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultNightShiftSave();
      const parsed = JSON.parse(raw) as Partial<NightShiftSave>;
      const base = createDefaultNightShiftSave();
      const clean: NightShiftSave = {
        schemaVersion: 1,
        highestUnlockedNight:
          typeof parsed.highestUnlockedNight === 'number' && Number.isFinite(parsed.highestUnlockedNight)
            ? Math.max(1, Math.min(5, Math.floor(parsed.highestUnlockedNight)))
            : base.highestUnlockedNight,
        storyCompleted: Boolean(parsed.storyCompleted),
        endlessUnlocked: Boolean(parsed.endlessUnlocked),
        endlessBestNight:
          typeof parsed.endlessBestNight === 'number' && Number.isFinite(parsed.endlessBestNight)
            ? Math.max(0, Math.floor(parsed.endlessBestNight))
            : base.endlessBestNight,
        totalRuns:
          typeof parsed.totalRuns === 'number' && Number.isFinite(parsed.totalRuns)
            ? Math.max(0, Math.floor(parsed.totalRuns))
            : base.totalRuns,
        recurringMemory:
          parsed.recurringMemory && typeof parsed.recurringMemory === 'object'
            ? parsed.recurringMemory
            : base.recurringMemory,
        casualtyIds: Array.isArray(parsed.casualtyIds)
          ? parsed.casualtyIds.filter((id): id is string => typeof id === 'string')
          : base.casualtyIds,
        missedMimicCount:
          typeof parsed.missedMimicCount === 'number' && Number.isFinite(parsed.missedMimicCount)
            ? Math.max(0, Math.floor(parsed.missedMimicCount))
            : base.missedMimicCount,
        continuityCluesFound: Array.isArray(parsed.continuityCluesFound)
          ? parsed.continuityCluesFound.filter((id): id is string => typeof id === 'string')
          : base.continuityCluesFound,
        micThreshold: clampMicThreshold(parsed.micThreshold, base.micThreshold),
      };
      this.memoryFallback = cloneNightShiftSave(clean);
      return clean;
    } catch {
      return cloneNightShiftSave(this.memoryFallback);
    }
  }

  save(next: NightShiftSave): NightShiftSave {
    const clean = cloneNightShiftSave({
      ...next,
      micThreshold: clampMicThreshold(next.micThreshold),
    });
    this.memoryFallback = clean;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
      }
    } catch {
      // Ignore quota / private-mode storage errors
    }
    return cloneNightShiftSave(clean);
  }

  updateMicThreshold(threshold: number): NightShiftSave {
    const current = this.load();
    return this.save({ ...current, micThreshold: clampMicThreshold(threshold) });
  }

  clear(): void {
    this.memoryFallback = createDefaultNightShiftSave();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(SAVE_KEY);
      }
    } catch {
      // Ignore
    }
  }
}

/** Deterministic player-habit profiler tracking dominant investigative tool & Substitute countermeasure. */
import type {
  AdaptiveCountermeasure,
  EvidenceCategory,
  ProfilerSnapshot,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

const TOOL_PRIORITY_ORDER: readonly EvidenceCategory[] = [
  'dslr',
  'archive',
  'interrogation',
  'notebook',
];

export class InvestigationProfiler {
  static mapToolToCountermeasure(tool: EvidenceCategory): AdaptiveCountermeasure {
    switch (tool) {
      case 'dslr':
        return 'corrupt_dslr';
      case 'archive':
        return 'tamper_archive';
      case 'interrogation':
        return 'impersonate_witness';
      case 'notebook':
        return 'rewrite_notebook';
    }
  }

  static computeProfile(counts: Readonly<Record<EvidenceCategory, number>>): ProfilerSnapshot {
    let total = 0;
    let bestTool: EvidenceCategory = 'dslr';
    let bestCount = -1;

    for (const tool of TOOL_PRIORITY_ORDER) {
      const val = counts[tool] ?? 0;
      total += val;
      if (val > bestCount) {
        bestCount = val;
        bestTool = tool;
      }
    }

    const relianceRatio = total > 0 ? Math.round((bestCount / total) * 100) / 100 : 0;
    return {
      dominantTool: bestTool,
      relianceRatio,
      countermeasure: InvestigationProfiler.mapToolToCountermeasure(bestTool),
      totalEvidenceActions: total,
    };
  }

  static getLocalizedObservation(snapshot: ProfilerSnapshot, lang: Language = 'en'): string {
    return getTranslations(lang).investigation.profilerObservations[snapshot.countermeasure];
  }
}

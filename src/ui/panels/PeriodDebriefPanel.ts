/** Period 1 Investigation Debrief Overlay shown upon escaping Classroom 204. */
import type { InvestigationState } from '../../core/GameState.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { EvidenceManager } from '../../investigation/EvidenceManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export class PeriodDebriefPanel {
  private readonly root: HTMLDivElement;

  constructor(parent: HTMLElement) {
    ensurePanelStyles();
    this.root = document.createElement('div');
    this.root.className = 'tla-panel-backdrop hidden';
    parent.appendChild(this.root);
  }

  isOpen(): boolean {
    return !this.root.classList.contains('hidden');
  }

  close(): void {
    this.root.classList.add('hidden');
  }

  open(
    inv: InvestigationState,
    lang: Language,
    callbacks: {
      onExplore: () => void;
      onReplay: () => void;
    },
  ): void {
    const t = getTranslations(lang).investigation;
    const contradictions = EvidenceManager.detectContradictions(inv.evidence, lang);
    const accurate = inv.quarantineOutcome === 'correct_mimic';
    this.root.classList.remove('hidden');

    this.root.innerHTML = `
      <div class="tla-panel-card" style="max-width:640px;text-align:center;">
        <div class="tla-panel-title" style="font-size:20px;margin-bottom:10px;">${t.labels.debriefTitle}</div>
        <div class="${accurate ? 'tla-cb-ev' : 'tla-cb-contradiction'}" style="margin:14px 0;">
          ${accurate ? t.labels.debriefAccuracyCorrect : t.labels.debriefAccuracyWrong}
        </div>
        <div style="display:flex;justify-content:center;gap:22px;margin:18px 0;font-size:12px;">
          <span>${t.labels.debriefStatsEvidence}: <b>${inv.evidence.length}</b></span>
          <span>${t.labels.debriefStatsContradictions}: <b>${contradictions.length}</b></span>
          <span>${t.labels.debriefStatsCaught}: <b>${inv.escapeCaughtCount}</b></span>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;margin-top:20px;">
          <button id="tla-debrief-explore" class="tla-pbtn primary">${t.labels.debriefExploreBtn}</button>
          <button id="tla-debrief-replay" class="tla-pbtn">${t.labels.debriefReplayBtn}</button>
        </div>
      </div>
    `;

    this.root.querySelector('#tla-debrief-explore')?.addEventListener('click', () => {
      this.close();
      callbacks.onExplore();
    });
    this.root.querySelector('#tla-debrief-replay')?.addEventListener('click', () => {
      this.close();
      callbacks.onReplay();
    });
  }
}

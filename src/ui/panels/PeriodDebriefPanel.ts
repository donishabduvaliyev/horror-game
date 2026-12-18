/** Period 1 Investigation Debrief Overlay displaying Consequence Fallout & Adaptive Behavioral Profile. */
import { getCharacterProfile } from '../../characters/CharacterDatabase.ts';
import type { InvestigationState } from '../../core/GameState.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { InvestigationProfiler } from '../../investigation/InvestigationProfiler.ts';
import { CampaignDirector } from '../../narrative/CampaignDirector.ts';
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
      onAdvancePeriod?: () => void;
    },
  ): void {
    const t = getTranslations(lang).investigation;
    const accurate = inv.quarantineOutcome === 'correct_mimic';
    const latestConsequence = inv.quarantineConsequences[inv.quarantineConsequences.length - 1];
    const profilerNote = InvestigationProfiler.getLocalizedObservation(inv.profiler, lang);
    const canAdvance = CampaignDirector.canAdvanceToNextPeriod(inv) && Boolean(callbacks.onAdvancePeriod);
    const accuracyText =
      inv.period === 4
        ? accurate
          ? t.labels.debriefAccuracyCorrectP4
          : t.labels.debriefAccuracyWrongP4
        : inv.period === 3
          ? accurate
            ? t.labels.debriefAccuracyCorrectP3
            : t.labels.debriefAccuracyWrongP3
          : inv.period === 2
            ? accurate
              ? t.labels.debriefAccuracyCorrectP2
              : t.labels.debriefAccuracyWrongP2
            : accurate
              ? t.labels.debriefAccuracyCorrect
              : t.labels.debriefAccuracyWrong;
    this.root.classList.remove('hidden');

    let consequenceHtml = '';
    if (latestConsequence) {
      if (latestConsequence.summaryKey === 'correct_contained') {
        consequenceHtml = `
          <div class="tla-debrief-block">
            <div style="font-size:10px;letter-spacing:0.09em;color:#d6b87d;font-weight:700;margin-bottom:4px;">
              ${this.esc(t.labels.consequenceHeader)}
            </div>
            <div>${this.esc(t.labels.consequenceContainedForPeriod(inv.period))}</div>
          </div>
        `;
      } else {
        const alienatedNames = latestConsequence.alienatedNpcIds
          .map((id) => getCharacterProfile(id)?.name ?? id)
          .join(', ');
        const alteredName = latestConsequence.alteredWitnessId
          ? (getCharacterProfile(latestConsequence.alteredWitnessId)?.name ??
            latestConsequence.alteredWitnessId)
          : null;
        consequenceHtml = `
          <div class="tla-debrief-block">
            <div style="font-size:10px;letter-spacing:0.09em;color:#e48f8f;font-weight:700;margin-bottom:4px;">
              ${this.esc(t.labels.consequenceHeader)}
            </div>
            <div>${this.esc(t.labels.consequenceUncontained)}</div>
            ${alienatedNames ? `<div style="margin-top:4px;">• ${this.esc(t.labels.consequenceAlienated(alienatedNames))}</div>` : ''}
            ${alteredName ? `<div style="margin-top:4px;">• ${this.esc(t.labels.consequenceWitnessAltered(alteredName))}</div>` : ''}
          </div>
        `;
      }
    }

    this.root.innerHTML = `
      <div class="tla-panel-card" style="max-width:680px;text-align:center;">
        <div class="tla-panel-title" style="font-size:20px;margin-bottom:10px;">${this.esc(t.labels.debriefTitleForPeriod(inv.period))}</div>
        <div class="${accurate ? 'tla-cb-ev' : 'tla-cb-contradiction'}" style="margin:12px 0;">
          ${this.esc(accuracyText)}
        </div>
        ${consequenceHtml}
        <div class="tla-debrief-profiler">
          <div style="font-size:10px;letter-spacing:0.09em;color:#c2a772;font-weight:700;font-style:normal;margin-bottom:4px;">
            ${this.esc(t.labels.profilerHeader)}
          </div>
          ${this.esc(profilerNote)}
        </div>
        <div style="display:flex;justify-content:center;gap:22px;margin:16px 0;font-size:12px;">
          <span>${this.esc(t.labels.debriefStatsEvidence)}: <b>${inv.evidence.length}</b></span>
          <span>${this.esc(t.labels.debriefStatsDeductions)}: <b>${inv.linkedDeductions.length}</b></span>
          <span>${this.esc(t.labels.debriefStatsCaught)}: <b>${inv.escapeCaughtCount}</b></span>
        </div>
        <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:18px;">
          ${
            canAdvance
              ? `<button id="tla-debrief-advance" class="tla-pbtn primary">${this.esc(t.labels.debriefAdvanceBtn(inv.period + 1))}</button>`
              : ''
          }
          <button id="tla-debrief-explore" class="tla-pbtn ${canAdvance ? '' : 'primary'}">${this.esc(t.labels.debriefExploreBtn)}</button>
          <button id="tla-debrief-replay" class="tla-pbtn">${this.esc(t.labels.debriefReplayBtn)}</button>
        </div>
      </div>
    `;

    this.root.querySelector('#tla-debrief-advance')?.addEventListener('click', () => {
      this.close();
      callbacks.onAdvancePeriod?.();
    });

    this.root.querySelector('#tla-debrief-explore')?.addEventListener('click', () => {
      this.close();
      callbacks.onExplore();
    });
    this.root.querySelector('#tla-debrief-replay')?.addEventListener('click', () => {
      this.close();
      callbacks.onReplay();
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

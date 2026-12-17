/** Physical Student Desk Notebook Inspection Modal. */
import type { InvestigationState } from '../../core/GameState.ts';
import type { Language } from '../../i18n/types.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export class NotebookModal {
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
    npcId: string,
    inv: InvestigationState,
    lang: Language,
    callbacks: {
      onLogNotebook: (npcId: string) => void;
      onClose: () => void;
    },
  ): void {
    this.root.classList.remove('hidden');
    const t = getTranslations(lang).investigation;
    const nb = t.notebooks[npcId];
    if (!nb) {
      this.close();
      callbacks.onClose();
      return;
    }

    const logged = inv.evidence.some((e) => e.id === `nb_${npcId}`);
    this.root.innerHTML = `
      <div class="tla-panel-card tla-nb-card">
        <div class="tla-panel-hdr">
          <div>
            <div class="tla-panel-title">${t.labels.notebookTitle}</div>
            <div class="tla-panel-sub" style="color:#4f4638">${this.esc(nb.header)}</div>
          </div>
          <button id="tla-nb-close" class="tla-pbtn" style="background:#2b251c;color:#ece3cf">${t.labels.closeBtn}</button>
        </div>
        <div class="tla-nb-meta">
          <div><b>${this.esc(nb.writtenDate)}</b></div>
          <div>${this.esc(nb.handObservation)}</div>
        </div>
        <div class="tla-nb-excerpt">${this.esc(nb.excerpt)}</div>
        <button id="tla-nb-log" class="tla-pbtn ${logged ? '' : 'primary'}" style="color:#ece3cf" ${logged ? 'disabled' : ''}>
          ${logged ? t.labels.alreadyLoggedBadge : t.labels.logToCaseboardBtn}
        </button>
      </div>
    `;

    this.root.querySelector('#tla-nb-close')?.addEventListener('click', () => {
      this.close();
      callbacks.onClose();
    });
    this.root.querySelector('#tla-nb-log')?.addEventListener('click', () => {
      callbacks.onLogNotebook(npcId);
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

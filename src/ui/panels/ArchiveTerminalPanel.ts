/** 1994 Green-Phosphor CRT Alderbrook Faculty Archive Terminal UI Panel. */
import type { InvestigationState } from '../../core/GameState.ts';
import { getArchiveEntryOrder } from '../../characters/CharacterDatabase.ts';
import type { Language } from '../../i18n/types.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export class ArchiveTerminalPanel {
  private readonly root: HTMLDivElement;
  private selectedId = 'stu_204_oliver';
  private filter = '';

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
      onQueryRecord: (recordId: string) => void;
      onClose: () => void;
    },
  ): void {
    this.root.classList.remove('hidden');
    this.render(inv, lang, callbacks);
  }

  private render(
    inv: InvestigationState,
    lang: Language,
    callbacks: {
      onQueryRecord: (recordId: string) => void;
      onClose: () => void;
    },
  ): void {
    const t = getTranslations(lang).investigation;
    const order = getArchiveEntryOrder();
    const queryLower = this.filter.trim().toLowerCase();
    const filteredIds = order.filter((id) => {
      const rec = t.archiveRecords[id];
      if (!rec) return false;
      if (!queryLower) return true;
      return (
        rec.name.toLowerCase().includes(queryLower) ||
        rec.code.toLowerCase().includes(queryLower) ||
        rec.status.toLowerCase().includes(queryLower)
      );
    });

    if (!filteredIds.includes(this.selectedId) && filteredIds.length > 0) {
      this.selectedId = filteredIds[0]!;
    }
    const sel = t.archiveRecords[this.selectedId];
    const alreadyLogged = inv.evidence.some((e) => e.id === `archive_${this.selectedId}`);

    this.root.innerHTML = `
      <div class="tla-panel-card tla-crt-card">
        <div class="tla-panel-hdr">
          <div>
            <div class="tla-panel-title">${t.labels.archiveTitle}</div>
            <div class="tla-panel-sub">${t.labels.archiveSubtitle}</div>
          </div>
          <button id="tla-crt-close" class="tla-pbtn">${t.labels.closeBtn}</button>
        </div>
        <input id="tla-crt-filter" class="tla-crt-search" type="text" value="${this.esc(this.filter)}" placeholder="${this.esc(t.labels.archiveSearchPlaceholder)}" />
        <div class="tla-crt-grid">
          <div class="tla-crt-list">
            ${filteredIds
              .map((id) => {
                const r = t.archiveRecords[id]!;
                return `<button class="tla-crt-row ${id === this.selectedId ? 'selected' : ''}" data-rec="${id}">[${this.esc(r.code)}] ${this.esc(r.name)}</button>`;
              })
              .join('')}
          </div>
          <div class="tla-crt-detail ${this.selectedId === 'emp_1994_daniel' ? 'tla-crt-redacted' : ''}">
            ${
              sel
                ? `
              <div><b>ID:</b> ${this.esc(sel.code)} · <b>${this.esc(sel.name)}</b></div>
              <div><b>${this.esc(sel.homeroom)}</b> — ${this.esc(sel.status)}</div>
              <div>${this.esc(sel.handednessNote)}</div>
              <div>${this.esc(sel.familyNote)}</div>
              <div>${this.esc(sel.historyNote)}</div>
              <div>${this.esc(sel.attendanceNote)}</div>
              <div style="margin-top:8px;">
                <button id="tla-crt-log" class="tla-pbtn ${alreadyLogged ? '' : 'primary'}" ${alreadyLogged ? 'disabled' : ''}>
                  ${alreadyLogged ? t.labels.alreadyLoggedBadge : t.labels.logToCaseboardBtn}
                </button>
              </div>
            `
                : `<div>${t.labels.archiveSelectPrompt}</div>`
            }
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#tla-crt-close')?.addEventListener('click', () => {
      this.close();
      callbacks.onClose();
    });
    const input = this.root.querySelector('#tla-crt-filter') as HTMLInputElement | null;
    input?.addEventListener('input', () => {
      this.filter = input.value;
      this.render(inv, lang, callbacks);
      const refocused = this.root.querySelector('#tla-crt-filter') as HTMLInputElement | null;
      refocused?.focus();
      refocused?.setSelectionRange(this.filter.length, this.filter.length);
    });
    this.root.querySelectorAll<HTMLButtonElement>('.tla-crt-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedId = btn.dataset.rec ?? 'stu_204_oliver';
        this.render(inv, lang, callbacks);
      });
    });
    this.root.querySelector('#tla-crt-log')?.addEventListener('click', () => {
      callbacks.onQueryRecord(this.selectedId);
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

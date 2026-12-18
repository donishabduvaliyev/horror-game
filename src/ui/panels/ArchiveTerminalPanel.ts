/** 1994 Institutional CRT Computer Monitor Bezel & Win 3.1/DOS OS Interface. */
import type { InvestigationState } from '../../core/GameState.ts';
import { getArchiveEntryOrder } from '../../characters/CharacterDatabase.ts';
import type { Language } from '../../i18n/types.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';
import { getCharacterPortraitUrl } from './PortraitRenderer.ts';

export class ArchiveTerminalPanel {
  private readonly root: HTMLDivElement;
  private selectedId = 'stu_204_oliver';
  private filter = '';

  constructor(parent: HTMLElement) {
    ensurePanelStyles();
    this.root = document.createElement('div');
    this.root.className = 'tla-panel-backdrop tla-crt-backdrop hidden';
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
    const order = getArchiveEntryOrder(inv.period);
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
    const isTampered = inv.tamperedRecordIds.includes(`archive_${this.selectedId}`);
    const portraitUrl = getCharacterPortraitUrl(this.selectedId, true);

    this.root.innerHTML = `
      <div class="tla-crt-bezel">
        <div class="tla-crt-well">
          <div class="tla-crt-glass">
            <div class="tla-crt-osbar">
              <span>C:\\ALDERBROOK\\ARCHIVE_94.EXE — ${this.esc(t.labels.archiveTitle)}</span>
              <button id="tla-crt-close" class="tla-crt-osbtn">${this.esc(t.labels.closeBtn)}</button>
            </div>
            <div style="font-size:10px;color:#5cb97a;margin-bottom:8px;letter-spacing:0.06em;">
              ${this.esc(t.labels.archiveSubtitle)}
            </div>
            <div class="tla-crt-body">
              <div class="tla-crt-icons">
                <div class="tla-crt-dicon">
                  <div class="tla-crt-dicon-box">DB</div>
                  <span>ROSTER</span>
                </div>
                <div class="tla-crt-dicon">
                  <div class="tla-crt-dicon-box">94</div>
                  <span>1994_LOG</span>
                </div>
                <div class="tla-crt-dicon">
                  <div class="tla-crt-dicon-box">??</div>
                  <span>SYS_ERR</span>
                </div>
              </div>
              <div>
                <input id="tla-crt-filter" class="tla-crt-search" type="text" value="${this.esc(this.filter)}" placeholder="${this.esc(t.labels.archiveSearchPlaceholder)}" />
                <div class="tla-crt-list">
                  ${filteredIds
                    .map((id) => {
                      const r = t.archiveRecords[id]!;
                      return `<button class="tla-crt-row ${id === this.selectedId ? 'selected' : ''}" data-rec="${id}">[${this.esc(r.code)}] ${this.esc(r.name)}</button>`;
                    })
                    .join('')}
                </div>
              </div>
              <div class="tla-crt-detail ${this.selectedId === 'emp_1994_daniel' || this.selectedId === 'photo_1994_daniel' || this.selectedId === 'dop_401_daniel' || this.selectedId === 'halcyon_contract_daniel' ? 'tla-crt-redacted' : ''}">
                ${
                  sel
                    ? `
                  <div class="tla-crt-detail-top">
                    ${portraitUrl ? `<img class="tla-crt-mugshot" src="${portraitUrl}" alt="" />` : ''}
                    <div style="display:flex;flex-direction:column;gap:4px;">
                      <div><b>ID:</b> ${this.esc(sel.code)} · <b>${this.esc(sel.name)}</b> ${isTampered ? `<span style="color:#ff7b7b;margin-left:6px;">${this.esc(t.labels.archiveTamperedTag)}</span>` : ''}</div>
                      <div><b>${this.esc(sel.homeroom)}</b> — ${this.esc(sel.status)}</div>
                      <div>${this.esc(sel.handednessNote)}</div>
                    </div>
                  </div>
                  <div>${this.esc(sel.familyNote)}</div>
                  <div>${this.esc(sel.historyNote)}</div>
                  <div>${this.esc(sel.attendanceNote)}</div>
                  <div style="margin-top:6px;">
                    <button id="tla-crt-log" class="tla-crt-cmdbtn" ${alreadyLogged ? 'disabled' : ''}>
                      ${alreadyLogged ? t.labels.alreadyLoggedBadge : t.labels.logToCaseboardBtn}
                    </button>
                  </div>
                `
                    : `<div>${this.esc(t.labels.archiveSelectPrompt)}</div>`
                }
              </div>
            </div>
          </div>
        </div>
        <div class="tla-crt-hwfooter">
          <span>ALDERBROOK SYSTEMS · MODEL 14-CRT</span>
          <span><span class="tla-crt-led"></span>PWR ON · 60HZ</span>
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

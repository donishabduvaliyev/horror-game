/** Unified [Tab] Investigator Caseboard: Suspects & Quarantine, Evidence & Contradictions, and DSLR Photo Roll. */
import type { CapturedPhoto } from '../../camera-tool/PhotoAnomalySystem.ts';
import { getLocalizedRoleLabel, PERIOD_1_CHARACTERS } from '../../characters/CharacterDatabase.ts';
import { IdentitySimulator } from '../../characters/IdentitySimulator.ts';
import type { InvestigationState, ShotTargetId, SuspectMark } from '../../core/GameState.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { EvidenceManager } from '../../investigation/EvidenceManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export type CaseboardTab = 'suspects' | 'evidence' | 'photos';

export interface CaseboardCallbacks {
  readonly getShotList: () => Array<{ id: ShotTargetId; label: string; done: boolean }>;
  readonly getPhotos: () => readonly CapturedPhoto[];
  readonly onOpenPhoto: (photoId: string) => string | null;
  readonly getHiddenCluesCount: () => number;
  readonly onMarkSuspect: (npcId: string, mark: SuspectMark) => void;
  readonly onSubmitQuarantine: (npcId: string) => void;
  readonly onClose: () => void;
}

export class CaseboardPanel {
  private readonly root: HTMLDivElement;
  private activeTab: CaseboardTab = 'suspects';
  private selectedPhotoUrl: string | null = null;
  private selectedPhotoCaption = '';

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
    this.selectedPhotoUrl = null;
  }

  open(
    inv: InvestigationState,
    lang: Language,
    callbacks: CaseboardCallbacks,
    initialTab?: CaseboardTab,
  ): void {
    if (initialTab) this.activeTab = initialTab;
    this.root.classList.remove('hidden');
    this.render(inv, lang, callbacks);
  }

  private render(
    inv: InvestigationState,
    lang: Language,
    callbacks: CaseboardCallbacks,
  ): void {
    const full = getTranslations(lang);
    const t = full.investigation;
    const contradictions = EvidenceManager.detectContradictions(inv.evidence, lang);
    const canQuarantine = IdentitySimulator.canSubmitQuarantine(inv);

    const tabHtml = `
      <div class="tla-cb-tabs">
        <button class="tla-pbtn ${this.activeTab === 'suspects' ? 'active' : ''}" data-tab="suspects">${t.labels.tabSuspects}</button>
        <button class="tla-pbtn ${this.activeTab === 'evidence' ? 'active' : ''}" data-tab="evidence">${t.labels.tabEvidence} (${inv.evidence.length})</button>
        <button class="tla-pbtn ${this.activeTab === 'photos' ? 'active' : ''}" data-tab="photos">${t.labels.tabPhotos} (${callbacks.getPhotos().length})</button>
      </div>
    `;

    let bodyHtml = '';
    if (this.activeTab === 'suspects') {
      const targetQuarantineId = Object.entries(inv.suspectMarks).find(
        ([, m]) => m === 'quarantine',
      )?.[0];
      bodyHtml = `
        ${
          !canQuarantine && inv.periodPhase === 'investigate'
            ? `<div class="tla-cb-contradiction" style="background:rgba(92,76,34,0.22);border-color:#b89e69;color:#ead9ae;">${this.esc(t.labels.quarantineLockedHint)}</div>`
            : ''
        }
        <div class="tla-cb-suspect-grid">
          ${PERIOD_1_CHARACTERS.map((p) => {
            const st = inv.npcStates[p.id];
            const mark = inv.suspectMarks[p.id];
            const evCount = inv.evidence.filter((e) => e.subjectId === p.id).length;
            const roleLabel = getLocalizedRoleLabel(p.role, lang);
            return `
              <div class="tla-cb-suspect ${st?.quarantined ? 'quarantined' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b>${this.esc(p.name)}</b>
                  <span style="font-size:10px;color:#b89e69;">${this.esc(p.code)}</span>
                </div>
                <div style="font-size:11px;color:#989286;">
                  ${this.esc(roleLabel)} · Ev: <b>${evCount}</b>
                  ${st?.quarantined ? ` · <span style="color:#e67e7e;">${t.labels.quarantinedBadge}</span>` : ''}
                </div>
                <div class="tla-cb-marks">
                  <button class="tla-pbtn ${mark === 'trusted' ? 'active' : ''}" data-mark="${p.id}:trusted" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markTrust}</button>
                  <button class="tla-pbtn ${mark === 'suspicious' ? 'active' : ''}" data-mark="${p.id}:suspicious" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markSuspicious}</button>
                  <button class="tla-pbtn ${mark === 'quarantine' ? 'primary' : ''}" data-mark="${p.id}:quarantine" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markQuarantine}</button>
                </div>
                ${
                  mark === 'quarantine' && inv.periodPhase === 'investigate'
                    ? `<button class="tla-pbtn primary" data-quarantine="${p.id}" ${canQuarantine ? '' : 'disabled'}>${t.labels.quarantineBtn}</button>`
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>
        ${
          targetQuarantineId && inv.periodPhase === 'investigate'
            ? ''
            : ''
        }
      `;
    } else if (this.activeTab === 'evidence') {
      const classLabel = (c: 'verified' | 'disputed' | 'unverified'): string =>
        c === 'verified'
          ? t.labels.classificationVerified
          : c === 'disputed'
            ? t.labels.classificationDisputed
            : t.labels.classificationUnverified;

      bodyHtml = `
        <div style="font-size:11px;letter-spacing:0.1em;color:#b89e69;margin-bottom:8px;">${t.labels.contradictionsHeader} (${contradictions.length})</div>
        ${
          contradictions.length === 0
            ? `<div class="tla-cb-ev" style="color:#989286;">${this.esc(t.labels.noContradictionsYet)}</div>`
            : contradictions
                .map((c) => `<div class="tla-cb-contradiction">${this.esc(c.summary)}</div>`)
                .join('')
        }
        ${
          inv.evidence.length === 0
            ? `<div class="tla-cb-ev" style="color:#989286;">${this.esc(t.labels.noEvidenceYet)}</div>`
            : inv.evidence
                .slice()
                .reverse()
                .map(
                  (ev) => `
                  <div class="tla-cb-ev">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                      <b>${this.esc(ev.title)}</b>
                      <span class="tla-badge ${ev.classification}">${this.esc(classLabel(ev.classification))}</span>
                    </div>
                    <div style="color:#cfc8b8;">${this.esc(ev.detail)}</div>
                    ${ev.photoDataUrl ? `<img src="${ev.photoDataUrl}" style="margin-top:8px;max-height:110px;border:1px solid #40444a;" alt="" />` : ''}
                  </div>
                `,
                )
                .join('')
        }
      `;
    } else {
      const shotList = callbacks.getShotList();
      const photos = callbacks.getPhotos();
      const clues = callbacks.getHiddenCluesCount();
      bodyHtml = `
        <div style="font-size:11px;color:#b89e69;margin-bottom:10px;">
          ${this.esc(full.gallery.hiddenCluesBadge(clues))}
        </div>
        <div class="tla-shotlist">
          ${shotList
            .map(
              (s) =>
                `<div class="tla-shot-item ${s.done ? 'done' : ''}">${s.done ? '[x]' : '[ ]'} ${this.esc(s.label)}</div>`,
            )
            .join('')}
        </div>
        <div class="tla-photo-grid">
          ${
            photos.length === 0
              ? `<div style="grid-column:1/-1;color:#989286;font-size:12px;">${this.esc(full.gallery.emptyMsg)}</div>`
              : photos
                  .map(
                    (p) => `
                    <div class="tla-photo-card" data-pid="${this.esc(p.id)}">
                      <img src="${p.primaryDataUrl}" alt="${this.esc(p.label)}" />
                      <div class="tla-photo-cap">${this.esc(p.label)}</div>
                    </div>
                  `,
                  )
                  .join('')
          }
        </div>
        ${
          this.selectedPhotoUrl
            ? `<div class="tla-photo-preview"><img src="${this.selectedPhotoUrl}" alt="" />${
                this.selectedPhotoCaption
                  ? `<div class="tla-photo-note">${this.esc(this.selectedPhotoCaption)}</div>`
                  : ''
              }</div>`
            : ''
        }
      `;
    }

    this.root.innerHTML = `
      <div class="tla-panel-card">
        <div class="tla-panel-hdr">
          <div class="tla-panel-title">${this.esc(t.labels.caseboardTitle)}</div>
          <button id="tla-cb-close" class="tla-pbtn">${t.labels.closeBtn}</button>
        </div>
        ${tabHtml}
        ${bodyHtml}
      </div>
    `;

    this.root.querySelector('#tla-cb-close')?.addEventListener('click', () => {
      this.close();
      callbacks.onClose();
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = (btn.dataset.tab as CaseboardTab) || 'suspects';
        this.render(inv, lang, callbacks);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [npcId, mark] = (btn.dataset.mark ?? '').split(':');
        if (npcId && mark) {
          callbacks.onMarkSuspect(npcId, mark as SuspectMark);
        }
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-quarantine]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const npcId = btn.dataset.quarantine;
        if (npcId) {
          callbacks.onSubmitQuarantine(npcId);
        }
      });
    });
    this.root.querySelectorAll<HTMLElement>('[data-pid]').forEach((card) => {
      card.addEventListener('click', () => {
        const pid = card.dataset.pid;
        if (!pid) return;
        const displayUrl = callbacks.onOpenPhoto(pid);
        const found = callbacks.getPhotos().find((p) => p.id === pid);
        if (displayUrl) {
          this.selectedPhotoUrl = displayUrl;
          this.selectedPhotoCaption =
            found && found.hasDisappearingAnomaly && found.openCount >= 2
              ? full.gallery.chairDisappearedNote
              : found?.clueCaption ?? '';
          this.render(inv, lang, callbacks);
        }
      });
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

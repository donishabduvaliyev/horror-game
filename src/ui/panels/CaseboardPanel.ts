/** Physical Investigator's Manila Clipboard & Dossier ([Tab]): Suspect Index Cards, Cross-Examination Linking, and Taped Polaroids. */
import type { CapturedPhoto } from '../../camera-tool/PhotoAnomalySystem.ts';
import { getCharactersForPeriod, getLocalizedRoleLabel } from '../../characters/CharacterDatabase.ts';
import { IdentitySimulator } from '../../characters/IdentitySimulator.ts';
import type { InvestigationState, ShotTargetId, SuspectMark } from '../../core/GameState.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import type { Language } from '../../i18n/types.ts';
import { DeductionEngine } from '../../investigation/DeductionEngine.ts';
import { ensurePanelStyles } from './PanelStyles.ts';
import { getCharacterPortraitUrl } from './PortraitRenderer.ts';

export type CaseboardTab = 'suspects' | 'evidence' | 'photos';

export interface CaseboardLinkFeedback {
  readonly tone: 'ok' | 'info' | 'warn';
  readonly text: string;
}

export interface CaseboardCallbacks {
  readonly getShotList: () => Array<{ id: ShotTargetId; label: string; done: boolean }>;
  readonly getPhotos: () => readonly CapturedPhoto[];
  readonly onOpenPhoto: (photoId: string) => string | null;
  readonly getHiddenCluesCount: () => number;
  readonly onMarkSuspect: (npcId: string, mark: SuspectMark) => void;
  readonly onLinkEvidence: (evidenceIdA: string, evidenceIdB: string) => void;
  readonly onSubmitQuarantine: (npcId: string) => void;
  readonly onClose: () => void;
}

export class CaseboardPanel {
  private readonly root: HTMLDivElement;
  private activeTab: CaseboardTab = 'suspects';
  private selectedEvidenceId: string | null = null;
  private selectedPhotoUrl: string | null = null;
  private selectedPhotoCaption = '';

  constructor(parent: HTMLElement) {
    ensurePanelStyles();
    this.root = document.createElement('div');
    this.root.className = 'tla-panel-backdrop tla-clip-backdrop hidden';
    parent.appendChild(this.root);
  }

  isOpen(): boolean {
    return !this.root.classList.contains('hidden');
  }

  close(): void {
    this.root.classList.add('hidden');
    this.selectedEvidenceId = null;
    this.selectedPhotoUrl = null;
  }

  open(
    inv: InvestigationState,
    lang: Language,
    callbacks: CaseboardCallbacks,
    initialTab?: CaseboardTab,
    linkFeedback: CaseboardLinkFeedback | null = null,
  ): void {
    if (initialTab) this.activeTab = initialTab;
    this.root.classList.remove('hidden');
    this.render(inv, lang, callbacks, linkFeedback);
  }

  private render(
    inv: InvestigationState,
    lang: Language,
    callbacks: CaseboardCallbacks,
    linkFeedback: CaseboardLinkFeedback | null = null,
  ): void {
    const full = getTranslations(lang);
    const t = full.investigation;
    const canQuarantine = IdentitySimulator.canSubmitQuarantine(inv);

    const tabsHtml = `
      <div class="tla-manila-tabs">
        <div class="tla-manila-tabrow">
          <button class="tla-manila-tab ${this.activeTab === 'suspects' ? 'active' : ''}" data-tab="suspects">${this.esc(t.labels.tabSuspects)}</button>
          <button class="tla-manila-tab ${this.activeTab === 'evidence' ? 'active' : ''}" data-tab="evidence">${this.esc(t.labels.tabEvidence)} (${inv.evidence.length})</button>
          <button class="tla-manila-tab ${this.activeTab === 'photos' ? 'active' : ''}" data-tab="photos">${this.esc(t.labels.tabPhotos)} (${callbacks.getPhotos().length})</button>
        </div>
        <button id="tla-cb-close" class="tla-sheet-close">${this.esc(t.labels.closeBtn)}</button>
      </div>
    `;

    let bodyHtml = '';
    if (this.activeTab === 'suspects') {
      bodyHtml = `
        ${
          !canQuarantine && inv.periodPhase === 'investigate'
            ? `<div class="tla-lock-note">${this.esc(t.labels.quarantineLockedHint)}</div>`
            : ''
        }
        <div class="tla-dossier-grid">
          ${getCharactersForPeriod(inv.period).map((p) => {
            const st = inv.npcStates[p.id];
            const mark = inv.suspectMarks[p.id];
            const evCount = inv.evidence.filter((e) => e.subjectId === p.id).length;
            const linkCount = DeductionEngine.getLinkedDeductionsForSubject(inv, p.id).length;
            const strength = DeductionEngine.getCaseStrength(inv, p.id);
            const strengthLabel =
              strength === 'compelling'
                ? t.labels.caseStrengthCompelling
                : strength === 'developing'
                  ? t.labels.caseStrengthDeveloping
                  : t.labels.caseStrengthThin;
            const roleLabel = getLocalizedRoleLabel(p.role, lang);
            const mug = getCharacterPortraitUrl(p.id, false);
            return `
              <div class="tla-dossier-card ${st?.quarantined ? 'quarantined' : ''}">
                <div class="tla-dossier-head">
                  ${mug ? `<img class="tla-dossier-mug" src="${mug}" alt="" />` : ''}
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;gap:6px;align-items:baseline;">
                      <b style="font-size:13px;">${this.esc(p.name)}</b>
                      <span style="font-size:10px;color:#6e2424;font-weight:700;">${this.esc(p.code)}</span>
                    </div>
                    <div style="font-size:11px;color:#574b38;margin-top:2px;">
                      ${this.esc(roleLabel)} · Ev: <b>${evCount}</b> · ${this.esc(t.labels.linksShortLabel)}: <b>${linkCount}</b>
                    </div>
                    <span class="tla-strength-tag ${strength}">${this.esc(strengthLabel)}</span>
                    ${st?.quarantined ? `<div style="margin-top:4px;"><span class="tla-rubber-stamp">${this.esc(t.labels.quarantinedBadge)}</span></div>` : ''}
                  </div>
                </div>
                <div class="tla-cb-marks">
                  <button class="tla-paper-btn ${mark === 'trusted' ? 'active' : ''}" data-mark="${p.id}:trusted" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markTrust}</button>
                  <button class="tla-paper-btn ${mark === 'suspicious' ? 'active' : ''}" data-mark="${p.id}:suspicious" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markSuspicious}</button>
                  <button class="tla-paper-btn ${mark === 'quarantine' ? 'active' : ''}" data-mark="${p.id}:quarantine" ${inv.periodPhase !== 'investigate' ? 'disabled' : ''}>${t.labels.markQuarantine}</button>
                </div>
                ${
                  mark === 'quarantine' && inv.periodPhase === 'investigate'
                    ? `<button class="tla-paper-btn quarantine-act" data-quarantine="${p.id}" ${canQuarantine ? '' : 'disabled'}>${t.labels.quarantineBtn}</button>`
                    : ''
                }
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (this.activeTab === 'evidence') {
      const classLabel = (c: 'verified' | 'disputed' | 'unverified'): string =>
        c === 'verified'
          ? t.labels.classificationVerified
          : c === 'disputed'
            ? t.labels.classificationDisputed
            : t.labels.classificationUnverified;

      const selectedRec = this.selectedEvidenceId
        ? inv.evidence.find((e) => e.id === this.selectedEvidenceId)
        : undefined;
      if (this.selectedEvidenceId && !selectedRec) {
        this.selectedEvidenceId = null;
      }

      const linkedEvIds = new Set<string>();
      for (const ded of inv.linkedDeductions) {
        linkedEvIds.add(ded.evidenceIds[0]);
        linkedEvIds.add(ded.evidenceIds[1]);
      }

      bodyHtml = `
        <div style="font-size:11px;letter-spacing:0.08em;color:#7c1e1e;font-weight:700;margin-bottom:8px;">
          ${this.esc(t.labels.confirmedDeductionsHeader)} (${inv.linkedDeductions.length})
        </div>
        ${
          inv.linkedDeductions.length === 0
            ? `<div class="tla-paper-ev" style="color:#665840;font-style:italic;">${this.esc(t.labels.noLinkedDeductionsYet)}</div>`
            : inv.linkedDeductions
                .map((d) => {
                  const summary = t.contradictions[d.contradictionId] ?? d.contradictionId;
                  return `<div class="tla-red-note">
                    <span class="tla-rubber-stamp" style="margin-right:8px;">${this.esc(t.labels.linkConfirmedBadge)}</span>
                    ${this.esc(summary)}
                  </div>`;
                })
                .join('')
        }
        <div class="tla-link-bar">
          <span>${this.esc(selectedRec ? t.labels.linkSelectSecond(selectedRec.title) : t.labels.linkInstructions)}</span>
          ${
            selectedRec
              ? `<button id="tla-link-cancel" class="tla-paper-btn">${this.esc(t.labels.linkCancelBtn)}</button>`
              : ''
          }
        </div>
        ${
          linkFeedback
            ? `<div class="tla-link-feedback ${linkFeedback.tone}">${this.esc(linkFeedback.text)}</div>`
            : ''
        }
        <div style="font-size:11px;letter-spacing:0.08em;color:#3d3221;font-weight:700;margin:10px 0 6px;">
          ${this.esc(t.labels.tabEvidence)} (${inv.evidence.length})
        </div>
        ${
          inv.evidence.length === 0
            ? `<div class="tla-paper-ev" style="color:#665840;font-style:italic;">${this.esc(t.labels.noEvidenceYet)}</div>`
            : inv.evidence
                .map((e) => {
                  const isSel = this.selectedEvidenceId === e.id;
                  const isLinked = linkedEvIds.has(e.id);
                  return `
                  <div class="tla-paper-ev selectable ${isSel ? 'selected-link' : ''} ${isLinked ? 'linked-ok' : ''}" data-evid="${this.esc(e.id)}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <b>${this.esc(e.title)}</b>
                      <div style="display:flex;gap:6px;align-items:center;">
                        ${isLinked ? `<span class="tla-rubber-stamp verified">${this.esc(t.labels.linkedTag)}</span>` : ''}
                        <span class="tla-rubber-stamp ${e.classification}">${classLabel(e.classification)}</span>
                      </div>
                    </div>
                    <div style="color:#453928;margin-top:3px;">${this.esc(e.detail)}</div>
                  </div>
                `;
                })
                .join('')
        }
      `;
    } else {
      const shotList = callbacks.getShotList();
      const photos = callbacks.getPhotos();
      const clues = callbacks.getHiddenCluesCount();
      bodyHtml = `
        <div style="font-size:11px;color:#6e2424;font-weight:700;margin-bottom:8px;">
          ${this.esc(full.gallery.hiddenCluesBadge(clues))}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px;margin-bottom:12px;">
          ${shotList
            .map(
              (s) =>
                `<div style="font-size:11px;padding:4px 8px;border:1px solid #b5a37b;background:${s.done ? '#e3ead8' : '#f6efe0'};color:${s.done ? '#235230' : '#4a3f2d'};">${s.done ? '[x]' : '[ ]'} ${this.esc(s.label)}</div>`,
            )
            .join('')}
        </div>
        <div class="tla-polaroid-grid">
          ${
            photos.length === 0
              ? `<div style="grid-column:1/-1;color:#665840;font-size:12px;font-style:italic;">${this.esc(full.gallery.emptyMsg)}</div>`
              : photos
                  .map(
                    (p) => `
                    <div class="tla-polaroid" data-pid="${this.esc(p.id)}">
                      <img src="${p.primaryDataUrl}" alt="${this.esc(p.label)}" />
                      <div class="tla-polaroid-cap">${this.esc(p.label)}</div>
                    </div>
                  `,
                  )
                  .join('')
          }
        </div>
        ${
          this.selectedPhotoUrl
            ? `<div style="margin-top:16px;padding:12px;background:#252019;color:#efe6cf;border:1px solid #6e5e44;">
                <img src="${this.selectedPhotoUrl}" alt="" style="max-width:100%;max-height:280px;display:block;margin:0 auto 8px;border:4px solid #f7f4eb;" />
                ${this.selectedPhotoCaption ? `<div style="font-size:12px;font-style:italic;text-align:center;color:#e3c083;">${this.esc(this.selectedPhotoCaption)}</div>` : ''}
              </div>`
            : ''
        }
      `;
    }

    this.root.innerHTML = `
      <div class="tla-clipboard">
        <div class="tla-clipboard-clip">
          <div class="tla-clipboard-rivet"></div>
          <div class="tla-clipboard-rivet"></div>
        </div>
        ${tabsHtml}
        <div class="tla-manila-sheet">
          <div class="tla-sheet-hdr">
            <div class="tla-sheet-title">${this.esc(t.labels.caseboardTitleForPeriod(inv.period))}</div>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `;

    this.root.querySelector('#tla-cb-close')?.addEventListener('click', () => {
      this.close();
      callbacks.onClose();
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = (btn.dataset.tab as CaseboardTab) || 'suspects';
        this.selectedEvidenceId = null;
        this.render(inv, lang, callbacks, null);
      });
    });
    this.root.querySelector('#tla-link-cancel')?.addEventListener('click', () => {
      this.selectedEvidenceId = null;
      this.render(inv, lang, callbacks, null);
    });
    this.root.querySelectorAll<HTMLElement>('[data-evid]').forEach((card) => {
      card.addEventListener('click', () => {
        const evid = card.dataset.evid;
        if (!evid) return;
        if (!this.selectedEvidenceId) {
          this.selectedEvidenceId = evid;
          this.render(inv, lang, callbacks, null);
          return;
        }
        if (this.selectedEvidenceId === evid) {
          this.selectedEvidenceId = null;
          this.render(inv, lang, callbacks, null);
          return;
        }
        const firstId = this.selectedEvidenceId;
        this.selectedEvidenceId = null;
        callbacks.onLinkEvidence(firstId, evid);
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
          this.render(inv, lang, callbacks, linkFeedback);
        }
      });
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

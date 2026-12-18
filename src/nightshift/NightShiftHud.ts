/**
 * Non-blocking Night-Shift Reception HUD (docs/nightshift/05_SUBSTITUTE_AI_AND_AUDIO_UI.md Section 5).
 * Keeps 65%+ of the live 3D reception glass viewport open during desk checks (zero tab-soup / no VHS).
 */
import type { I18nManager } from '../i18n/I18nManager.ts';
import type { NightShiftVisitorLocale } from '../i18n/nightShiftEn.ts';
import type {
  MicDetectorSnapshot,
  NightShiftSnapshot,
  VisitorDossier,
} from './types.ts';

export interface NightShiftHudCallbacks {
  readonly onApprove: () => void;
  readonly onPhotograph: () => void;
  readonly onQuarantine: () => void;
  readonly onToggleFlare: () => void;
  readonly onToggleLamp: () => void;
  readonly onAskQuestion: (num: 1 | 2 | 3) => void;
  readonly onToggleMic: () => void;
  readonly onMicThresholdChange: (val: number) => void;
  readonly onRetryNight: () => void;
  readonly onMainMenu: () => void;
}

export class NightShiftHud {
  private readonly root: HTMLElement;
  private readonly container: HTMLDivElement;
  private readonly i18n: I18nManager;
  private readonly callbacks: NightShiftHudCallbacks;

  private readonly topStrip: HTMLDivElement;
  private readonly micPopover: HTMLDivElement;
  private readonly choreChip: HTMLDivElement;
  private readonly lockdownBanner: HTMLDivElement;
  private readonly inspectCol: HTMLDivElement;
  private readonly actionBar: HTMLDivElement;
  private readonly subtitleBox: HTMLDivElement;
  private readonly toastBox: HTMLDivElement;
  private readonly polaroidBox: HTMLDivElement;
  private readonly polaroidZoom: HTMLDivElement;
  private readonly staminaWrap: HTMLDivElement;
  private readonly staminaFill: HTMLDivElement;
  private readonly holdRing: HTMLDivElement;
  private readonly promptChip: HTMLDivElement;
  private readonly lockerOverlay: HTMLDivElement;
  private readonly flashOverlay: HTMLDivElement;
  private readonly blackoutOverlay: HTMLDivElement;
  private readonly debriefOverlay: HTMLDivElement;
  private readonly gameOverOverlay: HTMLDivElement;

  private crtOpen = true;
  private micPopoverOpen = false;
  private currentVisitor: VisitorDossier | null = null;
  private currentSnap: NightShiftSnapshot | null = null;
  private subtitleTimer: number | null = null;
  private toastTimer: number | null = null;
  private polaroidTimer: number | null = null;
  private latestPhotoUrl: string | null = null;
  private lastVisitorKey = '';

  constructor(root: HTMLElement, i18n: I18nManager, callbacks: NightShiftHudCallbacks) {
    this.root = root;
    this.i18n = i18n;
    this.callbacks = callbacks;
    this.injectStyles();

    this.container = this.el('div', 'ns-root hidden');
    this.topStrip = this.el('div', 'ns-top');
    this.micPopover = this.el('div', 'ns-mic-popover hidden');
    this.choreChip = this.el('div', 'ns-chore hidden');
    this.lockdownBanner = this.el('div', 'ns-lockdown hidden');
    this.inspectCol = this.el('div', 'ns-inspect hidden');
    this.actionBar = this.el('div', 'ns-actions hidden');
    this.subtitleBox = this.el('div', 'ns-subtitle hidden');
    this.toastBox = this.el('div', 'ns-toast hidden');
    this.polaroidBox = this.el('div', 'ns-polaroid hidden');
    this.polaroidZoom = this.el('div', 'ns-polaroid-zoom hidden');
    this.staminaWrap = this.el('div', 'ns-stamina-wrap hidden');
    this.staminaFill = this.el('div', 'ns-stamina-fill');
    this.staminaWrap.append(this.staminaFill);
    this.holdRing = this.el('div', 'ns-hold-ring hidden');
    this.holdRing.innerHTML = `<svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="18" class="ns-ring-bg"/><circle cx="22" cy="22" r="18" class="ns-ring-fg"/></svg>`;
    this.promptChip = this.el('div', 'ns-prompt hidden');
    this.lockerOverlay = this.el('div', 'ns-locker hidden');
    this.flashOverlay = this.el('div', 'ns-flash');
    this.blackoutOverlay = this.el('div', 'ns-blackout hidden');
    this.debriefOverlay = this.el('div', 'ns-overlay hidden');
    this.gameOverOverlay = this.el('div', 'ns-overlay hidden');

    this.polaroidBox.addEventListener('click', () => {
      if (!this.latestPhotoUrl) return;
      this.polaroidZoom.innerHTML = `<img src="${this.latestPhotoUrl}" alt="DSLR capture" /><div class="ns-pol-label">${this.esc(this.i18n.t().nightShift.hud.polaroidLabel)}</div>`;
      this.polaroidZoom.classList.remove('hidden');
    });
    this.polaroidZoom.addEventListener('click', () => this.polaroidZoom.classList.add('hidden'));

    this.container.append(
      this.lockerOverlay,
      this.flashOverlay,
      this.blackoutOverlay,
      this.topStrip,
      this.micPopover,
      this.choreChip,
      this.lockdownBanner,
      this.inspectCol,
      this.polaroidBox,
      this.subtitleBox,
      this.toastBox,
      this.staminaWrap,
      this.promptChip,
      this.holdRing,
      this.actionBar,
      this.polaroidZoom,
      this.debriefOverlay,
      this.gameOverOverlay,
    );
    this.root.append(this.container);
  }

  private el(tag: string, className: string): HTMLDivElement {
    const node = document.createElement(tag) as HTMLDivElement;
    node.className = className;
    return node;
  }

  private esc(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  setVisible(visible: boolean): void {
    this.container.classList.toggle('hidden', !visible);
    if (!visible) {
      this.micPopoverOpen = false;
      this.micPopover.classList.add('hidden');
      this.polaroidZoom.classList.add('hidden');
    }
  }

  toggleCrt(): void {
    this.crtOpen = !this.crtOpen;
    if (this.currentSnap && this.currentVisitor) {
      this.renderInspectCol(this.currentVisitor, this.currentSnap);
    }
  }

  showSubtitle(text: string, durationSec = 5.0): void {
    if (this.subtitleTimer !== null) window.clearTimeout(this.subtitleTimer);
    this.subtitleBox.textContent = text;
    this.subtitleBox.classList.remove('hidden');
    this.subtitleTimer = window.setTimeout(() => {
      this.subtitleBox.classList.add('hidden');
      this.subtitleTimer = null;
    }, Math.round(durationSec * 1000));
  }

  clearSubtitle(): void {
    if (this.subtitleTimer !== null) {
      window.clearTimeout(this.subtitleTimer);
      this.subtitleTimer = null;
    }
    this.subtitleBox.classList.add('hidden');
  }

  showToast(text: string): void {
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastBox.textContent = text;
    this.toastBox.classList.remove('hidden');
    this.toastTimer = window.setTimeout(() => {
      this.toastBox.classList.add('hidden');
      this.toastTimer = null;
    }, 3400);
  }

  triggerFlash(kind: 'dslr' | 'flare'): void {
    this.flashOverlay.className = `ns-flash fire-${kind}`;
    void this.flashOverlay.offsetWidth;
    window.setTimeout(() => {
      this.flashOverlay.className = 'ns-flash';
    }, kind === 'dslr' ? 180 : 520);
  }

  setJumpscareBlackout(active: boolean): void {
    this.blackoutOverlay.classList.toggle('hidden', !active);
  }

  showPolaroid(dataUrl: string): void {
    this.latestPhotoUrl = dataUrl;
    this.polaroidBox.innerHTML = `<img src="${dataUrl}" alt="DSLR snapshot" /><div class="ns-pol-label">${this.esc(this.i18n.t().nightShift.hud.polaroidLabel)}</div>`;
    this.polaroidBox.classList.remove('hidden');
    if (this.polaroidTimer !== null) window.clearTimeout(this.polaroidTimer);
    this.polaroidTimer = window.setTimeout(() => {
      this.polaroidBox.classList.add('hidden');
      this.polaroidTimer = null;
    }, 6000);
  }

  setHoldProgress(progress01: number): void {
    const clamped = Math.max(0, Math.min(1, progress01));
    this.holdRing.classList.toggle('hidden', clamped <= 0.01);
    const circle = this.holdRing.querySelector('.ns-ring-fg') as SVGCircleElement | null;
    if (circle) {
      const circ = 2 * Math.PI * 18;
      circle.style.strokeDasharray = `${circ}`;
      circle.style.strokeDashoffset = `${circ * (1 - clamped)}`;
    }
  }

  setPrompt(text: string | null): void {
    if (!text) {
      this.promptChip.classList.add('hidden');
      return;
    }
    this.promptChip.textContent = text;
    this.promptChip.classList.remove('hidden');
  }

  setStamina(stamina01: number, exhausted: boolean): void {
    const show = stamina01 < 0.995 || exhausted;
    this.staminaWrap.classList.toggle('hidden', !show);
    this.staminaFill.style.width = `${Math.round(Math.max(0, Math.min(1, stamina01)) * 100)}%`;
    this.staminaFill.classList.toggle('exhausted', exhausted);
  }

  clearOverlayState(): void {
    this.lastVisitorKey = '';
    this.latestPhotoUrl = null;
    this.polaroidBox.classList.add('hidden');
    this.polaroidZoom.classList.add('hidden');
    this.debriefOverlay.classList.add('hidden');
    this.gameOverOverlay.classList.add('hidden');
    this.blackoutOverlay.classList.add('hidden');
    this.clearSubtitle();
  }

  render(
    snap: NightShiftSnapshot,
    visitor: VisitorDossier | null,
    mic: MicDetectorSnapshot,
    langRefresh = false,
  ): void {
    this.currentSnap = snap;
    this.currentVisitor = visitor;
    const ns = this.i18n.t().nightShift;

    // 1. Top Strip
    const micLabel =
      mic.status === 'active'
        ? ns.mic.on
        : mic.status === 'denied'
          ? ns.mic.denied
          : mic.status === 'unsupported'
            ? ns.mic.unsupported
            : ns.mic.off;
    const barW = Math.round(mic.level01 * 100);
    const visShown = Math.min(snap.visitorTotal, snap.visitorIndex + 1);
    this.topStrip.innerHTML = `
      <div class="ns-top-left">
        <span class="ns-pill ns-pill-clock">${this.esc(ns.hud.nightLabel(snap.night))} · ${this.esc(snap.clockLabel)}</span>
        <span class="ns-pill">${this.esc(ns.hud.visitorLabel(visShown, snap.visitorTotal))}</span>
        <span class="ns-pill ns-pill-uv">${this.esc(ns.hud.uvLabel(snap.flareAmmo))}</span>
        <span class="ns-pill">${this.esc(ns.hud.planksLabel(snap.planksCarried))}</span>
        <span class="ns-pill">${this.esc(ns.hud.snareLabel(snap.snaresCarried))}</span>
      </div>
      <div class="ns-top-right">
        <button type="button" id="ns-lamp-btn" class="ns-pill ns-pill-btn ${snap.deskLampOn ? 'active' : ''}">${this.esc(snap.deskLampOn ? ns.hud.lampOn : ns.hud.lampOff)}</button>
        <button type="button" id="ns-mic-btn" class="ns-pill ns-pill-btn ${mic.status === 'active' ? 'mic-on' : ''}">
          <span>${this.esc(micLabel)}</span>
          <span class="ns-mic-mini"><i style="width:${barW}%"></i></span>
        </button>
      </div>
    `;
    this.topStrip.querySelector('#ns-lamp-btn')?.addEventListener('click', () => this.callbacks.onToggleLamp());
    this.topStrip.querySelector('#ns-mic-btn')?.addEventListener('click', () => {
      if (mic.status === 'active') {
        this.micPopoverOpen = !this.micPopoverOpen;
        this.renderMicPopover(mic);
      } else {
        this.callbacks.onToggleMic();
      }
    });
    if (this.micPopoverOpen) {
      this.renderMicPopover(mic);
    }

    // 2. Active Chore chip
    if (snap.activeChore && (snap.phase === 'chores_idle' || snap.phase === 'desk_check')) {
      this.choreChip.textContent = ns.chores[snap.activeChore];
      this.choreChip.classList.remove('hidden');
    } else if (snap.activePhoneCallId && snap.phase === 'briefing') {
      this.choreChip.textContent = ns.chores.phone;
      this.choreChip.classList.remove('hidden');
    } else {
      this.choreChip.classList.add('hidden');
    }

    // 3. Lockdown Banner
    if (snap.phase === 'lockdown_prep') {
      this.lockdownBanner.textContent = ns.lockdown.prepBanner(this.fmtSec(snap.prepTimerSec));
      this.lockdownBanner.className = 'ns-lockdown prep';
    } else if (snap.phase === 'lockdown_hunt') {
      this.lockdownBanner.textContent = ns.lockdown.huntBanner(this.fmtSec(snap.huntTimerSec));
      this.lockdownBanner.className = 'ns-lockdown hunt';
    } else {
      this.lockdownBanner.className = 'ns-lockdown hidden';
    }

    // 4. Locker Slats
    if (snap.inLockerId) {
      const skipHint =
        snap.phase === 'lockdown_prep' && snap.prepTimerSec >= 5
          ? ` · ${ns.hud.skipToHuntHint}`
          : '';
      this.lockerOverlay.innerHTML = `
        <div class="ns-slats"></div>
        <div class="ns-locker-hint">${this.esc(ns.hud.exitLockerHint + skipHint)}</div>
      `;
      this.lockerOverlay.classList.remove('hidden');
    } else {
      this.lockerOverlay.classList.add('hidden');
    }

    // 5. Docked Left Inspection Column (desk_check ONLY — world stays 100% live!)
    const showDesk = snap.phase === 'desk_check' && visitor !== null;
    this.inspectCol.classList.toggle('hidden', !showDesk);
    this.actionBar.classList.toggle('hidden', !showDesk);
    if (showDesk && visitor) {
      const key = `${visitor.id}:${this.crtOpen}:${snap.flareAmmo}:${langRefresh ? Date.now() : 'ok'}`;
      if (key !== this.lastVisitorKey) {
        this.lastVisitorKey = key;
        this.renderInspectCol(visitor, snap);
      }
      this.renderActionBar(snap);
    }

    // 6. 6:00 AM Punch-Card Debrief
    if (snap.phase === 'shift_complete') {
      this.debriefOverlay.innerHTML = `
        <div class="ns-card-modal">
          <div class="ns-eyebrow">${this.esc(ns.debrief.eyebrow)}</div>
          <h2 class="ns-modal-title">${this.esc(ns.debrief.title)}</h2>
          <div class="ns-stats">
            <div><span>${this.esc(ns.debrief.approvedLabel)}</span><b>${snap.approvedCorrect}</b></div>
            <div><span>${this.esc(ns.debrief.quarantinedLabel)}</span><b>${snap.quarantinedCorrect}</b></div>
            <div><span>${this.esc(ns.debrief.flareLabel)}</span><b>${snap.flaredMimics}</b></div>
            <div><span>${this.esc(ns.debrief.casualtyLabel)}</span><b>${snap.nightCasualties.length}</b></div>
            <div><span>${this.esc(ns.debrief.missedLabel)}</span><b>${snap.missedMimicCount}</b></div>
          </div>
          <p class="ns-modal-note">${this.esc(ns.debrief.nextMilestoneNote)}</p>
          <div class="ns-modal-btns">
            <button type="button" id="ns-deb-retry" class="tla-horror-btn tla-horror-btn-primary">${this.esc(ns.debrief.retryBtn)}</button>
            <button type="button" id="ns-deb-menu" class="tla-horror-btn">${this.esc(ns.debrief.menuBtn)}</button>
          </div>
        </div>
      `;
      this.debriefOverlay.classList.remove('hidden');
      this.debriefOverlay.querySelector('#ns-deb-retry')?.addEventListener('click', () => this.callbacks.onRetryNight());
      this.debriefOverlay.querySelector('#ns-deb-menu')?.addEventListener('click', () => this.callbacks.onMainMenu());
    } else {
      this.debriefOverlay.classList.add('hidden');
    }

    // 7. Game Over (Caught)
    if (snap.phase === 'game_over') {
      this.gameOverOverlay.innerHTML = `
        <div class="ns-card-modal ns-card-danger">
          <div class="ns-eyebrow">${this.esc(ns.gameOver.eyebrow)}</div>
          <h2 class="ns-modal-title">${this.esc(ns.gameOver.title)}</h2>
          <p class="ns-modal-note">${this.esc(snap.gameOverReason ?? ns.gameOver.defaultReason)}</p>
          <div class="ns-modal-btns">
            <button type="button" id="ns-go-retry" class="tla-horror-btn tla-horror-btn-primary">${this.esc(ns.gameOver.retryBtn)}</button>
            <button type="button" id="ns-go-menu" class="tla-horror-btn">${this.esc(ns.gameOver.menuBtn)}</button>
          </div>
        </div>
      `;
      this.gameOverOverlay.classList.remove('hidden');
      this.gameOverOverlay.querySelector('#ns-go-retry')?.addEventListener('click', () => this.callbacks.onRetryNight());
      this.gameOverOverlay.querySelector('#ns-go-menu')?.addEventListener('click', () => this.callbacks.onMainMenu());
    } else {
      this.gameOverOverlay.classList.add('hidden');
    }
  }

  private renderMicPopover(mic: MicDetectorSnapshot): void {
    const ns = this.i18n.t().nightShift;
    const pct = Math.round(mic.threshold * 100);
    const lvl = Math.round(mic.level01 * 100);
    this.micPopover.classList.remove('hidden');
    this.micPopover.innerHTML = `
      <div class="ns-mic-row"><span>${this.esc(ns.mic.sensitivityLabel)}</span><b>${mic.threshold.toFixed(2)}</b></div>
      <div class="ns-mic-meter"><div class="ns-mic-fill" style="width:${lvl}%"></div><div class="ns-mic-tick" style="left:${Math.min(100, Math.round(mic.threshold * 320))}%"></div></div>
      <input type="range" min="8" max="65" value="${pct}" class="ns-mic-slider" />
      <div class="ns-mic-priv">${this.esc(ns.mic.privacyNote)}</div>
      <div class="ns-mic-foot">
        <button type="button" id="ns-mic-off-btn" class="ns-mini-btn">${this.esc(ns.mic.off)}</button>
        <button type="button" id="ns-mic-close-btn" class="ns-mini-btn">OK</button>
      </div>
    `;
    const slider = this.micPopover.querySelector('.ns-mic-slider') as HTMLInputElement | null;
    slider?.addEventListener('input', () => {
      const next = Number(slider.value) / 100;
      this.callbacks.onMicThresholdChange(next);
    });
    this.micPopover.querySelector('#ns-mic-off-btn')?.addEventListener('click', () => {
      this.micPopoverOpen = false;
      this.micPopover.classList.add('hidden');
      this.callbacks.onToggleMic();
    });
    this.micPopover.querySelector('#ns-mic-close-btn')?.addEventListener('click', () => {
      this.micPopoverOpen = false;
      this.micPopover.classList.add('hidden');
    });
  }

  private renderInspectCol(visitor: VisitorDossier, _snap: NightShiftSnapshot): void {
    const ns = this.i18n.t().nightShift;
    const vl = this.getVisitorLocale(visitor.i18nKey);
    const barcodeHtml = visitor.idCard.hasBarcode
      ? `<div class="ns-barcode"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>`
      : `<div class="ns-barcode-missing">${this.esc(ns.hud.idMissingBarcode)}</div>`;

    const crtHtml = this.crtOpen
      ? `
      <div class="ns-crt">
        <div class="ns-crt-head"><span>${this.esc(ns.hud.crtHeader)}</span><span>${this.esc(ns.hud.crtToggleHint)}</span></div>
        <div class="ns-crt-line"><b>&gt;</b> ${this.esc(visitor.crtRecord.nameId)}</div>
        <div class="ns-crt-line ${visitor.crtRecord.statusDanger ? 'danger' : ''}"><b>&gt;</b> ${this.esc(ns.crt.statusPrefix)} ${this.esc(visitor.crtRecord.status)}</div>
        <div class="ns-crt-line"><b>&gt;</b> ${this.esc(visitor.crtRecord.ageRoom)}</div>
        <div class="ns-crt-line"><b>&gt;</b> ${this.esc(visitor.crtRecord.note)}</div>
      </div>`
      : `<button type="button" id="ns-crt-open" class="ns-crt-collapsed">${this.esc(ns.hud.crtToggleHint)}</button>`;

    this.inspectCol.innerHTML = `
      <div class="ns-idcard">
        <div class="ns-id-head">${this.esc(ns.hud.idHeader)}</div>
        <div class="ns-id-body">
          <img class="ns-id-photo" src="/assets/textures/npcs/face_${this.esc(visitor.idCard.photoKey)}.png" alt="${this.esc(visitor.idCard.name)}" />
          <div class="ns-id-meta">
            <div class="ns-id-name">${this.esc(visitor.idCard.name)}</div>
            <div class="ns-id-field">${this.esc(visitor.idCard.code)}</div>
            <div class="ns-id-field">${this.esc(visitor.idCard.roomAge)}</div>
            <div class="ns-id-field">ISS: ${this.esc(visitor.idCard.issued)}</div>
          </div>
        </div>
        ${barcodeHtml}
      </div>
      ${crtHtml}
      <div class="ns-qa-chips">
        <button type="button" class="ns-qa-btn" data-q="1">[1] ${this.esc(vl.q1Label)}</button>
        <button type="button" class="ns-qa-btn" data-q="2">[2] ${this.esc(vl.q2Label)}</button>
        <button type="button" class="ns-qa-btn" data-q="3">[3] ${this.esc(vl.q3Label)}</button>
      </div>
    `;

    this.inspectCol.querySelector('#ns-crt-open')?.addEventListener('click', () => this.toggleCrt());
    this.inspectCol.querySelectorAll<HTMLButtonElement>('.ns-qa-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const num = Number(btn.getAttribute('data-q')) as 1 | 2 | 3;
        this.callbacks.onAskQuestion(num);
      });
    });
  }

  private renderActionBar(snap: NightShiftSnapshot): void {
    const ns = this.i18n.t().nightShift;
    this.actionBar.innerHTML = `
      <button type="button" id="ns-act-approve" class="ns-act ns-act-ok">${this.esc(ns.actions.approve)}</button>
      <button type="button" id="ns-act-photo" class="ns-act">${this.esc(ns.actions.photograph)}</button>
      <button type="button" id="ns-act-shut" class="ns-act ns-act-warn">${this.esc(ns.actions.quarantine)}</button>
      <button type="button" id="ns-act-uv" class="ns-act ns-act-uv ${snap.flareDrawn ? 'drawn' : ''}">${this.esc(ns.actions.halcyonUv(snap.flareAmmo))}</button>
    `;
    this.actionBar.querySelector('#ns-act-approve')?.addEventListener('click', () => this.callbacks.onApprove());
    this.actionBar.querySelector('#ns-act-photo')?.addEventListener('click', () => this.callbacks.onPhotograph());
    this.actionBar.querySelector('#ns-act-shut')?.addEventListener('click', () => this.callbacks.onQuarantine());
    this.actionBar.querySelector('#ns-act-uv')?.addEventListener('click', () => this.callbacks.onToggleFlare());
  }

  private getVisitorLocale(key: string): NightShiftVisitorLocale {
    const map = this.i18n.t().nightShift.visitors as Readonly<Record<string, NightShiftVisitorLocale>>;
    return map[key] ?? map['vis_hannah_ellis']!;
  }

  private fmtSec(sec: number): string {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  private injectStyles(): void {
    if (document.getElementById('ns-hud-styles')) return;
    const style = document.createElement('style');
    style.id = 'ns-hud-styles';
    style.textContent = `
      #hud-root.tla-nightshift-mode .tla-phone,
      #hud-root.tla-nightshift-mode .tla-equip,
      #hud-root.tla-nightshift-mode .tla-reticle,
      #hud-root.tla-nightshift-mode .tla-viewfinder,
      #hud-root.tla-nightshift-mode .tla-pa,
      #hud-root.tla-nightshift-mode .tla-rollcall,
      #hud-root.tla-nightshift-mode .tla-prompt { display: none !important; }

      .ns-root { position: fixed; inset: 0; pointer-events: none; z-index: 12; font-family: var(--font-ui); color: var(--ink-bone); }
      .ns-top { position: fixed; top: 10px; left: 14px; right: 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; pointer-events: none; }
      .ns-top-left, .ns-top-right { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
      .ns-pill { background: rgba(8,10,12,0.82); border: 1px solid var(--hairline); padding: 5px 10px; font-size: 11px; letter-spacing: 0.08em; color: var(--ink-bone); }
      .ns-pill-clock { color: var(--ink-brass); border-color: rgba(184,158,105,0.45); font-weight: 600; }
      .ns-pill-uv { color: #cbb2ff; border-color: rgba(155,108,255,0.45); }
      .ns-pill-btn { pointer-events: auto; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-ui); }
      .ns-pill-btn:hover { border-color: var(--ink-brass); }
      .ns-pill-btn.active { border-color: var(--ink-brass); color: var(--ink-brass); }
      .ns-pill-btn.mic-on { border-color: #5ce888; color: #5ce888; }
      .ns-mic-mini { width: 32px; height: 5px; background: rgba(255,255,255,0.12); display: inline-block; position: relative; }
      .ns-mic-mini i { position: absolute; left: 0; top: 0; bottom: 0; background: #5ce888; }

      .ns-mic-popover { position: fixed; top: 48px; right: 14px; width: 248px; background: rgba(8,10,12,0.94); border: 1px solid var(--hairline); padding: 12px; pointer-events: auto; z-index: 20; }
      .ns-mic-row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 6px; color: var(--ink-bone); }
      .ns-mic-meter { position: relative; height: 8px; background: rgba(255,255,255,0.1); margin-bottom: 8px; }
      .ns-mic-fill { height: 100%; background: #5ce888; width: 0; }
      .ns-mic-tick { position: absolute; top: -2px; bottom: -2px; width: 2px; background: var(--ink-crimson-bright); }
      .ns-mic-slider { width: 100%; margin: 4px 0 8px; accent-color: #5ce888; }
      .ns-mic-priv { font-size: 10px; color: var(--ink-muted); margin-bottom: 8px; line-height: 1.35; }
      .ns-mic-foot { display: flex; justify-content: space-between; gap: 6px; }
      .ns-mini-btn { flex: 1; background: #14181c; border: 1px solid var(--hairline); color: var(--ink-bone); padding: 4px 8px; font-family: var(--font-ui); font-size: 10px; cursor: pointer; }

      .ns-chore { position: fixed; top: 50px; left: 14px; background: rgba(8,10,12,0.82); border-left: 2px solid var(--ink-brass); padding: 6px 12px; font-size: 11px; letter-spacing: 0.05em; color: #ece3cf; }
      .ns-lockdown { position: fixed; top: 52px; left: 50%; transform: translateX(-50%); padding: 7px 18px; font-size: 13px; font-weight: 700; letter-spacing: 0.16em; border: 1px solid var(--ink-crimson-bright); background: rgba(48,8,8,0.88); color: #ffd9d9; }
      .ns-lockdown.hunt { animation: nsPulseRed 0.9s ease-in-out infinite; }
      @keyframes nsPulseRed { 0%, 100% { opacity: 1; } 50% { opacity: 0.65; } }

      /* Docked left inspection column — leaves >= 68% live viewport open on 1280x800 */
      .ns-inspect { position: fixed; top: 82px; left: 14px; width: 310px; display: flex; flex-direction: column; gap: 8px; pointer-events: auto; }
      .ns-idcard { background: #dad2be; color: #1a1917; border: 1px solid #8d8573; padding: 10px; font-family: var(--font-typewriter); box-shadow: 0 10px 26px rgba(0,0,0,0.55); }
      .ns-id-head { font-family: var(--font-ui); font-size: 10px; letter-spacing: 0.16em; border-bottom: 1px solid rgba(26,25,23,0.28); padding-bottom: 4px; margin-bottom: 7px; font-weight: 700; }
      .ns-id-body { display: flex; gap: 10px; align-items: center; }
      .ns-id-photo { width: 74px; height: 74px; object-fit: cover; border: 1px solid #5c574d; image-rendering: pixelated; background: #222; }
      .ns-id-meta { display: flex; flex-direction: column; gap: 2px; font-size: 11px; }
      .ns-id-name { font-size: 13px; font-weight: 700; letter-spacing: 0.04em; }
      .ns-id-field { opacity: 0.86; }
      .ns-barcode { display: flex; align-items: stretch; gap: 3px; height: 18px; margin-top: 8px; justify-content: center; background: #ece6d7; padding: 2px 8px; border: 1px solid rgba(0,0,0,0.16); }
      .ns-barcode span { width: 3px; background: #141414; }
      .ns-barcode span:nth-child(3n) { width: 6px; }
      .ns-barcode span:nth-child(4n) { width: 2px; }
      .ns-barcode-missing { margin-top: 8px; height: 20px; border: 1px dashed #8f2424; color: #8f2424; font-family: var(--font-ui); font-size: 10px; font-weight: 700; letter-spacing: 0.14em; display: flex; align-items: center; justify-content: center; background: rgba(180,40,40,0.08); }

      .ns-crt { background: rgba(6,16,10,0.92); border: 1px solid rgba(92,232,136,0.45); padding: 9px 11px; font-family: var(--font-ui); color: #5ce888; font-size: 11px; line-height: 1.48; box-shadow: inset 0 0 18px rgba(40,180,90,0.12); }
      .ns-crt-head { display: flex; justify-content: space-between; font-size: 9px; letter-spacing: 0.12em; opacity: 0.72; border-bottom: 1px solid rgba(92,232,136,0.25); padding-bottom: 3px; margin-bottom: 5px; }
      .ns-crt-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ns-crt-line.danger { color: #ff6e6e; font-weight: 700; }
      .ns-crt-collapsed { background: rgba(6,16,10,0.84); border: 1px solid rgba(92,232,136,0.45); color: #5ce888; padding: 6px 10px; font-family: var(--font-ui); font-size: 10px; cursor: pointer; text-align: left; }

      .ns-qa-chips { display: flex; flex-direction: column; gap: 4px; }
      .ns-qa-btn { background: rgba(8,10,12,0.86); border: 1px solid var(--hairline); color: var(--ink-bone); padding: 6px 10px; text-align: left; font-family: var(--font-ui); font-size: 11px; cursor: pointer; }
      .ns-qa-btn:hover { border-color: var(--ink-brass); color: #fff6e3; }

      .ns-polaroid { position: fixed; right: 18px; bottom: 78px; width: 176px; background: #e8e2d5; padding: 7px 7px 18px; box-shadow: 0 12px 30px rgba(0,0,0,0.75); cursor: pointer; pointer-events: auto; transform: rotate(2deg); }
      .ns-polaroid img { width: 100%; display: block; border: 1px solid #222; }
      .ns-pol-label { color: #24211c; font-family: var(--font-ui); font-size: 9px; letter-spacing: 0.12em; text-align: center; margin-top: 5px; font-weight: 700; }
      .ns-polaroid-zoom { position: fixed; inset: 0; background: rgba(4,6,8,0.82); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 40; pointer-events: auto; cursor: pointer; }
      .ns-polaroid-zoom img { max-width: 72vw; max-height: 74vh; border: 10px solid #e8e2d5; }
      .ns-polaroid-zoom .ns-pol-label { color: var(--ink-bone); margin-top: 10px; font-size: 11px; }

      .ns-subtitle { position: fixed; bottom: 78px; left: 50%; transform: translateX(-50%); max-width: 680px; width: calc(100vw - 440px); min-width: 320px; text-align: center; font-family: var(--font-narrative); font-size: 19px; line-height: 1.4; color: #f1eadb; text-shadow: 0 2px 12px rgba(0,0,0,0.95), 0 0 22px rgba(0,0,0,0.9); pointer-events: none; padding: 4px 10px; }
      .ns-toast { position: fixed; top: 96px; left: 50%; transform: translateX(-50%); background: rgba(8,10,12,0.88); border: 1px solid rgba(184,158,105,0.45); padding: 6px 14px; font-size: 11px; letter-spacing: 0.08em; color: var(--ink-bone); }

      .ns-stamina-wrap { position: fixed; bottom: 58px; left: 50%; transform: translateX(-50%); width: 220px; height: 5px; background: rgba(8,10,12,0.75); border: 1px solid var(--hairline); }
      .ns-stamina-fill { height: 100%; background: var(--ink-brass); width: 100%; transition: width 60ms linear; }
      .ns-stamina-fill.exhausted { background: var(--ink-crimson-bright); animation: nsPulseRed 0.45s infinite; }

      .ns-prompt { position: fixed; top: 55%; left: 50%; transform: translateX(-50%); background: rgba(8,10,12,0.86); border: 1px solid var(--hairline); padding: 6px 14px; font-size: 11px; letter-spacing: 0.08em; color: var(--ink-bone); }
      .ns-hold-ring { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); pointer-events: none; }
      .ns-ring-bg { fill: none; stroke: rgba(255,255,255,0.18); stroke-width: 3; }
      .ns-ring-fg { fill: none; stroke: var(--ink-brass); stroke-width: 3.5; transform: rotate(-90deg); transform-origin: 22px 22px; }

      .ns-actions { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; pointer-events: auto; flex-wrap: nowrap; }
      .ns-act { background: rgba(8,10,12,0.92); border: 1px solid var(--hairline); color: var(--ink-bone); padding: 10px 16px; font-family: var(--font-ui); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; cursor: pointer; white-space: nowrap; flex-shrink: 0; }
      .ns-act:hover { border-color: var(--ink-brass); }
      .ns-act-ok { border-color: rgba(92,232,136,0.5); color: #9df4b8; }
      .ns-act-warn { border-color: rgba(201,76,76,0.65); color: #ffabab; }
      .ns-act-uv { border-color: rgba(155,108,255,0.65); color: #d4bdff; }
      .ns-act-uv.drawn { background: rgba(102,52,210,0.45); box-shadow: 0 0 18px rgba(155,108,255,0.45); }

      .ns-locker { position: fixed; inset: 0; pointer-events: none; z-index: 15; }
      .ns-slats {
        position: absolute; inset: 0;
        background:
          linear-gradient(90deg, rgba(4,5,7,0.98) 0%, rgba(4,5,7,0.98) 26%, transparent 26%, transparent 32%, rgba(4,5,7,0.96) 32%, rgba(4,5,7,0.96) 40%, transparent 40%, transparent 60%, rgba(4,5,7,0.96) 60%, rgba(4,5,7,0.96) 68%, transparent 68%, transparent 74%, rgba(4,5,7,0.98) 74%, rgba(4,5,7,0.98) 100%),
          repeating-linear-gradient(180deg, rgba(5,6,8,0.92) 0px, rgba(5,6,8,0.92) 18px, transparent 18px, transparent 42px);
      }
      .ns-locker-hint { position: absolute; bottom: 26px; left: 50%; transform: translateX(-50%); background: rgba(8,10,12,0.88); border: 1px solid var(--hairline); padding: 6px 14px; font-size: 11px; letter-spacing: 0.1em; color: var(--ink-brass); }

      .ns-flash { position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 35; }
      .ns-flash.fire-dslr { background: rgba(255,255,255,0.92); opacity: 1; transition: opacity 180ms ease-out; }
      .ns-flash.fire-flare { background: radial-gradient(circle, rgba(240,224,255,0.96) 0%, rgba(135,84,255,0.72) 60%, rgba(30,10,60,0.4) 100%); opacity: 1; transition: opacity 520ms ease-out; }
      .ns-blackout { position: fixed; inset: 0; background: #050507; z-index: 36; pointer-events: none; }

      .ns-overlay { position: fixed; inset: 0; background: rgba(5,7,9,0.9); display: flex; align-items: center; justify-content: center; pointer-events: auto; z-index: 50; }
      .ns-card-modal { width: min(460px, 92vw); background: #0d1013; border: 1px solid var(--hairline); border-top: 2px solid var(--ink-brass); padding: 28px; text-align: center; }
      .ns-card-danger { border-top-color: var(--ink-crimson-bright); }
      .ns-eyebrow { font-size: 10px; letter-spacing: 0.22em; color: var(--ink-brass); margin-bottom: 8px; }
      .ns-modal-title { margin: 0 0 18px; font-family: var(--font-display); font-size: 26px; letter-spacing: 0.14em; color: var(--ink-bone); }
      .ns-stats { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; border-top: 1px solid var(--hairline); border-bottom: 1px solid var(--hairline); padding: 12px 0; font-size: 12px; }
      .ns-stats div { display: flex; justify-content: space-between; }
      .ns-modal-note { font-family: var(--font-narrative); font-size: 17px; color: var(--ink-muted); margin: 0 0 20px; line-height: 1.45; }
      .ns-modal-btns { display: flex; gap: 10px; justify-content: center; }
    `;
    document.head.append(style);
  }
}

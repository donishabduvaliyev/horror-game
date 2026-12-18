/** Archival Psychological Dread Desktop HUD: AAA Title Menu, Settings, Pause, boxless film subtitles, DSLR & Registers. */
import type { EventBus } from '../core/EventBus.ts';
import type { ShotTargetId } from '../core/GameState.ts';
import type { CapturedPhoto } from '../camera-tool/PhotoAnomalySystem.ts';
import type { I18nManager } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { DEFAULT_SETTINGS, type GameSettings } from '../persistence/SettingsStore.ts';

export interface HudCallbacks {
  readonly i18n: I18nManager;
  readonly initialSettings: GameSettings;
  readonly hasSavedShift?: boolean;
  readonly onBeginClick: () => void;
  readonly onContinueClick?: () => void;
  readonly onRestartClick?: () => void;
  readonly onResumeClick?: () => void;
  readonly onMainMenuClick?: () => void;
  readonly onSettingsChange: (next: GameSettings) => void;
  readonly onCloseModal: () => void;
  readonly onOpenPhoto: (photoId: string) => string | null;
  readonly getPhotos: () => readonly CapturedPhoto[];
  readonly getShotList: () => Array<{ id: ShotTargetId; label: string; done: boolean }>;
  readonly getHiddenCluesCount?: () => number;
  readonly onBreakerAttempt?: (sequence: readonly string[]) => { solved: boolean };
  readonly onMasterRegisterAction?: (action: 'cross_out' | 'sign_dismissed' | 'mark_present') => void;
}

export class HudController {
  private readonly root: HTMLElement;
  private readonly callbacks: HudCallbacks;
  private readonly i18n: I18nManager;
  private settings: GameSettings;
  private hasSavedShift: boolean;

  private readonly startOverlay: HTMLDivElement;
  private readonly pauseOverlay: HTMLDivElement;
  private readonly settingsOverlay: HTMLDivElement;
  private readonly vignette: HTMLDivElement;
  private readonly grainOverlay: HTMLDivElement;
  private readonly joltOverlay: HTMLDivElement;
  private readonly hallucinationOverlay: HTMLDivElement;
  private readonly reticle: HTMLDivElement;
  private readonly promptBox: HTMLDivElement;
  private readonly toastBox: HTMLDivElement;
  private readonly phoneCard: HTMLDivElement;
  private readonly equipStrip: HTMLDivElement;
  private readonly viewfinder: HTMLDivElement;
  private readonly flashOverlay: HTMLDivElement;
  private readonly driveOverlay: HTMLDivElement;
  private readonly modalOverlay: HTMLDivElement;
  private readonly paBanner: HTMLDivElement;
  private readonly rollCallBanner: HTMLDivElement;
  private readonly narrationBox: HTMLDivElement;
  private readonly endScreen: HTMLDivElement;

  private toastTimer: number | null = null;
  private narrationTimer: number | null = null;
  private paTimer: number | null = null;
  private settingsReturnTarget: 'start' | 'pause' = 'start';
  private lastInventory = {
    hasKeys: false,
    hasCamera: false,
    flashlightAvailable: false,
    flashlightOn: false,
    viewfinderOpen: false,
    shotsCompleted: 0,
    totalShots: 4,
  };
  private lastStealth: {
    crouching: boolean;
    inCover: boolean;
    posture: 'exposed' | 'quiet' | 'hidden';
    hunted: boolean;
  } = {
    crouching: false,
    inCover: false,
    posture: 'exposed',
    hunted: false,
  };

  constructor(root: HTMLElement, bus: EventBus, callbacks: HudCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.i18n = callbacks.i18n;
    this.settings = callbacks.initialSettings;
    this.hasSavedShift = Boolean(callbacks.hasSavedShift);
    this.injectStyles();

    this.vignette = this.el('div', 'tla-vignette');
    this.grainOverlay = this.el('div', 'tla-grain');
    this.joltOverlay = this.el('div', 'tla-jolt');
    this.hallucinationOverlay = this.el('div', 'tla-hallucination-pulse');
    this.reticle = this.el('div', 'tla-reticle');
    this.promptBox = this.el('div', 'tla-prompt hidden');
    this.toastBox = this.el('div', 'tla-toast hidden');

    this.phoneCard = this.el('div', 'tla-phone');
    this.equipStrip = this.el('div', 'tla-equip');
    this.viewfinder = this.el('div', 'tla-viewfinder hidden');
    this.flashOverlay = this.el('div', 'tla-flash');
    this.driveOverlay = this.el('div', 'tla-drive hidden');
    this.paBanner = this.el('div', 'tla-pa hidden');
    this.rollCallBanner = this.el('div', 'tla-rollcall hidden');
    this.narrationBox = this.el('div', 'tla-narration hidden stage-1');
    this.modalOverlay = this.el('div', 'tla-modal hidden');
    this.endScreen = this.el('div', 'tla-end hidden');
    this.startOverlay = this.el('div', 'tla-start');
    this.pauseOverlay = this.el('div', 'tla-pause hidden');
    this.settingsOverlay = this.el('div', 'tla-settings-backdrop hidden');

    this.renderStaticUi();
    this.root.classList.add('tla-in-menu');

    this.root.append(
      this.vignette,
      this.grainOverlay,
      this.joltOverlay,
      this.hallucinationOverlay,
      this.reticle,
      this.promptBox,
      this.toastBox,
      this.phoneCard,
      this.equipStrip,
      this.viewfinder,
      this.flashOverlay,
      this.driveOverlay,
      this.paBanner,
      this.rollCallBanner,
      this.narrationBox,
      this.modalOverlay,
      this.pauseOverlay,
      this.settingsOverlay,
      this.endScreen,
      this.startOverlay,
    );

    // Event bindings
    bus.on('interact:prompt', ({ text }) => {
      if (text) {
        this.renderPromptText(text);
        this.promptBox.classList.remove('hidden');
      } else {
        this.promptBox.classList.add('hidden');
      }
    });

    bus.on('phone:toggle', ({ open }) => {
      this.phoneCard.classList.toggle('hidden', !open);
    });

    bus.on('inventory:updated', (inv) => {
      this.lastInventory = inv;
      this.renderEquipStrip(inv);
    });

    bus.on('stealth:changed', (s) => {
      this.lastStealth = s;
      this.renderEquipStrip(this.lastInventory);
    });

    bus.on('evidence:tampered', () => {
      this.showToast(this.i18n.t().hud.evidenceTamperedToast);
    });

    bus.on('viewfinder:toggle', ({ active }) => {
      this.viewfinder.classList.toggle('hidden', !active);
    });

    bus.on('photo:captured', ({ isAnomaly }) => {
      this.flashOverlay.classList.add('fire');
      setTimeout(() => this.flashOverlay.classList.remove('fire'), 160);
      const t = this.i18n.t();
      this.showToast(isAnomaly ? t.hud.photoAnomalyToast : t.hud.photoSavedToast);
    });

    bus.on('drive:start', ({ durationMs }) => {
      this.driveOverlay.classList.remove('hidden');
      setTimeout(() => this.driveOverlay.classList.add('hidden'), durationMs);
    });

    bus.on('pa:announcement', ({ text }) => {
      const t = this.i18n.t();
      this.paBanner.textContent = `${t.hud.paSpeakerPrefix} "${text}"`;
      this.paBanner.classList.remove('hidden');
      if (this.paTimer !== null) window.clearTimeout(this.paTimer);
      this.paTimer = window.setTimeout(() => {
        this.paBanner.classList.add('hidden');
        this.paTimer = null;
      }, 6500);
    });

    bus.on('rollcall:start', ({ durationMs, prompt }) => {
      const t = this.i18n.t();
      this.rollCallBanner.innerHTML = `
        <div class="tla-rc-title">${this.esc(t.hud.rollCallPrefix)} "${this.esc(prompt)}"</div>
        <div class="tla-rc-hint">${this.esc(t.hud.rollCallHint)}</div>
        <div class="tla-rc-track"><div class="tla-rc-fill" style="animation-duration:${durationMs}ms"></div></div>
      `;
      this.rollCallBanner.classList.remove('hidden');
    });

    bus.on('rollcall:resolved', ({ message }) => {
      this.rollCallBanner.classList.add('hidden');
      this.showToast(message);
    });

    bus.on('clue:discovered', ({ caption, count, total }) => {
      const t = this.i18n.t();
      this.showToast(t.hud.clueDiscovered(count, total, caption));
    });

    bus.on('register:open', (payload) => {
      if (payload.isMasterHall) {
        this.renderMasterRegisterModal(
          payload.entries,
          payload.line21Text,
          payload.hiddenCluesCount ?? 0,
          Boolean(payload.crossedOutName),
          Boolean(payload.alteredMasterRegister),
          (act) => callbacks.onMasterRegisterAction?.(act),
          callbacks.onCloseModal,
          Boolean(payload.canRestoreContinuity),
          Boolean(payload.isPeriod5Campaign),
        );
      } else {
        this.renderRegisterModal(
          payload.entries,
          payload.line21Text,
          payload.revealed,
          callbacks.onCloseModal,
        );
      }
    });

    bus.on('breaker:open', ({ solved }) => {
      this.renderBreakerModal(
        solved,
        (seq) => callbacks.onBreakerAttempt?.(seq) ?? { solved: false },
        callbacks.onCloseModal,
      );
    });

    bus.on('ending:triggered', ({ title, subtitle, epilogue, badgeLine, stats, campaignStats }) => {
      const t = this.i18n.t();
      this.clearNarration();
      this.promptBox.classList.add('hidden');
      this.modalOverlay.classList.add('hidden');
      this.pauseOverlay.classList.add('hidden');
      this.settingsOverlay.classList.add('hidden');
      const statsHtml = campaignStats
        ? `
          <p class="tla-end-note">${this.esc(campaignStats.variantNote)}</p>
          <div class="tla-end-stats">
            <span>${this.esc(t.investigation.labels.campaignStatPeriods)}: <b>${campaignStats.correctPeriods}/${campaignStats.totalPeriods}</b></span>
            <span>${this.esc(t.investigation.labels.campaignStatDeductions)}: <b>${campaignStats.linkedDeductions}</b></span>
            <span>${this.esc(t.investigation.labels.campaignStatEvidence)}: <b>${campaignStats.evidenceCount}</b></span>
          </div>
        `
        : `
          <div class="tla-end-stats">
            <span>${this.esc(t.endings.statClues)}: <b>${stats.clues}/4</b></span>
            <span>${this.esc(t.endings.statDepth)}: <b>${stats.loopDepth}</b></span>
            <span>${this.esc(t.endings.statRollCall)}: <b>${this.esc(stats.answeredRollCall ? t.endings.answered : t.endings.silent)}</b></span>
          </div>
        `;
      this.endScreen.innerHTML = `
        <div class="tla-end-inner">
          <div class="tla-end-sub">${this.esc(subtitle)}</div>
          <div class="tla-end-title">${this.esc(title)}</div>
          <div class="tla-rule-center"></div>
          <p class="tla-end-epilogue">${this.esc(epilogue)}</p>
          <div class="tla-end-badge">${this.esc(badgeLine)}</div>
          ${statsHtml}
          <button id="tla-restart-btn" class="tla-horror-btn tla-horror-btn-primary">${this.esc(t.endings.restartBtn)}</button>
        </div>
      `;
      this.endScreen.classList.remove('hidden');
      this.endScreen.querySelector('#tla-restart-btn')?.addEventListener('click', () => {
        callbacks.onRestartClick?.();
      });
    });

    bus.on('atmosphere:tension', ({ tension }) => {
      const tNorm = Math.min(1, Math.max(0, tension / 100));
      const edgeAlpha = (0.42 + tNorm * 0.42).toFixed(2);
      const innerClear = Math.round(58 - tNorm * 16);
      this.vignette.style.background = `radial-gradient(circle, transparent ${innerClear}%, rgba(0,0,0,${edgeAlpha}) 100%)`;
      this.vignette.classList.toggle('dread', tension >= 70);
      this.grainOverlay.style.opacity = (0.026 + tNorm * 0.044).toFixed(3);
    });

    bus.on('atmosphere:jolt', () => {
      this.joltOverlay.classList.add('fire');
      window.setTimeout(() => this.joltOverlay.classList.remove('fire'), 210);
    });

    bus.on('hallucination:pulse', ({ durationMs, silent }) => {
      this.hallucinationOverlay.classList.toggle('silent', silent);
      this.hallucinationOverlay.classList.remove('fire');
      void this.hallucinationOverlay.offsetWidth;
      this.hallucinationOverlay.classList.add('fire');
      window.setTimeout(() => this.hallucinationOverlay.classList.remove('fire'), Math.max(180, durationMs));
    });

    bus.on('narration:clear', () => {
      this.clearNarration();
    });

    bus.on('narration:play', ({ text, stage, durationMs }) => {
      if (this.narrationTimer !== null) {
        window.clearTimeout(this.narrationTimer);
        this.narrationTimer = null;
      }
      if (!this.settings.subtitlesEnabled) {
        this.narrationBox.classList.add('hidden');
        return;
      }
      this.narrationBox.className = `tla-narration stage-${stage}`;
      this.narrationBox.textContent = text;
      this.narrationTimer = window.setTimeout(() => {
        this.narrationBox.classList.add('hidden');
        this.narrationTimer = null;
      }, durationMs);
    });

    bus.on('gallery:toggle', ({ open }) => {
      if (!open) {
        this.modalOverlay.classList.add('hidden');
        return;
      }
      this.renderGalleryModal(
        callbacks.getShotList(),
        callbacks.getPhotos,
        callbacks.onOpenPhoto,
        callbacks.onCloseModal,
        callbacks.getHiddenCluesCount?.() ?? 0,
      );
    });

    bus.on('chapter:end', ({ title, subtitle }) => {
      const t = this.i18n.t();
      this.promptBox.classList.add('hidden');
      this.clearNarration();
      this.endScreen.innerHTML = `
        <div class="tla-end-inner">
          <div class="tla-end-sub">${this.esc(subtitle)}</div>
          <div class="tla-end-title">${this.esc(title)}</div>
          <div class="tla-rule-center"></div>
          <p class="tla-end-note">${this.esc(t.register.line21Present)}</p>
          <button id="tla-restart-btn" class="tla-horror-btn tla-horror-btn-primary">${this.esc(t.endings.restartBtn)}</button>
        </div>
      `;
      this.endScreen.classList.remove('hidden');
      this.endScreen.querySelector('#tla-restart-btn')?.addEventListener('click', () => {
        callbacks.onRestartClick?.();
      });
    });
  }

  applySettings(next: GameSettings, options?: { hasSavedShift?: boolean }): void {
    this.settings = next;
    if (options?.hasSavedShift !== undefined) {
      this.hasSavedShift = options.hasSavedShift;
    }
    if (!this.settings.subtitlesEnabled) {
      this.clearNarration();
    }
    const wasInMenu = !this.startOverlay.classList.contains('hidden');
    this.renderStaticUi();
    if (wasInMenu) {
      this.root.classList.add('tla-in-menu');
    }
  }

  setNightShiftMode(active: boolean): void {
    this.root.classList.toggle('tla-nightshift-mode', active);
  }

  setStartMenuVisible(visible: boolean, hasSavedShift?: boolean): void {
    if (hasSavedShift !== undefined) {
      this.hasSavedShift = hasSavedShift;
      this.renderStartMenu();
    }
    this.root.classList.toggle('tla-in-menu', visible);
    this.startOverlay.classList.toggle('hidden', !visible);
    if (visible) {
      this.pauseOverlay.classList.add('hidden');
      this.settingsOverlay.classList.add('hidden');
    }
  }

  setPauseVisible(visible: boolean): void {
    this.pauseOverlay.classList.toggle('hidden', !visible);
    if (!visible) {
      this.settingsOverlay.classList.add('hidden');
    }
  }

  isSettingsOpen(): boolean {
    return !this.settingsOverlay.classList.contains('hidden');
  }

  closeSettings(): void {
    this.settingsOverlay.classList.add('hidden');
    if (this.settingsReturnTarget === 'pause') {
      this.pauseOverlay.classList.remove('hidden');
    } else {
      this.startOverlay.classList.remove('hidden');
    }
  }

  showToast(msg: string): void {
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastBox.textContent = msg;
    this.toastBox.classList.remove('hidden');
    this.toastTimer = window.setTimeout(() => {
      this.toastBox.classList.add('hidden');
      this.toastTimer = null;
    }, 4200);
  }

  private clearNarration(): void {
    if (this.narrationTimer !== null) {
      window.clearTimeout(this.narrationTimer);
      this.narrationTimer = null;
    }
    this.narrationBox.classList.add('hidden');
  }

  private renderPromptText(raw: string): void {
    const match = raw.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (match) {
      this.promptBox.innerHTML = `<span class="tla-keycap">${this.esc(match[1]!)}</span><span class="tla-prompt-label">${this.esc(match[2]!)}</span>`;
    } else {
      this.promptBox.textContent = raw;
    }
  }

  private renderStaticUi(): void {
    const t = this.i18n.t();
    this.phoneCard.innerHTML = `
      <div class="tla-phone-bar">
        <span class="tla-phone-dot"></span>
        <span>${this.esc(t.hud.phoneHeader)}</span>
      </div>
      <div class="tla-phone-msg">${t.hud.phoneBody}</div>
      <div class="tla-phone-hint">${this.esc(t.hud.phoneHint)}</div>
    `;

    this.viewfinder.innerHTML = `
      <div class="tla-vf-frame">
        <span class="tla-vf-corner tl"></span><span class="tla-vf-corner tr"></span>
        <span class="tla-vf-corner bl"></span><span class="tla-vf-corner br"></span>
        <div class="tla-vf-cross">+</div>
        <div class="tla-vf-meta">${this.esc(t.hud.viewfinderMeta)}</div>
      </div>
    `;

    this.driveOverlay.innerHTML = `
      <div class="tla-drive-text">${this.esc(t.hud.driveText)}</div>
    `;

    this.renderEquipStrip(this.lastInventory);
    this.renderStartMenu();
    this.renderPauseMenu();
    if (this.isSettingsOpen()) {
      this.renderSettingsModal();
    }
  }

  private renderStartMenu(): void {
    const t = this.i18n.t();
    const lang = this.settings.language;
    const c = t.menu.controls;
    const controlPairs = [c.move, c.slow, c.crouch, c.look, c.interact, c.light, c.viewfinder, c.shutter, c.gallery, c.pause];

    this.startOverlay.innerHTML = `
      <div class="tla-start-shell">
        <div class="tla-start-topbar">
          <span class="tla-start-eyebrow">${this.esc(t.menu.eyebrow)}</span>
          <div class="tla-lang-switch" role="group" aria-label="${this.esc(t.menu.languageLabel)}">
            <button type="button" class="tla-lang-pill ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            <span class="tla-lang-sep">/</span>
            <button type="button" class="tla-lang-pill ${lang === 'uz' ? 'active' : ''}" data-lang="uz">O‘Z</button>
          </div>
        </div>

        <div class="tla-start-hero">
          <h1>${this.esc(t.menu.title)}</h1>
          <div class="tla-rule-left"></div>
          <p class="tla-start-synopsis">${this.esc(t.menu.synopsis)}</p>

          <nav class="tla-start-nav">
            ${
              this.hasSavedShift
                ? `<button type="button" id="tla-continue-btn" class="tla-menu-btn tla-menu-btn-accent">${this.esc(t.menu.continueShift)}</button>`
                : ''
            }
            <button type="button" id="tla-begin-btn" class="tla-menu-btn ${this.hasSavedShift ? '' : 'tla-menu-btn-accent'}">
              ${this.esc(this.hasSavedShift ? t.menu.newShift : t.menu.beginShift)}
            </button>
            <button type="button" id="tla-start-settings-btn" class="tla-menu-btn">${this.esc(t.menu.settings)}</button>
          </nav>
        </div>

        <div class="tla-start-foot">
          <div class="tla-controls-strip">
            ${controlPairs
              .map(([k, v]) => `<span class="tla-ctrl-item"><b>${this.esc(k)}</b> ${this.esc(v)}</span>`)
              .join('')}
          </div>
          <div class="tla-start-edition">${this.esc(t.menu.controlsHint)}</div>
        </div>
      </div>
    `;

    this.startOverlay.querySelectorAll<HTMLButtonElement>('.tla-lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang') as Language | null;
        if (!nextLang || nextLang === this.settings.language) return;
        this.callbacks.onSettingsChange({ ...this.settings, language: nextLang });
      });
    });

    this.startOverlay.querySelector('#tla-begin-btn')?.addEventListener('click', () => {
      this.root.classList.remove('tla-in-menu');
      this.startOverlay.classList.add('hidden');
      this.callbacks.onBeginClick();
    });

    this.startOverlay.querySelector('#tla-continue-btn')?.addEventListener('click', () => {
      this.root.classList.remove('tla-in-menu');
      this.startOverlay.classList.add('hidden');
      this.callbacks.onContinueClick?.();
    });

    this.startOverlay.querySelector('#tla-start-settings-btn')?.addEventListener('click', () => {
      this.openSettingsFrom('start');
    });
  }

  private renderPauseMenu(): void {
    const t = this.i18n.t();
    this.pauseOverlay.innerHTML = `
      <div class="tla-pause-shell">
        <div class="tla-start-eyebrow">${this.esc(t.pause.eyebrow)}</div>
        <h2 class="tla-pause-title">${this.esc(t.pause.title)}</h2>
        <div class="tla-rule-left"></div>
        <nav class="tla-start-nav">
          <button type="button" id="tla-pause-resume" class="tla-menu-btn tla-menu-btn-accent">${this.esc(t.pause.resume)}</button>
          <button type="button" id="tla-pause-settings" class="tla-menu-btn">${this.esc(t.pause.settings)}</button>
          <button type="button" id="tla-pause-restart" class="tla-menu-btn">${this.esc(t.pause.restart)}</button>
          <button type="button" id="tla-pause-mainmenu" class="tla-menu-btn">${this.esc(t.pause.mainMenu)}</button>
        </nav>
      </div>
    `;

    this.pauseOverlay.querySelector('#tla-pause-resume')?.addEventListener('click', () => {
      this.setPauseVisible(false);
      this.callbacks.onResumeClick?.();
    });
    this.pauseOverlay.querySelector('#tla-pause-settings')?.addEventListener('click', () => {
      this.openSettingsFrom('pause');
    });
    this.pauseOverlay.querySelector('#tla-pause-restart')?.addEventListener('click', () => {
      this.callbacks.onRestartClick?.();
    });
    this.pauseOverlay.querySelector('#tla-pause-mainmenu')?.addEventListener('click', () => {
      this.setPauseVisible(false);
      this.callbacks.onMainMenuClick?.();
    });
  }

  private openSettingsFrom(source: 'start' | 'pause'): void {
    this.settingsReturnTarget = source;
    if (source === 'start') {
      this.startOverlay.classList.add('hidden');
    } else {
      this.pauseOverlay.classList.add('hidden');
    }
    this.renderSettingsModal();
    this.settingsOverlay.classList.remove('hidden');
  }

  private renderSettingsModal(): void {
    const t = this.i18n.t();
    const s = this.settings;
    const pct = (v: number) => `${Math.round(v * 100)}%`;

    this.settingsOverlay.innerHTML = `
      <div class="tla-settings-panel">
        <div class="tla-settings-hdr">
          <div>
            <div class="tla-start-eyebrow">${this.esc(t.settings.eyebrow)}</div>
            <h2>${this.esc(t.settings.title)}</h2>
          </div>
          <button type="button" id="tla-set-back-top" class="tla-horror-btn">${this.esc(t.settings.back)}</button>
        </div>

        <div class="tla-settings-rows">
          <div class="tla-set-row">
            <span class="tla-set-label">${this.esc(t.settings.language)}</span>
            <div class="tla-set-toggle">
              <button type="button" class="tla-seg-btn ${s.language === 'en' ? 'active' : ''}" data-set-lang="en">${this.esc(t.settings.langEn)}</button>
              <button type="button" class="tla-seg-btn ${s.language === 'uz' ? 'active' : ''}" data-set-lang="uz">${this.esc(t.settings.langUz)}</button>
            </div>
          </div>

          <div class="tla-set-row">
            <label class="tla-set-label" for="tla-vol-master">${this.esc(t.settings.masterVolume)}</label>
            <div class="tla-set-slider-wrap">
              <input id="tla-vol-master" class="tla-range" type="range" min="0" max="100" value="${Math.round(s.masterVolume * 100)}" />
              <span class="tla-set-val" id="tla-vol-master-val">${pct(s.masterVolume)}</span>
            </div>
          </div>

          <div class="tla-set-row">
            <label class="tla-set-label" for="tla-vol-narration">${this.esc(t.settings.narrationVolume)}</label>
            <div class="tla-set-slider-wrap">
              <input id="tla-vol-narration" class="tla-range" type="range" min="0" max="100" value="${Math.round(s.narrationVolume * 100)}" />
              <span class="tla-set-val" id="tla-vol-narration-val">${pct(s.narrationVolume)}</span>
            </div>
          </div>

          <div class="tla-set-row">
            <label class="tla-set-label" for="tla-vol-sfx">${this.esc(t.settings.sfxVolume)}</label>
            <div class="tla-set-slider-wrap">
              <input id="tla-vol-sfx" class="tla-range" type="range" min="0" max="100" value="${Math.round(s.sfxVolume * 100)}" />
              <span class="tla-set-val" id="tla-vol-sfx-val">${pct(s.sfxVolume)}</span>
            </div>
          </div>

          <div class="tla-set-row">
            <label class="tla-set-label" for="tla-sens-slider">${this.esc(t.settings.mouseSensitivity)}</label>
            <div class="tla-set-slider-wrap">
              <input id="tla-sens-slider" class="tla-range" type="range" min="40" max="200" step="5" value="${Math.round(s.mouseSensitivity * 100)}" />
              <span class="tla-set-val" id="tla-sens-val">${s.mouseSensitivity.toFixed(2)}x</span>
            </div>
          </div>

          <div class="tla-set-row">
            <span class="tla-set-label">${this.esc(t.settings.subtitles)}</span>
            <div class="tla-set-toggle">
              <button type="button" class="tla-seg-btn ${s.subtitlesEnabled ? 'active' : ''}" data-sub="on">${this.esc(t.settings.on)}</button>
              <button type="button" class="tla-seg-btn ${!s.subtitlesEnabled ? 'active' : ''}" data-sub="off">${this.esc(t.settings.off)}</button>
            </div>
          </div>
        </div>

        <div class="tla-settings-foot">
          <button type="button" id="tla-set-reset" class="tla-horror-btn">${this.esc(t.settings.resetDefaults)}</button>
          <button type="button" id="tla-set-back" class="tla-horror-btn tla-horror-btn-primary">${this.esc(t.settings.back)}</button>
        </div>
      </div>
    `;

    this.settingsOverlay.querySelectorAll<HTMLButtonElement>('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-set-lang') as Language | null;
        if (!nextLang || nextLang === this.settings.language) return;
        this.callbacks.onSettingsChange({ ...this.settings, language: nextLang });
      });
    });

    this.settingsOverlay.querySelectorAll<HTMLButtonElement>('[data-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSub = btn.getAttribute('data-sub') === 'on';
        if (nextSub === this.settings.subtitlesEnabled) return;
        this.callbacks.onSettingsChange({ ...this.settings, subtitlesEnabled: nextSub });
        this.renderSettingsModal();
      });
    });

    const bindSlider = (
      inputSel: string,
      valSel: string,
      apply: (raw: number) => GameSettings,
      format: (raw: number) => string,
    ) => {
      const inp = this.settingsOverlay.querySelector(inputSel) as HTMLInputElement | null;
      const lbl = this.settingsOverlay.querySelector(valSel);
      inp?.addEventListener('input', () => {
        const raw = Number(inp.value);
        if (lbl) lbl.textContent = format(raw);
        this.callbacks.onSettingsChange(apply(raw));
      });
    };

    bindSlider(
      '#tla-vol-master',
      '#tla-vol-master-val',
      (v) => ({ ...this.settings, masterVolume: v / 100 }),
      (v) => `${Math.round(v)}%`,
    );
    bindSlider(
      '#tla-vol-narration',
      '#tla-vol-narration-val',
      (v) => ({ ...this.settings, narrationVolume: v / 100 }),
      (v) => `${Math.round(v)}%`,
    );
    bindSlider(
      '#tla-vol-sfx',
      '#tla-vol-sfx-val',
      (v) => ({ ...this.settings, sfxVolume: v / 100 }),
      (v) => `${Math.round(v)}%`,
    );
    bindSlider(
      '#tla-sens-slider',
      '#tla-sens-val',
      (v) => ({ ...this.settings, mouseSensitivity: v / 100 }),
      (v) => `${(v / 100).toFixed(2)}x`,
    );

    this.settingsOverlay.querySelector('#tla-set-reset')?.addEventListener('click', () => {
      this.callbacks.onSettingsChange({ ...DEFAULT_SETTINGS, language: this.settings.language });
      this.renderSettingsModal();
    });
    this.settingsOverlay.querySelector('#tla-set-back')?.addEventListener('click', () => this.closeSettings());
    this.settingsOverlay.querySelector('#tla-set-back-top')?.addEventListener('click', () => this.closeSettings());
  }

  private renderEquipStrip(inv: {
    hasKeys: boolean;
    hasCamera: boolean;
    flashlightAvailable: boolean;
    flashlightOn: boolean;
    viewfinderOpen: boolean;
    shotsCompleted: number;
    totalShots: number;
  }): void {
    const t = this.i18n.t();
    const s = this.lastStealth;
    const stealthLabel =
      s.posture === 'hidden'
        ? t.hud.stealthHidden
        : s.posture === 'quiet'
          ? t.hud.stealthQuiet
          : t.hud.stealthExposed;
    const stealthCls =
      s.posture === 'hidden' ? 'hidden-posture' : s.crouching ? 'active' : 'owned';
    const stealthSlotHtml =
      s.crouching || s.hunted
        ? `<div class="tla-slot ${stealthCls}" data-stealth-slot>[Ctrl/X] ${this.esc(stealthLabel)}</div>`
        : '';

    this.equipStrip.innerHTML = `
      <div class="tla-slot ${inv.hasKeys ? 'owned' : ''}">[1] ${this.esc(t.hud.equipKeys)} ${inv.hasKeys ? '0419' : '—'}</div>
      <div class="tla-slot ${inv.hasCamera ? 'owned' : ''} ${inv.viewfinderOpen ? 'active' : ''}">[2/C] ${this.esc(t.hud.equipDslr)}</div>
      <div class="tla-slot ${inv.flashlightAvailable ? 'owned' : ''} ${inv.flashlightOn ? 'active' : ''}">[3/F] ${this.esc(t.hud.equipLight)}</div>
      <div class="tla-slot owned">[Tab] ${this.esc(t.hud.equipShots)} ${inv.shotsCompleted}/${inv.totalShots}</div>
      ${stealthSlotHtml}
    `;
  }

  private renderRegisterModal(
    entries: string[],
    line21Text: string,
    revealed: boolean,
    onClose: () => void,
  ): void {
    const t = this.i18n.t();
    this.modalOverlay.innerHTML = `
      <div class="tla-ledger">
        <div class="tla-ledger-hdr">${this.esc(t.register.header204)}</div>
        <div class="tla-ledger-grid">
          ${entries.map((line) => `<div class="tla-ledger-row">${this.esc(line)}</div>`).join('')}
        </div>
        <div class="tla-ledger-line21 ${revealed ? 'revealed' : ''}">${this.esc(line21Text)}</div>
        <div class="tla-ledger-margin">${this.esc(t.register.marginNote)}</div>
        <button class="tla-horror-btn tla-close-btn">${this.esc(t.register.closeBtn)}</button>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    this.modalOverlay.querySelector('.tla-close-btn')?.addEventListener('click', onClose);
  }

  private renderMasterRegisterModal(
    entries: string[],
    line21Text: string,
    hiddenCluesCount: number,
    crossedOutName: boolean,
    alteredMasterRegister: boolean,
    onAction: (action: 'cross_out' | 'sign_dismissed' | 'mark_present') => void,
    onClose: () => void,
    canRestoreContinuity = false,
    isPeriod5Campaign = false,
  ): void {
    const t = this.i18n.t();
    const canSignDismissed = canRestoreContinuity || hiddenCluesCount >= 4;
    const crossOutLabel = isPeriod5Campaign
      ? t.investigation.masterRegisterP5.actDestroy
      : t.register.actCrossOut;
    const restoreLabel = isPeriod5Campaign
      ? canSignDismissed
        ? t.investigation.masterRegisterP5.actRestoreReady
        : t.investigation.masterRegisterP5.actRestoreLocked
      : canSignDismissed
        ? t.register.actSignDismissedReady
        : t.register.actSignDismissedLocked(hiddenCluesCount);
    const completeLabel = isPeriod5Campaign
      ? t.investigation.masterRegisterP5.actComplete
      : t.register.actMarkPresent;
    this.modalOverlay.innerHTML = `
      <div class="tla-ledger">
        <div class="tla-ledger-hdr">${this.esc(t.register.headerMaster)}</div>
        <div class="tla-ledger-grid">
          ${entries.map((line) => `<div class="tla-ledger-row">${this.esc(line)}</div>`).join('')}
        </div>
        <div class="tla-ledger-line21 revealed ${crossedOutName ? 'crossed' : ''}">
          ${
            crossedOutName
              ? t.register.line21StruckOutHtml
              : alteredMasterRegister
                ? t.register.line21DismissedHtml
                : this.esc(line21Text)
          }
        </div>
        <div class="tla-ledger-actions">
          <button class="tla-act-btn" data-act="cross_out">${this.esc(crossOutLabel)}</button>
          <button class="tla-act-btn tla-act-secret" data-act="sign_dismissed" ${canSignDismissed ? '' : 'disabled'}>
            ${this.esc(restoreLabel)}
          </button>
          <button class="tla-act-btn tla-act-trap" data-act="mark_present">${this.esc(completeLabel)}</button>
        </div>
        <button class="tla-horror-btn tla-close-btn">${this.esc(t.register.closeBtn)}</button>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    this.modalOverlay.querySelector('.tla-close-btn')?.addEventListener('click', onClose);
    this.modalOverlay.querySelectorAll<HTMLButtonElement>('.tla-act-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-act') as 'cross_out' | 'sign_dismissed' | 'mark_present' | null;
        if (act) onAction(act);
      });
    });
  }

  private renderBreakerModal(
    alreadySolved: boolean,
    onAttempt: (sequence: readonly string[]) => { solved: boolean },
    onClose: () => void,
  ): void {
    const t = this.i18n.t();
    let sequence: string[] = [];
    this.modalOverlay.innerHTML = `
      <div class="tla-breaker">
        <div class="tla-breaker-hdr">
          <span>${this.esc(t.breaker.header)}</span>
          <span class="tla-breaker-status ${alreadySolved ? 'ok' : ''}">${this.esc(alreadySolved ? t.breaker.disengaged : t.breaker.locked)}</span>
        </div>
        <p class="tla-breaker-sub">${this.esc(t.breaker.instructions)}</p>
        <div class="tla-breaker-switches">
          <button class="tla-sw-btn" data-sw="205" ${alreadySolved ? 'disabled' : ''}>${this.esc(t.breaker.breakerBtn('205'))}</button>
          <button class="tla-sw-btn" data-sw="206" ${alreadySolved ? 'disabled' : ''}>${this.esc(t.breaker.breakerBtn('206'))}</button>
          <button class="tla-sw-btn" data-sw="204" ${alreadySolved ? 'disabled' : ''}>${this.esc(t.breaker.breakerBtn('204'))}</button>
        </div>
        <div class="tla-breaker-seq" id="tla-breaker-seq">
          ${this.esc(alreadySolved ? t.breaker.disengagedBanner : t.breaker.sequenceEmpty)}
        </div>
        <div class="tla-breaker-foot">
          <button class="tla-horror-btn" id="tla-breaker-reset">${this.esc(t.breaker.resetBtn)}</button>
          <button class="tla-horror-btn tla-horror-btn-primary" id="tla-breaker-close">${this.esc(t.breaker.closeBtn)}</button>
        </div>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    this.modalOverlay.querySelector('#tla-breaker-close')?.addEventListener('click', onClose);

    const seqEl = this.modalOverlay.querySelector('#tla-breaker-seq')!;
    const statusEl = this.modalOverlay.querySelector('.tla-breaker-status')!;
    const buttons = this.modalOverlay.querySelectorAll<HTMLButtonElement>('.tla-sw-btn');

    const resetSwitches = (msg = t.breaker.sequenceEmpty) => {
      sequence = [];
      buttons.forEach((b) => {
        b.disabled = alreadySolved;
        b.classList.remove('engaged');
      });
      seqEl.textContent = msg;
    };

    this.modalOverlay.querySelector('#tla-breaker-reset')?.addEventListener('click', () => {
      if (!alreadySolved) resetSwitches();
    });

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const sw = btn.getAttribute('data-sw');
        if (!sw || btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('engaged');
        sequence = [...sequence, sw];
        seqEl.textContent = `${t.breaker.sequencePrefix} ${sequence.join(' -> ')}`;

        if (sequence.length === 3) {
          const res = onAttempt(sequence);
          if (res.solved) {
            statusEl.textContent = t.breaker.disengaged;
            statusEl.classList.add('ok');
            seqEl.textContent = t.breaker.disengagedFull;
            window.setTimeout(() => onClose(), 850);
          } else {
            window.setTimeout(() => {
              resetSwitches(t.breaker.tripped);
            }, 420);
          }
        }
      });
    });
  }

  private renderGalleryModal(
    shotList: Array<{ id: ShotTargetId; label: string; done: boolean }>,
    getPhotos: () => readonly CapturedPhoto[],
    onOpenPhoto: (id: string) => string | null,
    onClose: () => void,
    hiddenCluesCount: number,
  ): void {
    const t = this.i18n.t();
    const photos = getPhotos();
    this.modalOverlay.innerHTML = `
      <div class="tla-gallery">
        <div class="tla-gallery-hdr">
          <span>${this.esc(t.gallery.header)} <em class="tla-clue-badge">${this.esc(t.gallery.hiddenCluesBadge(hiddenCluesCount))}</em></span>
          <button class="tla-horror-btn tla-close-btn">${this.esc(t.gallery.resumeBtn)}</button>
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
              ? `<div class="tla-empty">${this.esc(t.gallery.emptyMsg)}</div>`
              : photos
                  .map(
                    (p) => `
                <div class="tla-photo-card" data-photo-id="${this.esc(p.id)}">
                  <img src="${p.hasDisappearingAnomaly && p.openCount >= 2 ? p.secondaryDataUrl : p.primaryDataUrl}" alt="${this.esc(p.label)}" />
                  <div class="tla-photo-cap">${this.esc(p.label)}${p.clueCaption ? this.esc(t.gallery.clueTag) : ''}</div>
                </div>`,
                  )
                  .join('')
          }
        </div>
        <div id="tla-photo-preview" class="tla-photo-preview hidden"></div>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    this.modalOverlay.querySelector('.tla-close-btn')?.addEventListener('click', onClose);

    this.modalOverlay.querySelectorAll('.tla-photo-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-photo-id');
        if (!id) return;
        const url = onOpenPhoto(id);
        const updated = getPhotos().find((x) => x.id === id);
        const preview = this.modalOverlay.querySelector('#tla-photo-preview');
        const img = card.querySelector('img');
        if (url && img) img.src = url;
        if (url && preview) {
          const disappeared =
            updated && updated.hasDisappearingAnomaly && updated.openCount >= 2;
          const note = disappeared
            ? t.gallery.chairDisappearedNote
            : updated?.clueCaption ?? '';
          preview.innerHTML = `<img src="${url}" alt="${this.esc(t.gallery.inspectedAlt)}" />${
            note ? `<div class="tla-photo-note">${this.esc(note)}</div>` : ''
          }`;
          preview.classList.remove('hidden');
        }
      });
    });
  }

  private esc(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  private injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      :root {
        --font-display: 'Cinzel', 'Cormorant Garamond', Georgia, serif;
        --font-narrative: 'Cormorant Garamond', Georgia, serif;
        --font-typewriter: 'Special Elite', 'Courier New', monospace;
        --font-ui: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
        --ink-bone: #e8e1d3;
        --ink-muted: #989286;
        --ink-crimson: #9e3a3a;
        --ink-crimson-bright: #c94c4c;
        --ink-brass: #b89e69;
        --hairline: rgba(226, 217, 198, 0.16);
        --surface-void: rgba(8, 10, 12, 0.92);
      }

      * { box-sizing: border-box; user-select: none; }
      html, body {
        margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
        background: #060709; color: var(--ink-bone);
        font-family: var(--font-ui);
        -webkit-font-smoothing: antialiased;
      }
      #game-canvas { display: block; width: 100vw; height: 100vh; }
      #hud-root { position: fixed; inset: 0; pointer-events: none; }
      #hud-root.tla-in-menu .tla-equip,
      #hud-root.tla-in-menu .tla-phone,
      #hud-root.tla-in-menu .tla-reticle,
      #hud-root.tla-in-menu .tla-prompt { display: none; }
      .hidden { display: none !important; }

      .tla-vignette { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(circle, transparent 58%, rgba(0,0,0,0.44) 100%); transition: background 450ms ease; }
      .tla-vignette.dread { animation: dreadPulse 2.4s ease-in-out infinite; }
      @keyframes dreadPulse { 0%, 100% { opacity: 0.92; } 50% { opacity: 1.0; } }
      .tla-grain { position: fixed; inset: -16px; pointer-events: none; opacity: 0.028; background-image: radial-gradient(rgba(255,255,255,0.22) 0.6px, transparent 0.6px); background-size: 4px 4px; animation: grainShift 0.22s steps(2) infinite; }
      @keyframes grainShift { 0% { transform: translate(0, 0); } 50% { transform: translate(2px, -1px); } 100% { transform: translate(-1px, 2px); } }
      .tla-jolt { position: fixed; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(circle, transparent 42%, rgba(95,12,12,0.52) 100%); transition: opacity 220ms ease-out; }
      .tla-jolt.fire { opacity: 1; transition: none; }
      .tla-hallucination-pulse {
        position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 6;
        background:
          radial-gradient(circle, transparent 48%, rgba(6,8,10,0.88) 100%),
          repeating-linear-gradient(0deg, rgba(168,188,186,0.06) 0px, rgba(168,188,186,0.06) 1px, transparent 1px, transparent 4px);
        box-shadow: inset 6px 0 28px rgba(150,24,24,0.22), inset -6px 0 28px rgba(60,115,125,0.22);
        transition: opacity 220ms ease-out;
      }
      .tla-hallucination-pulse.silent {
        background: radial-gradient(circle, transparent 54%, rgba(5,7,9,0.72) 100%);
        box-shadow: inset 3px 0 18px rgba(110,130,132,0.16), inset -3px 0 18px rgba(80,30,30,0.14);
      }
      .tla-hallucination-pulse.fire { opacity: 1; transition: none; animation: hallucinationJitter 240ms steps(3) 1; }
      @keyframes hallucinationJitter {
        0% { transform: translate(0, 0) scale(1); }
        35% { transform: translate(-2px, 1px) scale(1.008); }
        70% { transform: translate(2px, -1px) scale(1.004); }
        100% { transform: translate(0, 0) scale(1); }
      }
      .tla-reticle { position: fixed; top: 50%; left: 50%; width: 3px; height: 3px; margin: -1.5px 0 0 -1.5px; border-radius: 50%; background: rgba(232,225,211,0.58); box-shadow: 0 0 6px rgba(0,0,0,0.85); }

      /* Boxless Archival Prompt */
      .tla-prompt {
        position: fixed; bottom: 18%; left: 50%; transform: translateX(-50%);
        display: inline-flex; align-items: center; gap: 10px;
        padding: 4px 12px;
        font-family: var(--font-ui); font-size: 12px; letter-spacing: 0.08em;
        color: var(--ink-bone);
        text-shadow: 0 1px 10px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.9);
      }
      .tla-keycap {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 22px; height: 22px; padding: 0 6px;
        border: 1px solid var(--ink-crimson-bright);
        background: rgba(14, 10, 11, 0.78);
        color: #f0d7d7; font-size: 11px; font-weight: 600;
      }

      /* Crisp Archival Toast */
      .tla-toast {
        position: fixed; top: 24px; left: 50%; transform: translateX(-50%);
        background: rgba(9, 11, 13, 0.90);
        border: 1px solid var(--hairline);
        border-left: 2px solid var(--ink-crimson-bright);
        padding: 10px 18px;
        font-family: var(--font-ui); font-size: 12px; letter-spacing: 0.03em; line-height: 1.45;
        color: var(--ink-bone); max-width: min(560px, 88vw);
        box-shadow: 0 10px 30px rgba(0,0,0,0.65);
      }

      /* Sharp Handset SMS */
      .tla-phone {
        position: fixed; bottom: 20px; right: 20px; width: 312px;
        background: rgba(10, 12, 15, 0.92);
        border: 1px solid var(--hairline);
        border-top: 2px solid rgba(159, 196, 209, 0.45);
        padding: 12px 14px;
        font-family: var(--font-ui); font-size: 11px; line-height: 1.5;
        box-shadow: 0 12px 32px rgba(0,0,0,0.6);
      }
      .tla-phone-bar {
        display: flex; align-items: center; gap: 7px;
        color: #8eb3bf; font-weight: 600; font-size: 10px; letter-spacing: 0.06em;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        padding-bottom: 7px; margin-bottom: 8px;
      }
      .tla-phone-dot { width: 6px; height: 6px; background: var(--ink-crimson-bright); display: inline-block; }
      .tla-phone-msg { color: #d6d1c5; }
      .tla-phone-msg strong { color: #f0dfbd; }
      .tla-phone-hint { margin-top: 9px; color: #7e858c; font-size: 10px; letter-spacing: 0.04em; }

      /* Minimal Hairline Equipment Strip */
      .tla-equip { position: fixed; bottom: 20px; left: 20px; display: flex; gap: 6px; font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.04em; }
      .tla-slot {
        padding: 6px 10px;
        background: rgba(8, 10, 12, 0.80);
        border: 1px solid rgba(255,255,255,0.10);
        color: #5f666c;
      }
      .tla-slot.owned { color: #cfc9bc; border-color: rgba(226, 217, 198, 0.24); }
      .tla-slot.active {
        color: #f4ece0; background: rgba(124, 34, 34, 0.82);
        border-color: var(--ink-crimson-bright); font-weight: 600;
      }
      .tla-slot.hidden-posture {
        color: #d5f2dd; background: rgba(24, 68, 42, 0.85);
        border-color: #49a86b; font-weight: 600;
      }

      /* DSLR Viewfinder */
      .tla-viewfinder { position: fixed; inset: 0; background: radial-gradient(circle, transparent 58%, rgba(0,0,0,0.58) 100%); border: 28px solid rgba(0,0,0,0.66); }
      .tla-vf-frame { position: relative; width: 100%; height: 100%; }
      .tla-vf-corner { position: absolute; width: 24px; height: 24px; border-color: rgba(232,225,211,0.72); border-style: solid; }
      .tl { top: 18px; left: 18px; border-width: 1.5px 0 0 1.5px; }
      .tr { top: 18px; right: 18px; border-width: 1.5px 1.5px 0 0; }
      .bl { bottom: 18px; left: 18px; border-width: 0 0 1.5px 1.5px; }
      .br { bottom: 18px; right: 18px; border-width: 0 1.5px 1.5px 0; }
      .tla-vf-cross { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 20px; opacity: 0.42; font-family: var(--font-ui); }
      .tla-vf-meta { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); font-family: var(--font-ui); font-size: 11px; color: #b7d9b0; letter-spacing: 0.1em; text-align: center; }

      .tla-flash { position: fixed; inset: 0; background: #fff; opacity: 0; transition: opacity 150ms ease-out; }
      .tla-flash.fire { opacity: 0.85; transition: none; }

      /* Night Drive Transition */
      .tla-drive { position: fixed; inset: 0; z-index: 20; background: #040507; display: flex; align-items: center; justify-content: center; }
      .tla-drive-text { color: #b7b1a5; font-family: var(--font-narrative); font-style: italic; font-size: 20px; letter-spacing: 0.05em; }

      /* PA & Roll Call */
      .tla-pa {
        position: fixed; top: 72px; left: 50%; transform: translateX(-50%);
        background: rgba(9, 11, 13, 0.92);
        border: 1px solid rgba(154, 168, 160, 0.32);
        border-left: 2px solid #8ea6a2;
        padding: 10px 18px;
        font-family: var(--font-ui); font-size: 12px; color: #dbe2dc; letter-spacing: 0.05em;
        max-width: min(640px, 90vw); text-align: center;
      }
      .tla-rollcall {
        position: fixed; top: 74px; left: 50%; transform: translateX(-50%);
        width: min(540px, 90vw);
        background: rgba(14, 7, 8, 0.94);
        border: 1px solid var(--ink-crimson);
        padding: 14px 18px; text-align: center;
        box-shadow: 0 12px 34px rgba(0,0,0,0.75);
      }
      .tla-rc-title { font-family: var(--font-narrative); font-size: 18px; font-weight: 600; color: #f2dede; letter-spacing: 0.04em; }
      .tla-rc-hint { margin-top: 6px; font-size: 11px; color: var(--ink-brass); font-family: var(--font-ui); letter-spacing: 0.05em; }
      .tla-rc-track { margin-top: 10px; height: 3px; background: rgba(255,255,255,0.12); overflow: hidden; }
      .tla-rc-fill { width: 100%; height: 100%; background: var(--ink-crimson-bright); transform-origin: left center; animation: tlaBar 6500ms linear forwards; }
      @keyframes tlaBar { from { transform: scaleX(1); } to { transform: scaleX(0); } }

      /* Shared Sharp Horror Buttons */
      .tla-horror-btn {
        background: rgba(16, 19, 22, 0.92); color: var(--ink-bone);
        border: 1px solid var(--hairline);
        padding: 9px 16px; cursor: pointer;
        font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
        transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
      }
      .tla-horror-btn:hover { border-color: var(--ink-crimson-bright); background: rgba(48, 18, 20, 0.55); }
      .tla-horror-btn-primary { border-color: var(--ink-crimson); background: rgba(110, 28, 30, 0.72); color: #f5ece4; }
      .tla-horror-btn-primary:hover { background: rgba(148, 36, 38, 0.88); border-color: #df6969; }
      .tla-close-btn { margin-top: 14px; }

      /* Left-Anchored AAA Title Screen */
      .tla-start {
        position: fixed; inset: 0; z-index: 20; pointer-events: auto;
        background: linear-gradient(95deg, rgba(5,6,8,0.94) 0%, rgba(6,8,10,0.82) 44%, rgba(6,8,10,0.22) 100%);
        display: flex; align-items: stretch;
      }
      .tla-start-shell {
        width: min(620px, 92vw); height: 100%;
        padding: 36px 46px 28px 48px;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .tla-start-topbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
      .tla-start-eyebrow {
        font-family: var(--font-ui); font-size: 10px; letter-spacing: 0.22em;
        color: var(--ink-brass); text-transform: uppercase;
      }
      .tla-lang-switch { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-ui); }
      .tla-lang-pill {
        background: transparent; border: none; border-bottom: 1.5px solid transparent;
        color: var(--ink-muted); padding: 4px 5px; cursor: pointer;
        font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.14em; font-weight: 600;
        transition: color 140ms ease, border-color 140ms ease;
      }
      .tla-lang-pill:hover { color: var(--ink-bone); }
      .tla-lang-pill.active { color: var(--ink-bone); border-bottom-color: var(--ink-crimson-bright); }
      .tla-lang-sep { color: rgba(232,225,211,0.25); font-size: 11px; }

      .tla-start-hero { margin: auto 0; max-width: 500px; }
      .tla-start-hero h1 {
        margin: 0;
        font-family: var(--font-display); font-weight: 600;
        font-size: clamp(28px, 3.6vw, 44px);
        line-height: 1.12; letter-spacing: 0.12em;
        color: #ede6d8;
        text-shadow: 0 2px 24px rgba(0,0,0,0.85);
      }
      .tla-rule-left { width: 84px; height: 1px; background: linear-gradient(90deg, var(--ink-crimson-bright), transparent); margin: 16px 0 18px 0; }
      .tla-rule-center { width: 110px; height: 1px; background: linear-gradient(90deg, transparent, var(--ink-crimson-bright), transparent); margin: 16px auto; }
      .tla-start-synopsis {
        margin: 0 0 28px 0;
        font-family: var(--font-narrative); font-size: 18px; line-height: 1.55;
        color: #c2bbb0;
      }

      .tla-start-nav { display: flex; flex-direction: column; gap: 8px; max-width: 340px; }
      .tla-menu-btn {
        position: relative; text-align: left;
        background: rgba(14, 16, 19, 0.72);
        border: 1px solid var(--hairline);
        border-left: 2px solid rgba(232,225,211,0.28);
        color: var(--ink-bone); padding: 12px 18px; cursor: pointer;
        font-family: var(--font-display); font-size: 14px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase;
        transition: transform 150ms ease, background 150ms ease, border-color 150ms ease;
      }
      .tla-menu-btn:hover {
        transform: translateX(4px);
        background: rgba(92, 24, 26, 0.56);
        border-color: rgba(201, 76, 76, 0.65);
        border-left-color: var(--ink-crimson-bright);
      }
      .tla-menu-btn-accent {
        border-left-color: var(--ink-crimson-bright);
        background: rgba(74, 20, 22, 0.56);
      }

      .tla-start-foot { border-top: 1px solid rgba(226, 217, 198, 0.10); padding-top: 14px; }
      .tla-controls-strip { display: flex; flex-wrap: wrap; gap: 8px 16px; font-size: 10px; color: var(--ink-muted); letter-spacing: 0.06em; }
      .tla-ctrl-item b { color: var(--ink-bone); font-weight: 600; margin-right: 4px; }
      .tla-start-edition { margin-top: 10px; font-size: 9px; letter-spacing: 0.2em; color: #67635b; }

      /* [Esc] Pause Menu */
      .tla-pause {
        position: fixed; inset: 0; z-index: 22; pointer-events: auto;
        background: linear-gradient(95deg, rgba(4,5,7,0.92) 0%, rgba(5,6,8,0.78) 52%, rgba(5,6,8,0.52) 100%);
        display: flex; align-items: center;
      }
      .tla-pause-shell { padding: 48px; width: min(500px, 90vw); }
      .tla-pause-title {
        margin: 8px 0 0 0; font-family: var(--font-display); font-size: 32px; letter-spacing: 0.18em; color: var(--ink-bone);
      }

      /* Settings Dossier Modal */
      .tla-settings-backdrop {
        position: fixed; inset: 0; z-index: 24; pointer-events: auto;
        background: rgba(4, 5, 7, 0.86);
        display: flex; align-items: center; justify-content: center;
      }
      .tla-settings-panel {
        width: min(620px, 92vw); max-height: 90vh; overflow: auto;
        background: var(--surface-void);
        border: 1px solid var(--hairline);
        border-top: 2px solid var(--ink-crimson);
        padding: 28px 32px;
        box-shadow: 0 24px 60px rgba(0,0,0,0.85);
      }
      .tla-settings-hdr {
        display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;
        border-bottom: 1px solid var(--hairline); padding-bottom: 14px; margin-bottom: 18px;
      }
      .tla-settings-hdr h2 {
        margin: 6px 0 0 0; font-family: var(--font-display); font-size: 24px; letter-spacing: 0.16em;
      }
      .tla-settings-rows { display: flex; flex-direction: column; gap: 16px; }
      .tla-set-row {
        display: flex; justify-content: space-between; align-items: center; gap: 18px;
        padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.06);
      }
      .tla-set-label { font-family: var(--font-ui); font-size: 12px; letter-spacing: 0.08em; color: var(--ink-bone); text-transform: uppercase; }
      .tla-set-slider-wrap { display: flex; align-items: center; gap: 12px; min-width: 240px; }
      .tla-set-val { min-width: 48px; text-align: right; font-size: 12px; color: var(--ink-brass); font-family: var(--font-ui); }
      .tla-range {
        flex: 1; appearance: none; height: 3px; background: rgba(255,255,255,0.16); outline: none; cursor: pointer;
      }
      .tla-range::-webkit-slider-thumb {
        appearance: none; width: 12px; height: 18px; background: var(--ink-crimson-bright); border: 1px solid var(--ink-bone); cursor: pointer;
      }
      .tla-set-toggle { display: flex; gap: 6px; }
      .tla-seg-btn {
        background: rgba(16, 18, 21, 0.85); border: 1px solid var(--hairline); color: var(--ink-muted);
        padding: 7px 14px; cursor: pointer; font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.08em;
      }
      .tla-seg-btn.active { background: rgba(124, 34, 34, 0.72); border-color: var(--ink-crimson-bright); color: var(--ink-bone); font-weight: 600; }
      .tla-settings-foot { display: flex; justify-content: space-between; gap: 12px; margin-top: 22px; }

      /* Gallery / Registers / Breaker Modals */
      .tla-modal { position: fixed; inset: 0; z-index: 15; background: rgba(4,5,7,0.86); display: flex; align-items: center; justify-content: center; pointer-events: auto; }
      .tla-gallery, .tla-ledger {
        width: min(840px, 92vw); max-height: 88vh; overflow: auto;
        background: var(--surface-void); border: 1px solid var(--hairline);
        border-top: 2px solid var(--ink-crimson); padding: 24px;
      }
      .tla-ledger {
        background: #ddd4bc; color: #1d1a16; font-family: var(--font-typewriter);
        border: 1px solid #594f40; border-top: 4px solid #6b2222;
      }
      .tla-ledger-hdr { font-weight: bold; font-size: 13px; letter-spacing: 0.06em; border-bottom: 2px solid #443e33; padding-bottom: 10px; margin-bottom: 14px; }
      .tla-ledger-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; font-size: 13px; }
      .tla-ledger-line21 { margin-top: 14px; padding: 10px 12px; border-top: 1px dashed #6a6254; font-size: 14px; }
      .tla-ledger-line21.revealed { font-weight: bold; color: #161412; background: rgba(124,25,25,0.11); border-left: 3px solid #7d2020; }
      .tla-ledger-margin { margin-top: 10px; font-style: italic; font-size: 12px; color: #544d41; }
      .tla-ledger .tla-horror-btn { background: #26221c; color: #ece4d0; border-color: #4f4638; }

      .tla-gallery-hdr { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; font-size: 12px; letter-spacing: 0.08em; }
      .tla-clue-badge { font-style: normal; margin-left: 10px; padding: 3px 8px; background: rgba(110,28,30,0.28); border: 1px solid var(--ink-crimson); color: #e8c7c7; font-size: 11px; }
      .tla-shotlist { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; font-size: 12px; }
      .tla-shot-item.done { color: #8fc79a; text-decoration: line-through; }
      .tla-photo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .tla-photo-card { background: #090b0d; border: 1px solid #2b2e33; padding: 6px; cursor: pointer; }
      .tla-photo-card:hover { border-color: var(--ink-crimson-bright); }
      .tla-photo-card img { width: 100%; height: 110px; object-fit: cover; display: block; }
      .tla-photo-cap { font-size: 11px; margin-top: 6px; color: #c7c5be; }
      .tla-photo-preview { margin-top: 14px; border-top: 1px solid #2b2e33; padding-top: 12px; text-align: center; }
      .tla-photo-preview img { max-width: 100%; max-height: 300px; border: 1px solid #40444a; }
      .tla-photo-note { margin-top: 8px; font-size: 16px; color: #d9b589; font-family: var(--font-narrative); font-style: italic; }

      .tla-ledger-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
      .tla-act-btn { flex: 1 1 210px; padding: 10px 12px; border: 1px solid #443e33; background: #26221c; color: #ece5d2; font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.04em; cursor: pointer; }
      .tla-act-btn:hover:not(:disabled) { border-color: #9e3a3a; }
      .tla-act-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .tla-act-secret { background: #182b21; border-color: #3e6b52; }
      .tla-act-trap { background: #3d181a; border-color: #8b3338; }

      .tla-breaker { width: min(580px, 92vw); background: #0d1012; border: 1px solid var(--hairline); border-top: 2px solid var(--ink-brass); padding: 24px; color: #e2e5e0; font-family: var(--font-ui); }
      .tla-breaker-hdr { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; margin-bottom: 10px; }
      .tla-breaker-status { padding: 3px 9px; background: #4a1e1e; border: 1px solid #8a3838; color: #f0b2b2; font-size: 10px; letter-spacing: 0.1em; }
      .tla-breaker-status.ok { background: #193823; border-color: #3c7d52; color: #9ee4b3; }
      .tla-breaker-sub { font-size: 12px; color: #9ea8aa; margin: 0 0 16px 0; line-height: 1.5; }
      .tla-breaker-switches { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
      .tla-sw-btn { padding: 16px 10px; background: #181c20; border: 1px solid #474f54; color: #e4e6e1; font-family: var(--font-ui); font-size: 12px; font-weight: 600; letter-spacing: 0.08em; cursor: pointer; }
      .tla-sw-btn.engaged { background: #7d673a; border-color: #d9c084; color: #12120f; }
      .tla-breaker-seq { padding: 10px; background: #07090b; border: 1px solid #262b2f; font-size: 12px; color: var(--ink-brass); margin-bottom: 12px; }
      .tla-breaker-foot { display: flex; justify-content: space-between; gap: 10px; }

      /* Ending Screen */
      .tla-end { position: fixed; inset: 0; z-index: 25; background: #030405; display: flex; align-items: center; justify-content: center; text-align: center; pointer-events: auto; animation: fadeIn 1.4s ease-out; padding: 24px; }
      .tla-end-inner { max-width: 640px; }
      .tla-end-sub { font-family: var(--font-ui); font-size: 11px; letter-spacing: 0.24em; color: var(--ink-brass); margin-bottom: 10px; text-transform: uppercase; }
      .tla-end-title { font-family: var(--font-display); font-size: clamp(28px, 4vw, 42px); letter-spacing: 0.16em; font-weight: 600; color: var(--ink-bone); }
      .tla-end-note { margin-top: 22px; font-family: var(--font-typewriter); color: #9c9282; font-size: 15px; }
      .tla-end-epilogue { max-width: 580px; margin: 18px auto; color: #c7c1b6; font-family: var(--font-narrative); font-size: 19px; line-height: 1.62; }
      .tla-end-badge { display: inline-block; margin: 6px auto 18px auto; padding: 9px 16px; background: #0d1012; border: 1px dashed #696354; color: #d6cbb0; font-family: var(--font-typewriter); font-size: 11px; letter-spacing: 0.08em; }
      .tla-end-stats { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; font-family: var(--font-ui); font-size: 11px; color: #9fa5ac; margin-bottom: 20px; }
      .tla-end-stats b { color: var(--ink-brass); }

      /* Boxless Film-Grade Horror Subtitles (Alan Wake 2 / Silent Hill 2 style) */
      .tla-narration {
        position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%);
        width: max-content; max-width: min(640px, calc(100vw - 680px));
        padding: 12px 26px;
        text-align: center;
        font-family: var(--font-narrative);
        font-size: 20px; line-height: 1.42; letter-spacing: 0.015em;
        background: radial-gradient(ellipse at center, rgba(4,5,7,0.72) 0%, rgba(4,5,7,0.34) 56%, rgba(4,5,7,0) 84%);
        pointer-events: none; z-index: 8;
        transition: opacity 260ms ease, color 300ms ease;
      }
      @media (max-width: 1180px) {
        .tla-narration {
          left: 20px; transform: none; max-width: calc(100vw - 356px);
          text-align: left; font-size: 18px; padding: 10px 18px 10px 6px;
          background: linear-gradient(90deg, rgba(4,5,7,0.78) 0%, rgba(4,5,7,0.38) 70%, rgba(4,5,7,0) 100%);
        }
      }
      .tla-narration.stage-1 {
        color: #ebe4d4; font-style: italic;
        text-shadow: 0 2px 10px rgba(0,0,0,0.96), 0 0 22px rgba(0,0,0,0.88);
      }
      .tla-narration.stage-2 {
        color: #c5d4d0; font-style: normal;
        text-shadow: 0 2px 10px rgba(0,0,0,0.98), 0 0 24px rgba(0,0,0,0.92);
      }
      .tla-narration.stage-3 {
        color: #f0d2d2; font-style: italic;
        text-shadow: -2px 0 8px rgba(160,30,30,0.52), 2px 0 8px rgba(45,68,85,0.45), 0 2px 12px rgba(0,0,0,0.98);
      }
      .tla-narration.stage-4 {
        color: #f8dddd; font-weight: 600;
        text-shadow: -3px 0 10px rgba(185,25,25,0.68), 0 2px 14px rgba(0,0,0,1);
        animation: narTremor 0.14s steps(2) infinite;
      }
      @keyframes narTremor { 0% { margin-left: 0; } 50% { margin-left: 1px; } 100% { margin-left: -1px; } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    `;
    document.head.appendChild(style);
  }
}

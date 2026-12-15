/** Minimal diegetic Desktop HUD: start card, phone SMS, DSLR viewfinder + gallery, Register modal, and Chapter I cut. */
import type { EventBus } from '../core/EventBus.ts';
import type { ShotTargetId } from '../core/GameState.ts';
import type { CapturedPhoto } from '../camera-tool/PhotoAnomalySystem.ts';

export class HudController {
  private readonly root: HTMLElement;
  private readonly startOverlay: HTMLDivElement;
  private readonly vignette: HTMLDivElement;
  private readonly grainOverlay: HTMLDivElement;
  private readonly joltOverlay: HTMLDivElement;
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

  constructor(
    root: HTMLElement,
    bus: EventBus,
    callbacks: {
      hasSavedShift?: boolean;
      onBeginClick: () => void;
      onContinueClick?: () => void;
      onRestartClick?: () => void;
      onCloseModal: () => void;
      onOpenPhoto: (photoId: string) => string | null;
      getPhotos: () => readonly CapturedPhoto[];
      getShotList: () => Array<{ id: ShotTargetId; label: string; done: boolean }>;
      getHiddenCluesCount?: () => number;
      onBreakerAttempt?: (sequence: readonly string[]) => { solved: boolean };
      onMasterRegisterAction?: (action: 'cross_out' | 'sign_dismissed' | 'mark_present') => void;
    },
  ) {
    this.root = root;
    this.injectStyles();

    this.vignette = this.el('div', 'tla-vignette');
    this.grainOverlay = this.el('div', 'tla-grain');
    this.joltOverlay = this.el('div', 'tla-jolt');
    this.reticle = this.el('div', 'tla-reticle');
    this.promptBox = this.el('div', 'tla-prompt hidden');
    this.toastBox = this.el('div', 'tla-toast hidden');

    this.phoneCard = this.el('div', 'tla-phone');
    this.phoneCard.innerHTML = `
      <div class="tla-phone-hdr">NO SERVICE · SMS · Martin Halstead (Halcyon Demo) · 21:14</div>
      <div class="tla-phone-msg">Alderbrook #14 gate code is <strong>0419</strong>. Grab your DSLR & keys. Need shots of Reception, Main Corridor, Classroom 204 & 2nd-floor archive door before 6am crew.</div>
      <div class="tla-phone-hint">[P] Hide/Show Phone · [Tab] Shot List & Photos</div>
    `;

    this.equipStrip = this.el('div', 'tla-equip');
    this.renderEquipStrip({
      hasKeys: false,
      hasCamera: false,
      flashlightAvailable: false,
      flashlightOn: false,
      viewfinderOpen: false,
      shotsCompleted: 0,
      totalShots: 4,
    });

    this.viewfinder = this.el('div', 'tla-viewfinder hidden');
    this.viewfinder.innerHTML = `
      <div class="tla-vf-frame">
        <span class="tla-vf-corner tl"></span><span class="tla-vf-corner tr"></span>
        <span class="tla-vf-corner bl"></span><span class="tla-vf-corner br"></span>
        <div class="tla-vf-cross">+</div>
        <div class="tla-vf-meta">1/60s · F2.8 · ISO 1600 · [LEFT CLICK] SHUTTER · [RMB / C] LOWER</div>
      </div>
    `;

    this.flashOverlay = this.el('div', 'tla-flash');
    this.driveOverlay = this.el('div', 'tla-drive hidden');
    this.driveOverlay.innerHTML = `
      <div class="tla-drive-text">21:38 · Rain on windshield · Approaching Alderbrook Municipal School No. 14...</div>
    `;

    this.paBanner = this.el('div', 'tla-pa hidden');
    this.rollCallBanner = this.el('div', 'tla-rollcall hidden');
    this.narrationBox = this.el('div', 'tla-narration hidden stage-1');
    this.modalOverlay = this.el('div', 'tla-modal hidden');
    this.endScreen = this.el('div', 'tla-end hidden');

    this.startOverlay = this.el('div', 'tla-start');
    this.startOverlay.innerHTML = `
      <div class="tla-start-card">
        <div class="tla-start-eyebrow">TUESDAY EVENING · 21:15</div>
        <h1>THE LAST ATTENDANCE</h1>
        <p>Halcyon Demolition Group sent an evening assignment: photograph Alderbrook Municipal School No. 14 before tomorrow's 06:00 tear-down.</p>
        <div class="tla-controls-grid">
          <span><b>WASD</b> Move</span>
          <span><b>Shift</b> Slow Step</span>
          <span><b>Mouse</b> Look</span>
          <span><b>E</b> Interact</span>
          <span><b>F</b> Flashlight</span>
          <span><b>RMB / C</b> DSLR Viewfinder</span>
          <span><b>LMB</b> Take Photo</span>
          <span><b>Tab</b> Shot List / Gallery</span>
        </div>
        <div class="tla-start-actions">
          ${callbacks.hasSavedShift ? '<button id="tla-continue-btn">Continue Saved Shift</button>' : ''}
          <button id="tla-begin-btn">${callbacks.hasSavedShift ? 'New Evening Shift' : 'Begin Evening Shift'}</button>
        </div>
      </div>
    `;

    this.root.append(
      this.vignette,
      this.grainOverlay,
      this.joltOverlay,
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
      this.endScreen,
      this.startOverlay,
    );

    const beginBtn = this.startOverlay.querySelector('#tla-begin-btn') as HTMLButtonElement;
    beginBtn.addEventListener('click', () => {
      this.startOverlay.classList.add('hidden');
      callbacks.onBeginClick();
    });

    const continueBtn = this.startOverlay.querySelector('#tla-continue-btn') as HTMLButtonElement | null;
    continueBtn?.addEventListener('click', () => {
      this.startOverlay.classList.add('hidden');
      callbacks.onContinueClick?.();
    });

    // Event bindings
    bus.on('interact:prompt', ({ text }) => {
      if (text) {
        this.promptBox.textContent = text;
        this.promptBox.classList.remove('hidden');
      } else {
        this.promptBox.classList.add('hidden');
      }
    });

    bus.on('phone:toggle', ({ open }) => {
      this.phoneCard.classList.toggle('hidden', !open);
    });

    bus.on('inventory:updated', (inv) => {
      this.renderEquipStrip(inv);
    });

    bus.on('viewfinder:toggle', ({ active }) => {
      this.viewfinder.classList.toggle('hidden', !active);
    });

    bus.on('photo:captured', ({ isAnomaly }) => {
      this.flashOverlay.classList.add('fire');
      setTimeout(() => this.flashOverlay.classList.remove('fire'), 160);
      this.showToast(
        isAnomaly
          ? 'Photo saved. Check Classroom 204 preview in Gallery [Tab] — something was beside the desk.'
          : 'Photograph saved to Field Clipboard [Tab].',
      );
    });

    bus.on('drive:start', ({ durationMs }) => {
      this.driveOverlay.classList.remove('hidden');
      setTimeout(() => this.driveOverlay.classList.add('hidden'), durationMs);
    });

    bus.on('pa:announcement', ({ text }) => {
      this.paBanner.textContent = `PA SPEAKER: "${text}"`;
      this.paBanner.classList.remove('hidden');
      setTimeout(() => this.paBanner.classList.add('hidden'), 6500);
    });

    bus.on('rollcall:start', ({ durationMs, prompt }) => {
      this.rollCallBanner.innerHTML = `
        <div class="tla-rc-title">PA ROLL CALL: "${prompt}"</div>
        <div class="tla-rc-hint">[Y] Answer "Present" · OR Turn OFF Flashlight [F] &amp; Stand Still</div>
        <div class="tla-rc-track"><div class="tla-rc-fill" style="animation-duration:${durationMs}ms"></div></div>
      `;
      this.rollCallBanner.classList.remove('hidden');
    });

    bus.on('rollcall:resolved', ({ message }) => {
      this.rollCallBanner.classList.add('hidden');
      this.showToast(message);
    });

    bus.on('clue:discovered', ({ caption, count, total }) => {
      this.showToast(`DSLR Truth Lens (${count}/${total}): ${caption}`);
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

    bus.on('ending:triggered', ({ title, subtitle, epilogue, badgeLine, stats }) => {
      if (this.narrationTimer !== null) {
        clearTimeout(this.narrationTimer);
        this.narrationTimer = null;
      }
      this.narrationBox.classList.add('hidden');
      this.modalOverlay.classList.add('hidden');
      this.endScreen.innerHTML = `
        <div class="tla-end-inner">
          <div class="tla-end-sub">${subtitle}</div>
          <div class="tla-end-title">${title}</div>
          <p class="tla-end-epilogue">${epilogue}</p>
          <div class="tla-end-badge">${badgeLine}</div>
          <div class="tla-end-stats">
            <span>DSLR Clues: <b>${stats.clues}/4</b></span>
            <span>North Wing Depth: <b>${stats.loopDepth}</b></span>
            <span>PA Roll Call: <b>${stats.answeredRollCall ? 'Answered' : 'Silent'}</b></span>
          </div>
          <button id="tla-restart-btn" class="tla-close-btn">Start New Shift</button>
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
      this.grainOverlay.style.opacity = (0.028 + tNorm * 0.048).toFixed(3);
    });

    bus.on('atmosphere:jolt', () => {
      this.joltOverlay.classList.add('fire');
      window.setTimeout(() => this.joltOverlay.classList.remove('fire'), 210);
    });

    bus.on('narration:play', ({ text, stage, durationMs }) => {
      if (this.narrationTimer !== null) {
        clearTimeout(this.narrationTimer);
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
      this.endScreen.innerHTML = `
        <div class="tla-end-inner">
          <div class="tla-end-sub">${subtitle}</div>
          <div class="tla-end-title">${title}</div>
          <p class="tla-end-note">21. Mercer, Daniel — Present</p>
          <button id="tla-restart-btn" class="tla-close-btn">Start New Shift</button>
        </div>
      `;
      this.endScreen.classList.remove('hidden');
      this.endScreen.querySelector('#tla-restart-btn')?.addEventListener('click', () => {
        callbacks.onRestartClick?.();
      });
    });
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

  private renderEquipStrip(inv: {
    hasKeys: boolean;
    hasCamera: boolean;
    flashlightAvailable: boolean;
    flashlightOn: boolean;
    viewfinderOpen: boolean;
    shotsCompleted: number;
    totalShots: number;
  }): void {
    this.equipStrip.innerHTML = `
      <div class="tla-slot ${inv.hasKeys ? 'owned' : ''}">[1] Keys ${inv.hasKeys ? '0419' : '—'}</div>
      <div class="tla-slot ${inv.hasCamera ? 'owned' : ''} ${inv.viewfinderOpen ? 'active' : ''}">[2/C] DSLR</div>
      <div class="tla-slot ${inv.flashlightAvailable ? 'owned' : ''} ${inv.flashlightOn ? 'active' : ''}">[3/F] Light</div>
      <div class="tla-slot owned">[Tab] Shots ${inv.shotsCompleted}/${inv.totalShots}</div>
    `;
  }

  private renderRegisterModal(
    entries: string[],
    line21Text: string,
    revealed: boolean,
    onClose: () => void,
  ): void {
    this.modalOverlay.innerHTML = `
      <div class="tla-ledger">
        <div class="tla-ledger-hdr">ALDERBROOK MUNICIPAL SCHOOL NO. 14 — ATTENDANCE REGISTER (NOV 14, 1994 · CLASS 204)</div>
        <div class="tla-ledger-grid">
          ${entries.map((line) => `<div class="tla-ledger-row">${line}</div>`).join('')}
        </div>
        <div class="tla-ledger-line21 ${revealed ? 'revealed' : ''}">${line21Text}</div>
        <div class="tla-ledger-margin">"Nobody leaves until everyone is present."</div>
        <button class="tla-close-btn">Close Register [Tab / Esc]</button>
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
  ): void {
    const canSignDismissed = hiddenCluesCount >= 4;
    this.modalOverlay.innerHTML = `
      <div class="tla-ledger">
        <div class="tla-ledger-hdr">ATTENDANCE HALL — MASTER REGISTER (NOV 14, 1994 · FINAL LESSON)</div>
        <div class="tla-ledger-grid">
          ${entries.map((line) => `<div class="tla-ledger-row">${line}</div>`).join('')}
        </div>
        <div class="tla-ledger-line21 revealed ${crossedOutName ? 'crossed' : ''}">
          ${crossedOutName ? '<s>21. Mercer, Daniel — Present</s>  <b>[STRUCK OUT]</b>' : alteredMasterRegister ? '21. Mercer, Daniel — <b>DISMISSED (VERIFIED)</b>' : line21Text}
        </div>
        <div class="tla-ledger-actions">
          <button class="tla-act-btn" data-act="cross_out">Cross Out Line 21 (Escape)</button>
          <button class="tla-act-btn tla-act-secret" data-act="sign_dismissed" ${canSignDismissed ? '' : 'disabled'}>
            Write "DISMISSED" on Teacher Line ${canSignDismissed ? '(Ready)' : `(Need 4/4 DSLR Clues — ${hiddenCluesCount}/4)`}
          </button>
          <button class="tla-act-btn tla-act-trap" data-act="mark_present">Answer Roll Call ("Present")</button>
        </div>
        <button class="tla-close-btn">Close Register [Tab / Esc]</button>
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
    let sequence: string[] = [];
    this.modalOverlay.innerHTML = `
      <div class="tla-breaker">
        <div class="tla-breaker-hdr">
          <span>MUNICIPAL CIRCUIT PANEL — NORTH WING MAGNETIC LOCK</span>
          <span class="tla-breaker-status ${alreadySolved ? 'ok' : ''}">${alreadySolved ? 'DISENGAGED' : 'LOCKED'}</span>
        </div>
        <p class="tla-breaker-sub">Engage circuits 204, 205, and 206 in chronological order of the stopped classroom clocks.</p>
        <div class="tla-breaker-switches">
          <button class="tla-sw-btn" data-sw="205" ${alreadySolved ? 'disabled' : ''}>BREAKER 205</button>
          <button class="tla-sw-btn" data-sw="206" ${alreadySolved ? 'disabled' : ''}>BREAKER 206</button>
          <button class="tla-sw-btn" data-sw="204" ${alreadySolved ? 'disabled' : ''}>BREAKER 204</button>
        </div>
        <div class="tla-breaker-seq" id="tla-breaker-seq">
          ${alreadySolved ? 'NORTH WING MAGNETIC LOCK DISENGAGED' : 'Sequence: —'}
        </div>
        <div class="tla-breaker-foot">
          <button class="tla-close-btn" id="tla-breaker-reset">Reset Switches</button>
          <button class="tla-close-btn" id="tla-breaker-close">Close Panel [Tab / Esc]</button>
        </div>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    this.modalOverlay.querySelector('#tla-breaker-close')?.addEventListener('click', onClose);

    const seqEl = this.modalOverlay.querySelector('#tla-breaker-seq')!;
    const statusEl = this.modalOverlay.querySelector('.tla-breaker-status')!;
    const buttons = this.modalOverlay.querySelectorAll<HTMLButtonElement>('.tla-sw-btn');

    const resetSwitches = (msg = 'Sequence: —') => {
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
        seqEl.textContent = `Sequence: ${sequence.join(' -> ')}`;

        if (sequence.length === 3) {
          const res = onAttempt(sequence);
          if (res.solved) {
            statusEl.textContent = 'DISENGAGED';
            statusEl.classList.add('ok');
            seqEl.textContent = 'NORTH WING MAGNETIC LOCK DISENGAGED — Proceed to Archive Stairwell.';
            window.setTimeout(() => onClose(), 850);
          } else {
            window.setTimeout(() => {
              resetSwitches('CIRCUIT TRIPPED — Wrong clock order. Check Rooms 204, 205, 206.');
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
    const photos = getPhotos();
    this.modalOverlay.innerHTML = `
      <div class="tla-gallery">
        <div class="tla-gallery-hdr">
          <span>FIELD CLIPBOARD — HALCYON DEMOLITION SURVEY <em class="tla-clue-badge">Hidden Clues: ${hiddenCluesCount}/4</em></span>
          <button class="tla-close-btn">Resume [Tab]</button>
        </div>
        <div class="tla-shotlist">
          ${shotList
            .map(
              (s) =>
                `<div class="tla-shot-item ${s.done ? 'done' : ''}">${s.done ? '[x]' : '[ ]'} ${s.label}</div>`,
            )
            .join('')}
        </div>
        <div class="tla-photo-grid">
          ${
            photos.length === 0
              ? '<div class="tla-empty">No photographs captured yet. Press [RMB] or [C] to raise your DSLR.</div>'
              : photos
                  .map(
                    (p) => `
                <div class="tla-photo-card" data-photo-id="${p.id}">
                  <img src="${p.hasDisappearingAnomaly && p.openCount >= 2 ? p.secondaryDataUrl : p.primaryDataUrl}" alt="${p.label}" />
                  <div class="tla-photo-cap">${p.label}${p.clueCaption ? ' · [CLUE]' : ''}</div>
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
            ? 'Wait — the extra chair beside the desk is gone now.'
            : updated?.clueCaption ?? '';
          preview.innerHTML = `<img src="${url}" alt="Inspected photograph" />${
            note ? `<div class="tla-photo-note">${note}</div>` : ''
          }`;
          preview.classList.remove('hidden');
        }
      });
    });
  }

  private el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  private injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      * { box-sizing: border-box; user-select: none; }
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #07080a; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #e8e6df; }
      #game-canvas { display: block; width: 100vw; height: 100vh; }
      #hud-root { position: fixed; inset: 0; pointer-events: none; }
      .hidden { display: none !important; }
      .tla-vignette { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(circle, transparent 58%, rgba(0,0,0,0.44) 100%); transition: background 450ms ease; }
      .tla-vignette.dread { animation: dreadPulse 2.4s ease-in-out infinite; }
      @keyframes dreadPulse { 0%, 100% { opacity: 0.92; } 50% { opacity: 1.0; } }
      .tla-grain { position: fixed; inset: -16px; pointer-events: none; opacity: 0.03; background-image: radial-gradient(rgba(255,255,255,0.22) 0.6px, transparent 0.6px); background-size: 4px 4px; animation: grainShift 0.22s steps(2) infinite; }
      @keyframes grainShift { 0% { transform: translate(0, 0); } 50% { transform: translate(2px, -1px); } 100% { transform: translate(-1px, 2px); } }
      .tla-jolt { position: fixed; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(circle, transparent 42%, rgba(95,12,12,0.52) 100%); transition: opacity 220ms ease-out; }
      .tla-jolt.fire { opacity: 1; transition: none; }
      .tla-reticle { position: fixed; top: 50%; left: 50%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: rgba(255,255,255,0.65); }
      .tla-prompt { position: fixed; bottom: 18%; left: 50%; transform: translateX(-50%); background: rgba(12,14,16,0.82); border: 1px solid rgba(255,255,255,0.16); padding: 8px 16px; border-radius: 4px; font-size: 13px; letter-spacing: 0.04em; }
      .tla-toast { position: fixed; top: 24px; left: 50%; transform: translateX(-50%); background: rgba(16,18,20,0.88); border-left: 3px solid #c7b27c; padding: 10px 16px; font-size: 13px; max-width: 520px; }
      .tla-phone { position: fixed; bottom: 20px; right: 20px; width: 300px; background: rgba(17,20,24,0.92); border: 1px solid rgba(255,255,255,0.15); border-radius: 10px; padding: 12px 14px; font-size: 12px; line-height: 1.45; }
      .tla-phone-hdr { font-weight: 600; color: #9fc4d1; margin-bottom: 6px; font-size: 11px; }
      .tla-phone-hint { margin-top: 8px; color: #8c9399; font-size: 11px; }
      .tla-equip { position: fixed; bottom: 20px; left: 20px; display: flex; gap: 8px; font-family: monospace; font-size: 11px; }
      .tla-slot { padding: 6px 10px; border-radius: 5px; background: rgba(14,17,20,0.72); border: 1px solid rgba(255,255,255,0.1); color: #697077; }
      .tla-slot.owned { color: #d6d3c9; border-color: rgba(255,255,255,0.22); }
      .tla-slot.active { color: #121210; background: #c7b27c; border-color: #e4cf98; font-weight: 700; }
      .tla-viewfinder { position: fixed; inset: 0; background: radial-gradient(circle, transparent 58%, rgba(0,0,0,0.58) 100%); border: 28px solid rgba(0,0,0,0.62); }
      .tla-vf-frame { position: relative; width: 100%; height: 100%; }
      .tla-vf-corner { position: absolute; width: 26px; height: 26px; border-color: rgba(255,255,255,0.75); border-style: solid; }
      .tl { top: 18px; left: 18px; border-width: 2px 0 0 2px; }
      .tr { top: 18px; right: 18px; border-width: 2px 2px 0 0; }
      .bl { bottom: 18px; left: 18px; border-width: 0 0 2px 2px; }
      .br { bottom: 18px; right: 18px; border-width: 0 2px 2px 0; }
      .tla-vf-cross { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 22px; opacity: 0.45; }
      .tla-vf-meta { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); font-family: monospace; font-size: 12px; color: #b7d9b0; letter-spacing: 0.08em; }
      .tla-flash { position: fixed; inset: 0; background: #fff; opacity: 0; transition: opacity 150ms ease-out; }
      .tla-flash.fire { opacity: 0.85; transition: none; }
      .tla-drive { position: fixed; inset: 0; z-index: 20; background: #040507; display: flex; align-items: center; justify-content: center; }
      .tla-drive-text { color: #9ea5ad; font-size: 14px; letter-spacing: 0.06em; }
      .tla-pa { position: fixed; top: 74px; left: 50%; transform: translateX(-50%); background: rgba(15,17,19,0.92); border: 1px solid #6b7b76; padding: 10px 18px; font-size: 13px; color: #dbe2dc; letter-spacing: 0.04em; }
      .tla-rollcall { position: fixed; top: 76px; left: 50%; transform: translateX(-50%); width: min(500px, 90vw); background: rgba(18,12,13,0.94); border: 1px solid #a84e4e; border-radius: 5px; padding: 12px 16px; text-align: center; }
      .tla-rc-title { font-size: 14px; font-weight: 600; color: #f0d7d7; letter-spacing: 0.04em; }
      .tla-rc-hint { margin-top: 5px; font-size: 12px; color: #c7b27c; font-family: monospace; }
      .tla-rc-track { margin-top: 9px; height: 4px; background: rgba(255,255,255,0.12); overflow: hidden; border-radius: 2px; }
      .tla-rc-fill { width: 100%; height: 100%; background: #c94c4c; transform-origin: left center; animation: tlaBar 6500ms linear forwards; }
      @keyframes tlaBar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
      .tla-clue-badge { font-style: normal; margin-left: 10px; padding: 3px 8px; border-radius: 4px; background: #212925; border: 1px solid #4f6b5b; color: #a8d4b4; font-size: 11px; font-family: monospace; }
      .tla-photo-note { margin-top: 8px; font-size: 13px; color: #d9b589; font-style: italic; }
      .tla-modal { position: fixed; inset: 0; z-index: 15; background: rgba(5,6,8,0.82); display: flex; align-items: center; justify-content: center; pointer-events: auto; }
      .tla-gallery, .tla-ledger { width: min(820px, 92vw); max-height: 88vh; overflow: auto; background: #141618; border: 1px solid #32363a; padding: 20px; border-radius: 6px; }
      .tla-ledger { background: #dfd7c2; color: #1f1d19; font-family: Georgia, serif; }
      .tla-ledger-hdr { font-weight: bold; font-size: 13px; border-bottom: 2px solid #443e33; padding-bottom: 8px; margin-bottom: 12px; }
      .tla-ledger-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 18px; font-size: 13px; }
      .tla-ledger-line21 { margin-top: 12px; padding: 8px 10px; border-top: 1px dashed #6a6254; font-size: 14px; }
      .tla-ledger-line21.revealed { font-weight: bold; color: #161412; background: rgba(120,25,25,0.08); }
      .tla-ledger-margin { margin-top: 10px; font-style: italic; font-size: 12px; color: #544d41; }
      .tla-gallery-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-size: 13px; font-weight: 600; }
      .tla-shotlist { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; font-family: monospace; font-size: 13px; }
      .tla-shot-item.done { color: #8fc79a; text-decoration: line-through; }
      .tla-photo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .tla-photo-card { background: #0b0c0d; border: 1px solid #2b2e33; padding: 6px; cursor: pointer; }
      .tla-photo-card img { width: 100%; height: 110px; object-fit: cover; display: block; }
      .tla-photo-cap { font-size: 11px; margin-top: 6px; color: #c7c5be; }
      .tla-photo-preview { margin-top: 14px; border-top: 1px solid #2b2e33; padding-top: 12px; text-align: center; }
      .tla-photo-preview img { max-width: 100%; max-height: 300px; border: 1px solid #40444a; }
      .tla-close-btn { margin-top: 14px; background: #262a2e; color: #e8e6df; border: 1px solid #494f56; padding: 7px 14px; cursor: pointer; font-size: 12px; }
      .tla-start { position: fixed; inset: 0; z-index: 20; background: rgba(10,11,13,0.78); display: flex; align-items: center; justify-content: center; pointer-events: auto; }
      .tla-start-card { width: min(560px, 90vw); background: #14171a; border: 1px solid #2e3338; padding: 28px; border-radius: 6px; }
      .tla-start-eyebrow { font-size: 11px; letter-spacing: 0.14em; color: #d1a96d; margin-bottom: 6px; }
      .tla-start-card h1 { margin: 0 0 10px 0; font-size: 26px; letter-spacing: 0.08em; font-weight: 600; }
      .tla-start-card p { margin: 0 0 18px 0; color: #b9b8b0; font-size: 14px; line-height: 1.55; }
      .tla-controls-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 14px; font-size: 12px; color: #9fa5ac; margin-bottom: 20px; }
      .tla-controls-grid b { color: #e8e6df; }
      .tla-start-actions { display: flex; gap: 10px; }
      #tla-begin-btn, #tla-continue-btn { flex: 1; padding: 11px; background: #c7b27c; color: #121210; border: none; border-radius: 4px; font-weight: 600; font-size: 14px; cursor: pointer; }
      #tla-continue-btn { background: #262b30; color: #e8e6df; border: 1px solid #596068; }
      .tla-end { position: fixed; inset: 0; z-index: 25; background: #000; display: flex; align-items: center; justify-content: center; text-align: center; pointer-events: auto; animation: fadeIn 1.4s ease-out; }
      .tla-end-sub { font-size: 12px; letter-spacing: 0.24em; color: #8c897e; margin-bottom: 10px; }
      .tla-end-title { font-size: 32px; letter-spacing: 0.16em; font-weight: 600; }
      .tla-end-note { margin-top: 22px; font-family: Georgia, serif; font-style: italic; color: #9c9282; font-size: 14px; }
      .tla-end-epilogue { max-width: 540px; margin: 18px auto; color: #c7c3b8; font-size: 14px; line-height: 1.6; }
      .tla-end-badge { display: inline-block; margin: 4px auto 16px auto; padding: 8px 14px; background: #141718; border: 1px dashed #696354; color: #d6cbb0; font-family: monospace; font-size: 11px; letter-spacing: 0.08em; }
      .tla-end-stats { display: flex; justify-content: center; gap: 18px; font-family: monospace; font-size: 12px; color: #9fa5ac; margin-bottom: 18px; }
      .tla-end-stats b { color: #d6c292; }
      .tla-ledger-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
      .tla-act-btn { flex: 1 1 200px; padding: 9px 12px; border: 1px solid #443e33; background: #2c2821; color: #ece5d2; font-family: monospace; font-size: 12px; cursor: pointer; }
      .tla-act-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .tla-act-secret { background: #1e3328; border-color: #3e6b52; }
      .tla-act-trap { background: #3d1d1f; border-color: #7d363a; }
      .tla-breaker { width: min(560px, 92vw); background: #181c1e; border: 2px solid #454d52; border-radius: 6px; padding: 22px; color: #e2e5e0; font-family: monospace; }
      .tla-breaker-hdr { display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; margin-bottom: 10px; }
      .tla-breaker-status { padding: 3px 8px; border-radius: 3px; background: #4a2323; color: #f0b2b2; font-size: 11px; }
      .tla-breaker-status.ok { background: #1d4429; color: #9ee4b3; }
      .tla-breaker-sub { font-size: 12px; color: #9ea8aa; margin: 0 0 16px 0; line-height: 1.45; }
      .tla-breaker-switches { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
      .tla-sw-btn { padding: 16px 10px; background: #262c30; border: 2px solid #596268; color: #e4e6e1; font-family: monospace; font-size: 13px; font-weight: 700; cursor: pointer; border-radius: 4px; }
      .tla-sw-btn.engaged { background: #967f4c; border-color: #d9c084; color: #12120f; }
      .tla-breaker-seq { padding: 10px; background: #101315; border: 1px solid #2e3438; font-size: 12px; color: #c7b27c; margin-bottom: 12px; }
      .tla-breaker-foot { display: flex; justify-content: space-between; gap: 10px; }
      .tla-narration { position: fixed; bottom: 72px; left: 50%; transform: translateX(-50%); width: max-content; max-width: min(560px, calc(100vw - 660px)); padding: 9px 16px; border-radius: 4px; text-align: center; font-size: 13px; line-height: 1.48; pointer-events: none; transition: opacity 260ms ease, color 300ms ease, border-color 300ms ease; z-index: 8; }
      @media (max-width: 1180px) { .tla-narration { left: 20px; transform: none; max-width: calc(100vw - 352px); text-align: left; } }
      .tla-narration.stage-1 { background: rgba(12,14,16,0.80); border-bottom: 1px solid rgba(199,178,124,0.42); color: #e2d9c6; font-family: Georgia, serif; font-style: italic; }
      .tla-narration.stage-2 { background: rgba(12,15,17,0.86); border-bottom: 1px solid rgba(142,166,162,0.48); color: #b9c9c5; font-family: Georgia, serif; letter-spacing: 0.02em; }
      .tla-narration.stage-3 { background: rgba(18,10,12,0.90); border-bottom: 1px solid rgba(176,68,68,0.58); color: #e8c6c6; font-family: Georgia, serif; font-style: italic; text-shadow: -2px 0 6px rgba(155,35,35,0.42), 2px 0 6px rgba(60,80,95,0.35); }
      .tla-narration.stage-4 { background: rgba(20,6,8,0.93); border-bottom: 1px solid rgba(212,62,62,0.72); color: #f4cccc; font-family: Georgia, serif; letter-spacing: 0.03em; text-shadow: -3px 0 8px rgba(180,25,25,0.55); animation: narTremor 0.14s steps(2) infinite; }
      @keyframes narTremor { 0% { margin-left: 0; } 50% { margin-left: 1px; } 100% { margin-left: -1px; } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    `;
    document.head.appendChild(style);
  }
}

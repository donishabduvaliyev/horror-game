/** Shared injected styles for modular Investigation UI panels (Archive CRT, Notebook, Interrogation, Caseboard, Debrief). */

let stylesInjected = false;

export function ensurePanelStyles(): void {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    .tla-panel-backdrop {
      position: fixed; inset: 0; z-index: 18;
      background: rgba(4, 5, 7, 0.88);
      display: flex; align-items: center; justify-content: center;
      pointer-events: auto; padding: 20px;
    }
    .tla-panel-card {
      width: min(920px, 95vw); max-height: 88vh; overflow: auto;
      background: rgba(10, 12, 14, 0.96);
      border: 1px solid rgba(226, 217, 198, 0.22);
      border-top: 2px solid #9e3a3a;
      padding: 22px 26px; color: #e8e1d3;
      font-family: var(--font-ui, ui-monospace, monospace);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85);
    }
    .tla-panel-hdr {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      border-bottom: 1px solid rgba(226, 217, 198, 0.16); padding-bottom: 12px; margin-bottom: 16px;
    }
    .tla-panel-title {
      font-family: var(--font-display, Georgia, serif);
      font-size: 16px; letter-spacing: 0.14em; color: #e8e1d3; text-transform: uppercase;
    }
    .tla-panel-sub { font-size: 11px; color: #989286; margin-top: 4px; letter-spacing: 0.06em; }
    .tla-pbtn {
      padding: 8px 14px; background: rgba(20, 23, 27, 0.92);
      border: 1px solid rgba(226, 217, 198, 0.25); color: #e8e1d3;
      font-family: var(--font-ui, monospace); font-size: 11px; letter-spacing: 0.08em;
      text-transform: uppercase; cursor: pointer;
    }
    .tla-pbtn:hover:not(:disabled) { border-color: #c94c4c; color: #fff; }
    .tla-pbtn:disabled { opacity: 0.42; cursor: not-allowed; }
    .tla-pbtn.primary { background: rgba(124, 34, 34, 0.82); border-color: #c94c4c; }
    .tla-pbtn.active { background: rgba(124, 34, 34, 0.65); border-color: #c94c4c; color: #fff; }

    /* CRT Archive Terminal */
    .tla-crt-card {
      background: #07110b; border: 2px solid #2b4a36; border-top: 3px solid #48a868;
      color: #8ce6a6; font-family: var(--font-ui, monospace);
      box-shadow: inset 0 0 42px rgba(24, 80, 44, 0.35), 0 24px 60px rgba(0, 0, 0, 0.9);
    }
    .tla-crt-card .tla-panel-title { font-family: var(--font-ui, monospace); color: #9ef3b8; }
    .tla-crt-search {
      width: 100%; padding: 9px 12px; margin-bottom: 12px;
      background: #030905; border: 1px solid #2e593d; color: #a7f2be;
      font-family: inherit; font-size: 12px; outline: none;
    }
    .tla-crt-grid { display: grid; grid-template-columns: 260px 1fr; gap: 14px; }
    .tla-crt-list { display: flex; flex-direction: column; gap: 6px; max-height: 360px; overflow: auto; }
    .tla-crt-row {
      text-align: left; padding: 8px 10px; background: rgba(12, 28, 18, 0.72);
      border: 1px solid #244730; color: #8fdba5; cursor: pointer; font-family: inherit; font-size: 11px;
    }
    .tla-crt-row.selected { background: rgba(45, 118, 68, 0.35); border-color: #66d98a; color: #d8ffdf; }
    .tla-crt-detail {
      background: rgba(3, 9, 5, 0.78); border: 1px solid #244730; padding: 14px 16px;
      font-size: 12px; line-height: 1.6; display: flex; flex-direction: column; gap: 8px;
    }
    .tla-crt-redacted { color: #ff8e8e; border-color: #6e2b2b; }

    /* Ruled Notebook */
    .tla-nb-card {
      width: min(640px, 92vw);
      background: #dfd5bc; color: #1b1813; border: 1px solid #635844;
      border-top: 5px solid #6e2424; font-family: var(--font-typewriter, Georgia, serif);
    }
    .tla-nb-card .tla-panel-title { color: #1c1813; font-family: var(--font-typewriter, serif); }
    .tla-nb-meta { font-size: 12px; color: #4c4335; border-bottom: 1px dashed #8c806a; padding-bottom: 8px; margin-bottom: 12px; }
    .tla-nb-excerpt { font-size: 15px; line-height: 1.65; background: rgba(255,255,255,0.28); padding: 14px; border-left: 3px solid #7d2525; margin-bottom: 14px; }

    /* Interrogation */
    .tla-talk-card { width: min(740px, 94vw); }
    .tla-talk-stats { display: flex; gap: 16px; font-size: 11px; color: #b89e69; margin-bottom: 12px; }
    .tla-talk-intro { font-family: var(--font-narrative, Georgia, serif); font-style: italic; font-size: 17px; color: #cfc6b4; margin-bottom: 14px; }
    .tla-talk-topics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
    .tla-talk-log { display: flex; flex-direction: column; gap: 10px; max-height: 260px; overflow: auto; }
    .tla-talk-entry { background: rgba(255,255,255,0.03); border-left: 2px solid #9e3a3a; padding: 8px 12px; }
    .tla-talk-q { font-size: 11px; color: #b89e69; margin-bottom: 4px; }
    .tla-talk-r { font-family: var(--font-narrative, serif); font-size: 17px; color: #ece5d8; line-height: 1.45; }

    /* Caseboard */
    .tla-cb-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .tla-cb-suspect-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
    .tla-cb-suspect {
      background: rgba(18, 21, 25, 0.9); border: 1px solid rgba(226,217,198,0.16);
      padding: 12px; display: flex; flex-direction: column; gap: 8px;
    }
    .tla-cb-suspect.quarantined { opacity: 0.55; border-color: #9e3a3a; }
    .tla-cb-marks { display: flex; flex-wrap: wrap; gap: 5px; }
    .tla-badge {
      display: inline-block; padding: 2px 7px; font-size: 10px; letter-spacing: 0.08em; border: 1px solid;
    }
    .tla-badge.verified { color: #8fe0a8; border-color: #3e7a52; background: rgba(34,78,49,0.3); }
    .tla-badge.disputed { color: #f0b2b2; border-color: #a13a3a; background: rgba(110,28,28,0.35); }
    .tla-badge.unverified { color: #e2cb8b; border-color: #8f773c; background: rgba(92,76,34,0.3); }
    .tla-cb-contradiction {
      background: rgba(92, 18, 18, 0.28); border: 1px solid #9e3a3a;
      padding: 10px 12px; font-size: 12px; color: #f5d0d0; margin-bottom: 8px; line-height: 1.5;
    }
    .tla-cb-ev {
      background: rgba(255,255,255,0.03); border: 1px solid rgba(226,217,198,0.12);
      padding: 10px 12px; margin-bottom: 8px; font-size: 12px; line-height: 1.5;
    }
  `;
  document.head.appendChild(style);
}

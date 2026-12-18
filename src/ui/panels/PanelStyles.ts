/** Shared diegetic styles: 1994 CRT OS Bezel, Physical Manila Clipboard Dossier, and Live 3D Visual Interrogation HUD. */

let stylesInjected = false;

export function ensurePanelStyles(): void {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    /* =========================================================================
       Shared Fallback Backdrop & Utility Buttons (Notebook & Debrief)
       ========================================================================= */
    .tla-panel-backdrop {
      position: fixed; inset: 0; z-index: 18;
      background: rgba(4, 5, 7, 0.78);
      display: flex; align-items: center; justify-content: center;
      pointer-events: auto; padding: 18px;
    }
    .tla-panel-backdrop.tla-crt-backdrop {
      background: radial-gradient(circle at center, rgba(4, 10, 7, 0.12) 38%, rgba(2, 4, 3, 0.82) 100%);
    }
    .tla-panel-backdrop.tla-clip-backdrop {
      background: radial-gradient(circle at center, rgba(8, 7, 5, 0.42) 35%, rgba(3, 3, 4, 0.84) 100%);
    }
    .tla-panel-backdrop.tla-talk-backdrop {
      background: linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 22%, transparent 62%, rgba(3,4,6,0.88) 100%);
      pointer-events: none;
      align-items: flex-end;
      justify-content: space-between;
      padding: 24px 30px;
    }

    .tla-panel-card {
      width: min(860px, 94vw); max-height: 88vh; overflow: auto;
      background: rgba(12, 13, 15, 0.96);
      border: 1px solid rgba(226, 217, 198, 0.22);
      border-top: 2px solid #9e3a3a;
      padding: 22px 26px; color: #e8e1d3;
      font-family: var(--font-ui, ui-monospace, monospace);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.88);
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
      padding: 7px 13px; background: rgba(20, 23, 27, 0.92);
      border: 1px solid rgba(226, 217, 198, 0.25); color: #e8e1d3;
      font-family: var(--font-ui, monospace); font-size: 11px; letter-spacing: 0.07em;
      text-transform: uppercase; cursor: pointer;
    }
    .tla-pbtn:hover:not(:disabled) { border-color: #c94c4c; color: #fff; }
    .tla-pbtn:disabled { opacity: 0.42; cursor: not-allowed; }
    .tla-pbtn.primary { background: rgba(124, 34, 34, 0.86); border-color: #c94c4c; color: #fff; }

    /* Ruled Paper Notebook */
    .tla-nb-card {
      width: min(640px, 92vw);
      background: #dfd5bc; color: #1b1813; border: 1px solid #635844;
      border-top: 6px solid #6e2424; font-family: var(--font-typewriter, Georgia, serif);
      transform: rotate(-0.35deg);
    }
    .tla-nb-card .tla-panel-title { color: #1c1813; font-family: var(--font-typewriter, serif); }
    .tla-nb-meta { font-size: 12px; color: #4c4335; border-bottom: 1px dashed #8c806a; padding-bottom: 8px; margin-bottom: 12px; }
    .tla-nb-excerpt { font-size: 15px; line-height: 1.65; background: rgba(255,255,255,0.34); padding: 14px; border-left: 3px solid #7d2525; margin-bottom: 14px; }

    /* =========================================================================
       1. 1994 Institutional CRT Computer Monitor Bezel & Win 3.1/DOS OS
       ========================================================================= */
    .tla-crt-bezel {
      width: min(860px, 92vw);
      background: linear-gradient(160deg, #cfc9b8 0%, #aba594 55%, #8d8776 100%);
      border-radius: 16px;
      border: 2px solid #dcd6c6;
      border-right-color: #6f6a5c;
      border-bottom-color: #5d584b;
      padding: 20px 24px 16px;
      box-shadow: 0 32px 90px rgba(0,0,0,0.92), inset 0 2px 4px rgba(255,255,255,0.45);
      color: #8ce6a6;
      font-family: ui-monospace, 'Courier New', monospace;
    }
    .tla-crt-well {
      background: #1a1b19;
      padding: 12px;
      border-radius: 14px;
      box-shadow: inset 0 4px 14px rgba(0,0,0,0.92);
    }
    .tla-crt-glass {
      position: relative;
      overflow: hidden;
      background: radial-gradient(ellipse at center, #081c11 0%, #041109 75%, #020804 100%);
      border-radius: 18px / 14px;
      border: 2px solid #163320;
      padding: 12px 14px 14px;
      box-shadow: inset 0 0 48px rgba(24, 120, 56, 0.28);
    }
    .tla-crt-glass::after {
      content: '';
      position: absolute; inset: 0; pointer-events: none;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.22) 0px,
        rgba(0, 0, 0, 0.22) 1px,
        transparent 1px,
        transparent 3px
      );
      z-index: 3;
    }
    .tla-crt-osbar {
      display: flex; align-items: center; justify-content: space-between;
      background: linear-gradient(90deg, #175433 0%, #0d311d 100%);
      border: 1px solid #3c8c5c;
      padding: 5px 10px;
      margin-bottom: 10px;
      color: #dcffe6;
      font-size: 11px;
      letter-spacing: 0.08em;
      font-weight: 700;
    }
    .tla-crt-osbtn {
      background: #b8b2a2; color: #111;
      border: 2px outset #e6e0d2;
      padding: 2px 9px; font-family: inherit; font-size: 10px; font-weight: 700; cursor: pointer;
    }
    .tla-crt-osbtn:active { border-style: inset; }
    .tla-crt-body {
      display: grid; grid-template-columns: 74px 230px 1fr; gap: 10px; min-height: 360px;
      position: relative; z-index: 2;
    }
    .tla-crt-icons {
      display: flex; flex-direction: column; gap: 12px; align-items: center;
      border-right: 1px dashed #244a32; padding-right: 8px; padding-top: 6px;
    }
    .tla-crt-dicon {
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      font-size: 9px; color: #75c78c; text-align: center; opacity: 0.85;
    }
    .tla-crt-dicon-box {
      width: 34px; height: 28px; border: 1px solid #4fb873;
      background: rgba(24, 72, 42, 0.45); display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 10px;
    }
    .tla-crt-search {
      width: 100%; padding: 6px 9px; margin-bottom: 8px; box-sizing: border-box;
      background: #020804; border: 1px inset #386e4b; color: #a7f2be;
      font-family: inherit; font-size: 11px; outline: none;
    }
    .tla-crt-list {
      display: flex; flex-direction: column; gap: 4px; max-height: 325px; overflow: auto;
      background: rgba(2, 9, 5, 0.72); border: 1px solid #22462f; padding: 6px;
    }
    .tla-crt-row {
      text-align: left; padding: 6px 8px; background: rgba(11, 27, 17, 0.85);
      border: 1px solid #1e3e29; color: #86d69d; cursor: pointer; font-family: inherit; font-size: 11px;
    }
    .tla-crt-row:hover { border-color: #5bc97f; }
    .tla-crt-row.selected { background: #266b3f; border-color: #93f5b2; color: #ecfff1; font-weight: 700; }
    .tla-crt-detail {
      background: rgba(3, 10, 6, 0.88); border: 1px solid #2c5b3d; padding: 12px 14px;
      font-size: 11.5px; line-height: 1.55; display: flex; flex-direction: column; gap: 8px;
    }
    .tla-crt-detail-top { display: flex; gap: 12px; align-items: flex-start; border-bottom: 1px dashed #254f35; padding-bottom: 10px; }
    .tla-crt-mugshot {
      width: 82px; height: 96px; border: 1px solid #499f67; background: #030b06;
      image-rendering: pixelated; flex-shrink: 0;
    }
    .tla-crt-redacted {
      color: #ff9c9c; border-color: #7d2c2c;
      animation: tlaCrtJitter 2.8s steps(2, end) infinite;
    }
    @keyframes tlaCrtJitter {
      0%, 92%, 100% { transform: translate(0, 0); }
      94% { transform: translate(-1px, 0); }
      96% { transform: translate(1px, 1px); }
    }
    .tla-crt-cmdbtn {
      background: #1a472b; color: #d8ffdf; border: 2px outset #499e66;
      padding: 6px 12px; font-family: inherit; font-size: 11px; font-weight: 700;
      letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer;
    }
    .tla-crt-cmdbtn:disabled { opacity: 0.45; cursor: default; border-style: solid; }
    .tla-crt-hwfooter {
      display: flex; align-items: center; justify-content: space-between;
      margin-top: 10px; padding: 0 6px; color: #474338; font-size: 10px; letter-spacing: 0.14em; font-weight: 700;
    }
    .tla-crt-led {
      display: inline-block; width: 9px; height: 9px; border-radius: 50%;
      background: #3be36d; box-shadow: 0 0 8px #3be36d; margin-right: 6px; vertical-align: middle;
    }

    /* =========================================================================
       2. Physical Investigator's Manila Clipboard & Dossier ([Tab])
       ========================================================================= */
    .tla-clipboard {
      position: relative;
      width: min(940px, 94vw);
      max-height: 90vh;
      background: linear-gradient(155deg, #523b29 0%, #3a291b 100%);
      border: 2px solid #2b1d12;
      border-radius: 8px;
      padding: 28px 22px 22px;
      box-shadow: 0 30px 90px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,255,255,0.12);
      transform: rotate(-0.35deg);
      color: #1f1a13;
      font-family: 'Courier New', Georgia, serif;
      display: flex; flex-direction: column;
    }
    .tla-clipboard-clip {
      position: absolute; top: -11px; left: 50%; transform: translateX(-50%);
      width: 210px; height: 30px;
      background: linear-gradient(180deg, #c2c5c8 0%, #7d8186 55%, #5b5e63 100%);
      border: 1px solid #35373a; border-radius: 5px 5px 3px 3px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.55);
      display: flex; align-items: center; justify-content: space-between; padding: 0 16px;
      z-index: 6;
    }
    .tla-clipboard-rivet {
      width: 9px; height: 9px; border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #eef0f2, #4d5054);
      border: 1px solid #2a2c2e;
    }
    .tla-manila-tabs {
      display: flex; align-items: flex-end; justify-content: space-between;
      padding: 0 10px; margin-bottom: -1px; z-index: 3;
    }
    .tla-manila-tabrow { display: flex; gap: 6px; }
    .tla-manila-tab {
      background: #bfa97b; color: #3a2f20;
      border: 1px solid #8a754c; border-bottom: none;
      border-radius: 7px 7px 0 0;
      padding: 7px 15px 6px; font-family: inherit; font-size: 11px; font-weight: 700;
      letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer;
      box-shadow: inset 0 -3px 6px rgba(0,0,0,0.12);
    }
    .tla-manila-tab.active {
      background: #efe6cf; color: #19140d;
      padding-bottom: 9px; border-color: #8f7e58;
      box-shadow: none;
    }
    .tla-manila-sheet {
      position: relative;
      background: #efe6cf;
      border: 1px solid #8f7e58;
      padding: 20px 24px;
      max-height: 73vh; overflow: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.35), inset 0 0 40px rgba(155, 130, 82, 0.18);
    }
    .tla-manila-sheet::before {
      content: ''; position: absolute; top: 18px; right: 26px; width: 78px; height: 78px;
      border-radius: 50%; border: 3px solid rgba(98, 62, 30, 0.09);
      pointer-events: none;
    }
    .tla-sheet-hdr {
      display: flex; justify-content: space-between; align-items: flex-start;
      border-bottom: 2px solid #352b1f; padding-bottom: 10px; margin-bottom: 14px;
    }
    .tla-sheet-title {
      font-family: var(--font-display, Georgia, serif);
      font-size: 17px; letter-spacing: 0.1em; color: #1b150e; font-weight: 700;
    }
    .tla-sheet-close {
      background: #2b2219; color: #efe6cf; border: 1px solid #15100b;
      padding: 5px 11px; font-family: inherit; font-size: 10px; font-weight: 700; cursor: pointer;
    }
    .tla-lock-note {
      background: rgba(240, 208, 72, 0.34);
      border-left: 4px solid #8b1e1e;
      padding: 8px 12px; margin-bottom: 14px; font-size: 12px; color: #361813; font-weight: 700;
    }
    .tla-dossier-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px;
    }
    .tla-dossier-card {
      background: #f6efe0; border: 1px solid #b8a782;
      padding: 11px; box-shadow: 2px 3px 6px rgba(45, 34, 18, 0.18);
      display: flex; flex-direction: column; gap: 8px; position: relative;
    }
    .tla-dossier-card.quarantined { background: #e8ddd0; border-color: #8f2222; }
    .tla-dossier-head { display: flex; gap: 10px; align-items: center; }
    .tla-dossier-mug {
      width: 52px; height: 60px; border: 1px solid #726448; background: #2b302e;
      image-rendering: pixelated; flex-shrink: 0;
    }
    .tla-rubber-stamp {
      display: inline-block; padding: 2px 7px; border: 2px solid #961e1e;
      color: #961e1e; font-size: 9px; font-weight: 800; letter-spacing: 0.1em;
      text-transform: uppercase; transform: rotate(-4deg);
    }
    .tla-rubber-stamp.verified { border-color: #216337; color: #216337; }
    .tla-rubber-stamp.unverified { border-color: #7c5e18; color: #7c5e18; }
    .tla-paper-btn {
      padding: 4px 8px; background: #e5d8ba; border: 1px solid #8a7852;
      color: #2a2116; font-family: inherit; font-size: 10px; font-weight: 700; cursor: pointer;
    }
    .tla-paper-btn.active { background: #2e251a; color: #efe6cf; }
    .tla-paper-btn.quarantine-act {
      width: 100%; padding: 7px 10px; background: #8f1d1d; border: 2px solid #591010;
      color: #fff6ea; letter-spacing: 0.1em; text-transform: uppercase;
    }
    .tla-paper-btn.quarantine-act:disabled { opacity: 0.35; cursor: not-allowed; }
    .tla-red-note {
      background: rgba(156, 30, 30, 0.08); border: 1px dashed #8f2222;
      padding: 9px 12px; margin-bottom: 8px; color: #5c1212; font-size: 12px; line-height: 1.5;
    }
    .tla-paper-ev {
      border-bottom: 1px dashed #b5a37b; padding: 8px 4px; font-size: 12px; line-height: 1.45;
    }
    .tla-polaroid-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 14px; margin-top: 10px;
    }
    .tla-polaroid {
      position: relative; background: #f8f5ec; border: 1px solid #c9bea6;
      padding: 8px 8px 18px; box-shadow: 2px 4px 10px rgba(30,22,12,0.28); cursor: pointer;
      transform: rotate(-1.2deg);
    }
    .tla-polaroid:nth-child(even) { transform: rotate(1.1deg); }
    .tla-polaroid::before {
      content: ''; position: absolute; top: -7px; left: 50%; transform: translateX(-50%) rotate(-3deg);
      width: 44px; height: 13px; background: rgba(226, 214, 174, 0.65); border: 1px solid rgba(150,136,98,0.35);
    }
    .tla-polaroid img { width: 100%; height: 112px; object-fit: cover; display: block; border: 1px solid #332e26; }
    .tla-polaroid-cap { font-family: Georgia, serif; font-style: italic; font-size: 11px; color: #2b2318; margin-top: 7px; text-align: center; }

    /* =========================================================================
       3. Live 3D Face-to-Face Interrogation Cinema Overlay (Zero Modal Box!)
       ========================================================================= */
    .tla-talk-cinema {
      width: 100%; display: flex; align-items: flex-end; justify-content: space-between; gap: 22px;
      pointer-events: none;
    }
    .tla-talk-sub-box {
      flex: 1; max-width: 720px;
      background: linear-gradient(180deg, rgba(10,11,13,0.78) 0%, rgba(7,8,10,0.92) 100%);
      border-left: 3px solid #b53d3d;
      border-top: 1px solid rgba(226, 217, 198, 0.16);
      padding: 14px 18px;
      pointer-events: auto;
      box-shadow: 0 12px 38px rgba(0,0,0,0.65);
    }
    .tla-talk-meta {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.09em;
      color: #c2a772; text-transform: uppercase; margin-bottom: 6px;
    }
    .tla-talk-line {
      font-family: var(--font-narrative, Georgia, serif);
      font-size: 19px; line-height: 1.45; color: #f2ebe0;
    }
    .tla-talk-prompts {
      width: 310px; display: flex; flex-direction: column; gap: 7px; pointer-events: auto;
    }
    .tla-talk-choice {
      text-align: left; padding: 9px 13px;
      background: rgba(12, 14, 17, 0.88);
      border: 1px solid rgba(226, 217, 198, 0.22);
      border-left: 3px solid #a83232;
      color: #efe8dc; font-family: ui-monospace, monospace; font-size: 11.5px; cursor: pointer;
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .tla-talk-choice:hover { background: rgba(112, 28, 28, 0.88); border-color: #df6464; color: #fff; }
    .tla-talk-choice.asked { border-left-color: #6b6456; color: #b8b0a2; }
    .tla-talk-leave {
      text-align: center; padding: 6px 10px; background: rgba(18,20,24,0.82);
      border: 1px solid rgba(226,217,198,0.18); color: #b5ae9f;
      font-family: ui-monospace, monospace; font-size: 10px; letter-spacing: 0.1em;
      text-transform: uppercase; cursor: pointer;
    }

    /* Compatibility classes for Contradictions / Debrief / Linking */
    .tla-badge { display: inline-block; padding: 2px 7px; font-size: 10px; letter-spacing: 0.08em; border: 1px solid; }
    .tla-cb-contradiction { background: rgba(92, 18, 18, 0.28); border: 1px solid #9e3a3a; padding: 10px 12px; font-size: 12px; color: #f5d0d0; margin-bottom: 8px; line-height: 1.5; }
    .tla-cb-ev { background: rgba(255,255,255,0.03); border: 1px solid rgba(226,217,198,0.12); padding: 10px 12px; margin-bottom: 8px; font-size: 12px; line-height: 1.5; }
    .tla-link-bar {
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      background: rgba(92, 74, 46, 0.14); border: 1px dashed #8a754c;
      padding: 8px 11px; margin: 10px 0 8px; font-size: 11px; color: #3a2b17; font-weight: 700;
    }
    .tla-link-feedback {
      padding: 7px 11px; margin-bottom: 10px; font-size: 11.5px; border-left: 3px solid;
    }
    .tla-link-feedback.ok { background: rgba(33, 99, 55, 0.12); border-color: #216337; color: #194d2b; font-weight: 700; }
    .tla-link-feedback.info { background: rgba(92, 74, 46, 0.12); border-color: #7c5e18; color: #4f3b0d; }
    .tla-link-feedback.warn { background: rgba(156, 30, 30, 0.1); border-color: #8f2222; color: #691414; }
    .tla-paper-ev.selectable { cursor: pointer; transition: background 0.12s ease, border-color 0.12s ease; }
    .tla-paper-ev.selectable:hover { background: rgba(138, 117, 76, 0.12); }
    .tla-paper-ev.selected-link { background: rgba(156, 30, 30, 0.12); border: 1px solid #8f1d1d; padding: 8px 9px; }
    .tla-paper-ev.linked-ok { border-left: 3px solid #216337; padding-left: 8px; }
    .tla-strength-tag {
      display: inline-block; padding: 1px 6px; font-size: 9px; font-weight: 700;
      letter-spacing: 0.06em; text-transform: uppercase; border: 1px solid; margin-top: 4px;
    }
    .tla-strength-tag.thin { border-color: #9e9176; color: #6b5e46; }
    .tla-strength-tag.developing { border-color: #8d6819; color: #6f4e0c; background: rgba(210,164,58,0.12); }
    .tla-strength-tag.compelling { border-color: #8f1d1d; color: #7e1515; background: rgba(156,30,30,0.11); }
    .tla-debrief-block {
      background: rgba(145, 32, 32, 0.14); border: 1px solid rgba(175, 58, 58, 0.45);
      padding: 10px 14px; margin: 10px 0; text-align: left; font-size: 12px; line-height: 1.5; color: #ebd9c7;
    }
    .tla-debrief-profiler {
      background: rgba(255, 255, 255, 0.03); border-left: 3px solid #b59457;
      padding: 9px 13px; margin: 10px 0; text-align: left; font-size: 12px; line-height: 1.5; color: #d7ccb6; font-style: italic;
    }
  `;
  document.head.appendChild(style);
}

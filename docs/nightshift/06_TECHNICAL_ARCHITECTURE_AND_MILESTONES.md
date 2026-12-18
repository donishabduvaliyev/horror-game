# 06 — Technical Architecture, File Contracts & Full Milestone Checklists

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact directory layout, TypeScript interfaces, surgical edit contracts protecting all `31/31` existing Vitest suites, complete checkbox checklists for **Milestones 1, 2, and 3 (Prototypes A → E)**, and the mandatory Definition of Done. Check off items **only** after code, tests, build, and browser QA are verified.

---

## 1. Module & File Tree

```text
src/
├── nightshift/
│   ├── types.ts                        # Immutable state, config, visitor, memory, save & hub interfaces
│   ├── NightShiftConfig.ts             # Nights 1–5 exact NightConfig table + Endless scaling formulas
│   ├── VisitorArchetypeDatabase.ts     # All 14 verbatim visitor dossiers + bike/janitor memory variants
│   ├── VisitorMemoryStore.ts           # tla_nightshift_v1 localStorage persistence + retry rollback
│   ├── EncounterDirector.ts            # Pool A/B/C seeded planning + validateVisitorConsistency()
│   ├── NightShiftDirector.ts           # Pure 14-state deterministic FSM (zero DOM / Three.js)
│   ├── VisitorBehaviorController.ts    # 31-joint retargeting + procedural bone poses & prop builders
│   ├── GlassReflectionController.ts    # 512×256 WebGLRenderTarget mirrored camera + layer anomalies
│   ├── HalcyonFlareViewmodel.ts        # Camera-mounted UV containment launcher + flash/smoke
│   ├── MicDetector.ts                  # Opt-in local-only AnalyserNode RMS detector (default OFF)
│   ├── NightShiftHud.ts                # Non-blocking docked HUD, Polaroid preview, slats, debrief
│   └── NightShiftRuntime.ts            # Thin Three.js orchestrator connecting all systems + AI
├── world/rooms/
│   └── nightShiftHubRoom.ts            # Seamless 15.6m×14.4m 5-zone hub + typed NightShiftHubHandles
├── i18n/
│   ├── nightShiftEn.ts                 # Complete English Night-Shift locale bundle
│   └── nightShiftUz.ts                 # Complete O‘zbekcha (Latin) Night-Shift locale bundle
tests/
├── NightShift.test.ts                  # M1: FSM, incident matrix, visitors, navgrid 2-loop, mic fallback
├── NightShiftCampaign.test.ts          # M2: Nights 2–5 escalation, Bicycle Boy 5-night, Seat 21 & endings
└── NightShiftEndless.test.ts           # M3: Endless scaling, save isolation, unlock gating
```

---

## 2. Core TypeScript Interfaces (Exact Contracts)

```ts
export type ShiftPhase =
  | 'menu'
  | 'briefing'
  | 'chores_idle'
  | 'visitor_approach'
  | 'desk_check'
  | 'verdict_resolve'
  | 'lockdown_prep'
  | 'lockdown_hunt'
  | 'caught_jumpscare'
  | 'shift_scare_finale'
  | 'shift_complete'
  | 'night5_choice'
  | 'ending_epilogue'
  | 'game_over';

export type VisitorCategory = 'eccentric_human' | 'doppelganger' | 'anomaly' | 'recurring';
export type VisitorGroundTruth = 'human' | 'harmless_anomaly' | 'mimic' | 'climax';
export type AnomalyLevel = 1 | 2 | 3;
export type ReflectionAnomalyKind =
  | 'none'
  | 'lagged_head'
  | 'staring_while_away'
  | 'extra_figure'
  | 'booth_intruder';
export type DslrAnomalyKind =
  | 'none'
  | 'twisted_expression'
  | 'eye_glow'
  | 'substitute_behind_you'
  | 'inverted_booth_daniel';
export type VerdictAction = 'approve' | 'quarantine' | 'flare' | 'ignore';
export type ChoreId = 'breaker' | 'rattling_door' | 'handprints' | 'phone' | 'disconnected_handset';
export type EndingChoiceId = 'BURN_REGISTER' | 'STAMP_ABSENT' | 'SIGN_SEAT_21';

export interface NightConfig {
  readonly night: number;
  readonly seed: number;
  readonly mode: 'story' | 'endless';
  readonly visitorCount: number;
  readonly mimicCount: number;
  readonly flareAmmo: number;
  readonly prepDurationSec: number;
  readonly huntDurationSec: number;
  readonly impatienceSec: number;
  readonly substituteSpeed: number;
  readonly enabledAnomalies: readonly string[];
  readonly enabledChores: readonly ChoreId[];
}

export interface RecurringVisitorMemory {
  readonly visitorId: string;
  readonly appearances: number;
  readonly previousDecisions: readonly ('approved' | 'quarantined' | 'flared' | 'ignored')[];
  readonly remembersDaniel: boolean;
  readonly dialogueFlags: readonly string[];
  readonly visualEvolutionStage: number;
  readonly relationship: 'friendly' | 'neutral' | 'hostile' | 'unknown';
}

export interface NightShiftSnapshot {
  readonly phase: ShiftPhase;
  readonly mode: 'story' | 'endless';
  readonly night: number;
  readonly visitorIndex: number;
  readonly visitorTotal: number;
  readonly clockLabel: string;
  readonly flareAmmo: number;
  readonly flareDrawn: boolean;
  readonly crateHasCartridge: boolean;
  readonly planksCarried: number;
  readonly planksInStack: number;
  readonly snaresCarried: number;
  readonly snareArmed: boolean;
  readonly inLockerId: 'locker_1' | 'locker_2' | null;
  readonly deskLampOn: boolean;
  readonly corridorLightsOn: boolean;
  readonly breakerDown: boolean;
  readonly shutterClosed: boolean;
  readonly incidentLevel: number; // INTERNAL — NEVER print numerically in HUD
  readonly prepTimerSec: number;
  readonly huntTimerSec: number;
  readonly impatienceRemainingSec: number;
  readonly activeChore: ChoreId | null;
  readonly entries: {
    readonly entry_a: { readonly planks: number; readonly plankHits: number; readonly breached: boolean };
    readonly entry_b: { readonly planks: number; readonly plankHits: number; readonly breached: boolean; readonly bolted: boolean };
  };
  readonly approvedCorrect: number;
  readonly quarantinedCorrect: number;
  readonly flaredMimics: number;
  readonly ignoredCount: number;
  readonly missedMimicCount: number;
  readonly nightCasualties: readonly string[];
}

export interface MicDetectorSnapshot {
  readonly status: 'off' | 'active' | 'denied' | 'unsupported';
  readonly level01: number;
  readonly threshold: number;
  readonly isSpiking: boolean;
}
```

---

## 3. Surgical Existing-File Edit Contract (Protects All 31 Existing Tests)

| Existing File | Exact Surgical Change | Backward-Compatibility Guard |
| :--- | :--- | :--- |
| `src/core/GameState.ts` | Add `'night_shift_hub'` to `RoomId` | Additive union member only |
| `src/core/EventBus.ts` | Add optional `'nightshift:audio'` event payload | Existing events untouched |
| `src/player/InputController.ts` | Add `sprint: boolean` (`ShiftLeft`/`ShiftRight`); remap `slowWalk` to `AltLeft`; add `isInteractHeld()` & optional callbacks (`onQuickKey`, `onPhotoSnap`, `onShutterToggle`, `onFlareToggle`, `onDeskLampToggle`, `onPrimaryFire`, `onSpaceAction`) | Keeps `slowWalk: boolean` on `InputSnapshot` |
| `src/player/PlayerController.ts` | Add sprint (`4.85 m/s`), stamina (`0..100`, drain `22/s`, delay `1.1s`, regen `16/11`, exhaustion `0→25`), `getStamina01()`, `isSprinting()`, `setNightShiftFlashlight(enabled)` (`Math.PI / 6.8`), `setLockerLock(active, baseYaw)` | Default constructor behavior unchanged for Classic |
| `src/survival/StealthSystem.ts` | Add optional `sprinting?: boolean` (`noise 10.5m`) and `inLocker?: boolean` (`visibility 0` if `!flashlightOn`) | Keeps all existing required fields for `StealthSystem.test.ts` / `PerceptionSystem.test.ts` / `SubstituteAI.test.ts` |
| `src/world/AtmosphereController.ts` | Add optional 4th param `sprinting = false` (`+7°` FOV kick) to `computeTargetFov` | Existing 3-arg calls in `AtmosphereController.test.ts` unchanged |
| `src/world/RoomFactory.ts` | Add optional `nightShiftHub?: NightShiftHubHandles` on `RoomBuildResult`; extend `InteractableTarget['kind']` union | Existing rooms unchanged |
| `src/world/rooms/chapter1Rooms.ts` | Dispatch `roomId === 'night_shift_hub'` to `buildNightShiftHubRoom` reusing PBR materials | Existing rooms untouched |
| `src/audio/SpatialAudioEngine.ts` | Add `playLayeredNightShiftCue(cue, pan)` implementing all 31 cues from doc `05` Section 6 (real files only, checks `available.json`) | Existing `audio:cue` & narration paths untouched |
| `src/ui/HudController.ts` | Title menu shows Night-Shift identity (`BEGIN NIGHT 1` / `CONTINUE NIGHT N`, optional `ENDLESS SHIFT`, `SETTINGS`, `EN/O‘Z`; **NO Classic button**); add `setNightShiftMode(active)`; clear `interact:prompt` when showing `endScreen` | Pause/Settings/Classic overlays remain functional |
| `src/persistence/SettingsStore.ts` | **DO NOT MODIFY** (`micThreshold` lives in `tla_nightshift_v1`) | Keeps `I18n.test.ts:76-91` `clampSettings` test 100% green |
| `src/i18n/types.ts`, `en.ts`, `uz.ts` | Attach `nightShift: NightShiftLocale` & update Night-Shift menu copy | `I18n.test.ts` enforces 100% EN/UZ parity |
| `src/main.ts` | Thin mode switch (`?mode=classic` vs default `'nightshift'`), dark-modern renderer tuning in `night_shift_hub` (`exposure 0.78`, `FogExp2 0x07090c 0.038`), `onPointerLockLost` guard during live `desk_check`, delegate `tick()` & inputs to `NightShiftRuntime`, QA URL params | Classic Mode fully preserved behind `?mode=classic` |

---

## 4. Detailed Milestone Checklists (Prototypes A → E)

### Milestone 1 — Prototypes A + B + C: Complete Playable Night 1 (`6–8 min`)

#### 1A — Hub Geometry, Lighting & Sprint Controls
- [x] Update `GameState.ts`, `InputController.ts`, `PlayerController.ts`, `StealthSystem.ts`, `AtmosphereController.ts`, `RoomFactory.ts`.
- [x] Create `src/world/rooms/nightShiftHubRoom.ts` implementing the **exact `BoxCollider` table** and prop/interactable placements from doc `02` Sections 2–3, dark & moody modern lighting from Section 5, and `NightShiftHubHandles`.
- [x] Verify `booth_side_door` opens cleanly on Entry A breach (and unlocks during `lockdown_prep`) and all archways are `>= 2.0m`.

#### 1B — Reception Glass Reflection & DSLR Dual-Render
- [x] Create `src/nightshift/GlassReflectionController.ts` (`512×256` `WebGLRenderTarget`, 30 Hz mirror camera across `z = 4.2`, Three.js `camera.layers 0/1/2`, `deskLampOn` opacity tuned to `0.18` vs `0.02`).
- [x] Implement procedural canvas face distortion (`twisted_expression`), `eye_glow` layer-1 overlay, and single-tick dual-render DSLR capture with flash burst & Polaroid preview.

#### 1C — Visitors, 31-Joint Retargeting, Memory & Director
- [x] Create `src/nightshift/types.ts`, `NightShiftConfig.ts`, `VisitorMemoryStore.ts`, `VisitorArchetypeDatabase.ts` (Night 1 roster fully populated + architecture for all 14 archetypes), `EncounterDirector.ts` (incl. `validateVisitorConsistency`), `NightShiftDirector.ts` (all 14 FSM states + graduated `incidentLevel`).
- [x] Create `src/nightshift/VisitorBehaviorController.ts` (31-joint clip retargeting from `npc_teacher.glb` + procedural poses/props for `Hannah Ellis`, `Bicycle Boy s1`, `Oliver Hayes`, `Ceiling Walker`, and `Perfect Visitor Elena Brooks`).
- [x] Create `src/nightshift/HalcyonFlareViewmodel.ts` (draw/holster, recoil, `18.0` flash decay, ammo window glow, 5 smoke puffs).

#### 1D — Lockdown Defense, Substitute Hunt AI & Optional Mic
- [x] Create `src/nightshift/MicDetector.ts` (default OFF, user-gesture only, RMS `2048` samples, `0.08..0.65` slider, `0.18s` spike, local-only privacy, safe jsdom fallback).
- [x] Wire `SubstituteChaseAI` (`0.25m` navgrid) + 12-state Hunt FSM (doc `05` Section 2), non-omniscient sight/noise rules (Section 3), plank stack (`4`, carry `2`, `2×3` bangs), snare (`1`, `4.5s` stun), `2` slatted lockers, corridor light switch, UV restock crate, and `1550ms` close-up `grab_scream` jumpscare.

#### 1E — Chores, Phone Narration & Night 1 Pacing
- [x] Wire all 4 Night 1 chores (`rattling_door`, `handprints` w/ vestibule cross, `breaker` w/ spine glimpse, `phone` calls 1–3 verbatim from doc `04` Section 3).
- [x] Wire `5:50 AM` zero-lockdown `shift_scare_finale` (glass slam + crack decal) and `6:00 AM` punch-card debrief + `Retry Night` rollback.

#### 1F — HUD, Real-Audio Layering & EN/UZ Localization
- [x] Implement all 31 layered real-audio cues in `SpatialAudioEngine.ts` (doc `05` Section 6, zero synth SFX, zero 404s).
- [x] Create `src/nightshift/NightShiftHud.ts` matching doc `05` Section 5 wireframe & tokens (`65%+` open live viewport, no tab-soup, mic popover, stamina bar, hold-`E` ring, locker slats, Polaroid preview, debrief, caught card).
- [x] Create `src/i18n/nightShiftEn.ts` & `src/i18n/nightShiftUz.ts` with 100% key parity; update `HudController.ts` title menu (hide Classic behind `?mode=classic`).

#### 1G — Integration Wiring & Automated Verification (`tests/NightShift.test.ts`)
- [x] Wire `NightShiftRuntime.ts` + thin mode switch in `src/main.ts` (+ QA URL params).
- [x] Write `tests/NightShift.test.ts` verifying:
  - 14-state FSM transitions (normal clear, zero-lockdown `shift_scare_finale`, lockdown hunt, caught → retry rollback).
  - Graduated `incidentLevel` & exact 6-row verdict matrix + impatience `ignore`.
  - `validateVisitorConsistency` across Night 1's 5 visitors (incl. Bicycle Boy harmless + Ceiling Walker harmless + Perfect Visitor mimic).
  - `RecurringVisitorMemory` persistence & `flared` → `'hostile'`.
  - Navgrid reachability: Entry A & B → Booth, Locker #1, Locker #2, plus **2 distinct loop paths**.
  - Sprint stamina exhaustion hysteresis & `MicDetector` safe fallback.
- [x] Run `npm test`, `npm run build`, `npm run audio:check`, raw GLB SHA-256 check.

#### 1H — Live Desktop Chromium QA (`1280×800`)
- [x] Title screen (clean Night-Shift menu, no Classic button, EN/O‘Z toggle works).
- [x] Night 1 desk check on Bicycle Boy, Ceiling Walker, and Perfect Visitor (lamp toggle reveals subtle reflection; DSLR `Q` captures bright flash-lit `twisted_expression` Polaroid; `65%+` live viewport; readable dark & moody modern lighting, zero VHS/pixelation).
- [x] Lockdown prep/hunt (crimson countdown, Halcyon UV launcher viewmodel, clean prompts/subtitles).
- [x] Uzbek (`O‘Z`) switch + `?mode=classic` smoke check.
- [x] Zero console/page errors, zero failed HTTP requests, inspect screenshots via `read_file`, update `walkthrough.md` & `docs/DEVELOPMENT_PROGRESS.md`.

---

### Milestone 2 — Prototype D: Nights 2–5 Campaign & Seat 21 Finale
- [ ] **2A Remaining 9 Archetypes & Props:** Populate `Gregory Shaw (Inflatable Man)`, `Walter Novak (Janitor + mop/bucket)`, `Victor Halstead (Diving-Helmet Parent)`, `Maya Alvarez`, `Toby Marsh (Wrong-Way quadruped crawl)`, `Evelyn Chen (1994 photo)`, `Arthur Vance`, `Caleb Dawson (swapped photo)`, `Thomas Bennett (impersonation)`, and `Daniel Mercer (AB-1994-021)`.
- [ ] **2B Multi-Night Memory:** Wire Bicycle Boy stages `2–5` (oversized bike, missing wheel, dual-frame voucher for Caleb, Night 5 on-foot corridor encounter) and Janitor footprint-cleaning behind Daniel.
- [ ] **2C Nights 2–4 Escalation:** Exact timelines, phone calls (incl. Night 3 deceptive call & Night 4 East Detention `disconnected_handset`), chalkboards, active CRT flicker glitch, Night 2 `behind_visitor_drift`, Night 3 `substitute_behind_you` DSLR, Night 4 threat variants of Ceiling Walker & Inflatable Man.
- [ ] **2D Night 5 Seat 21 & 3 Endings:** Casualty empty desks, missed-mimic silhouettes, `inverted_booth_daniel` DSLR camera flip, Daniel's own voice phone call, guaranteed `60s` lockdown breach, `night5_choice` (`BURN_REGISTER` / `STAMP_ABSENT` / `SIGN_SEAT_21`), consequence variant suffixes, permanent Endless unlock.
- [ ] **2E EN/UZ & Automated Tests:** Full Night 2–5 EN/UZ strings (`tests/I18n.test.ts` green) + `tests/NightShiftCampaign.test.ts`.
- [ ] **2F Live Chromium QA:** Verify Night 2–4 key beats + Night 5 inverted-booth DSLR & endings + update `walkthrough.md` & `docs/DEVELOPMENT_PROGRESS.md`.

---

### Milestone 3 — Prototype E: Endless Mode & Final Polish
- [ ] **3A Endless Mode:** Unlock button on title screen after `storyCompleted === true`; implement deterministic scaling formulas (doc `04` Section 8), isolated Endless streak save (`endlessBestNight`).
- [ ] **3B Mic Calibration & UX Polish:** Polish mic equalizer responsiveness, denial/unsupported notice, subtle audio ducking during phone narration, and keyboard-only playability check.
- [ ] **3C Performance & Disposal:** Confirm `60 FPS` desktop target, zero WebGL/texture leaks across repeated Retry/Next Night cycles, and check optional drop-in audio filenames gracefully via `available.json`.
- [ ] **3D Regression QA & Tests:** `tests/NightShiftEndless.test.ts`, full `npm test` + `npm run build` + `audio:check` + GLB SHA-256 + final Chromium QA & `walkthrough.md`.

---

## 5. Mandatory Milestone Definition of Done

A milestone is **NOT** complete until **every** item below passes and is reported with raw tool output:

1. `npm test` — `0` failures (including `tests/I18n.test.ts` 100% EN/UZ parity and all `31` preserved Classic suites).
2. `npm run build` (`tsc --noEmit && vite build`) — `0` errors.
3. `npm run audio:check` — `64+` real audio files indexed, zero broken manifests.
4. `shasum -a 256 assets/custom/the_substitute_raw.glb` — exact match `43c83b0f693d7a4d6d433f26150ad59f67e2c49f5f3aaf6fffe8704f467bf889`.
5. Live `1280×800` Chromium QA — `0` console errors, `0` page errors, `0` failed HTTP requests, host-verified screenshots inspected via `read_file`.
6. `docs/DEVELOPMENT_PROGRESS.md` updated with verified checkboxes for that milestone only.

# THE LAST ATTENDANCE — Night-Shift Reception Master Specification

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> This document and the six companion specifications inside `docs/nightshift/` constitute the **single source of truth** for the *Night-Shift Reception* rebuild of *THE LAST ATTENDANCE*. Future implementers (human or AI) **MUST** follow every state transition, coordinate, collider, lighting value, visitor dossier, dialogue line, audio mapping, UI layout, and test contract exactly as written here. **Never** regenerate missing content, swap character names, replace real audio with synthesized oscillators, invent undocumented mechanics, or skip checklist items. If an adjustment is genuinely required during development, **update the relevant spec file first** and record the reason before editing `src/`.

---

## 1. Verified Repository Baseline

Everything in this specification builds cleanly on top of the existing verified repository snapshot without starting from scratch:

| Metric / Asset | Verified Value |
| :--- | :--- |
| **Git branch & baseline commit** | `main` at `329560a` (`final-revise-stage-5`), clean & pushed (`origin/main`) |
| **Automated test suite (`npm test`)** | `31 / 31` test files, `99 / 99` tests passing (`5.58s`) |
| **TypeScript (`npm run typecheck`)** | `0` errors (`tsc --noEmit`, strict mode) |
| **Audio manifest (`npm run audio:check`)** | `64` real files indexed (`16/16` EN narration, `16/16` UZ narration, `32/32` SFX) |
| **Protected raw sculpt** | `assets/custom/the_substitute_raw.glb` — SHA-256: `43c83b0f693d7a4d6d433f26150ad59f67e2c49f5f3aaf6fffe8704f467bf889` (**NEVER MODIFY**) |
| **NPC 31-joint skeleton parity** | `npc_student.glb`, `npc_student_female.glb`, and `npc_teacher.glb` share the **exact same 31 joints** (enabling runtime retargeting of `TeacherIdle`, `TeacherWalk`, `TeacherLookAtPlayer` onto student rigs) |
| **NPC clips (existing)** | Teacher: `TeacherChalkWrite`, `TeacherIdle`, `TeacherLookAtPlayer`, `TeacherWalk` · Student (M/F): `SeatedFidget`, `SeatedLookAround`, `SeatedLookAtPlayer`, `SeatedMimicStare`, `SeatedPageTurn`, `SeatedWrite`, `SeatedWriteLeft` |
| **NPC textures (`public/assets/textures/npcs/`)** | `face_caleb.png`, `face_evelyn.png`, `face_hannah.png`, `face_maya.png`, `face_oliver.png`, `face_thomas.png`, `face_vance.png`, `blazer_front.png`, `cloth_weave.png`, `hair_strands.png`, `skin_limbs.png` |
| **25 Blender GLBs (`public/assets/models/`)** | `apartment_desk`, `archive_terminal`, `attendance_register`, `bulletin_board`, `chalkboard`, `classroom_chair`, `corridor_window`, `desk_lamp`, `door_frame`, `dslr_camera`, `exit_sign`, `fluorescent_troffer`, `key_ring`, `locker_bank`, `npc_student`, `npc_student_female`, `npc_teacher`, `pa_speaker`, `school_door`, `school_gate`, `student_desk`, `teacher_desk`, `the_substitute`, `wall_clock`, `wall_radiator` |
| **Existing UI palette & font tokens (`HudController.ts`)** | Display: `'Cinzel', 'Cormorant Garamond', Georgia, serif` · Narrative: `'Cormorant Garamond', Georgia, serif` · Typewriter: `'Special Elite', 'Courier New', monospace` · UI: `'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace` · Bone `#e8e1d3`, Muted `#989286`, Crimson `#9e3a3a` / `#c94c4c`, Brass `#b89e69`, Void `rgba(8,10,12,0.92)` |
| **Preserved Classic 5-Period Mode** | All Classic code & tests stay intact behind `?mode=classic` (hidden from public title menu until Night-Shift is complete) |

> **Canonical Naming Note:** Existing Classic files (`src/characters/CharacterDatabase.ts`) retain their internal IDs (`stu_204_oliver`, `stu_204_hannah`, etc., including Classic's `Daniel Vance (Seat 21)`). In the **Night-Shift Reception** campaign, **always** use the canonical names locked in [03_VISITOR_ROSTER_AND_MEMORY.md](nightshift/03_VISITOR_ROSTER_AND_MEMORY.md) — specifically `Hannah Ellis` (`AB-204-05`), `Oliver Hayes` (`AB-204-06`), `Evelyn Chen` (`AB-204-03`), `Thomas Bennett` (`AB-204-02`), `Caleb Dawson` (`AB-204-04`), `Arthur Vance` (`FAC-204-01`), `Elena Brooks` (The Perfect Visitor), and `Daniel Mercer` (`AB-1994-021`, Seat 21).

---

## 2. Core Pitch & Product Identity

> **Elevator Pitch:** *You are working the graveyard reception shift at a closed 1994 school where the people arriving at your glass may already have been dead for decades — and some of the strangest people you will ever meet are the least dangerous ones.*

### *Shift at Midnight* — Borrow vs. Never Copy

| Borrow (Proven Tension & Pacing Drivers) | Never Copy (Replaced with Original Alderbrook Identity) |
| :--- | :--- |
| One-sentence premise & immediate shift start | Gas station / retail counter setting |
| Fast, non-blocking live visitor inspection | Identical customer-check UI or N.E.T. layout |
| Active threats & live world during every interaction | Identical comedic joke-writing or meme dialogue |
| Tangible mistakes leading to physical lockdown defense | Identical enemy AI behavior or shotgun-at-school weapon |
| Horror-punctuated workplace routines | Generic shelf-stocking / trash-bag retail chores |
| Memorable, unpredictable visitors & recurring callbacks | Purely random shifts that erase story continuity |

### Three Interacting Pillars

1. **Streamer / Entertainment Moments** — Bizarre, unforgettable NPC behaviors, physical absurdities (tiny bicycle in a dark hallway, `1.58×` towering hunched visitor, hands-and-feet crawler, independently squirming inflated coat), and recurring characters that remember how Daniel treated them.
2. **Horror Moments** — Dark & moody modern lighting, desk-lamp-revealed impossible glass reflections, DSLR photo-only truth, the persistent 52-bone Substitute lurking throughout every working shift, physical lockdowns, barricades, locker slats, optional local mic detection, and close-up `grab_scream` jumpscares.
3. **Story Moments** — Alderbrook No. 14's November 14, 1994 closure, the **Continuity Project**, **Halcyon**, ringing-phone revelations, recurring witness memories, permanent casualties emptying desks, and **Night 5 — Seat 21** where Daniel photographs an inverted booth and discovers The Substitute wearing his own face.

### The 5-Beat Emotional Rhythm (70% Horror / 30% Behavioral Absurdity)

Entertainment comes from **character existence, physical behavior, movement, and persistent memory** — **never** from sitcom jokes written into dialogue.

1. **Relaxation** — An absurd or disarming visitor arrives; the player laughs, watches, and drops their guard.
2. **Curiosity** — The visitor does something unexpected or remembers a prior night; the player wants to engage.
3. **Unease** — A tiny detail feels wrong (delayed answer, wrong lamp reflection, dead-record CRT, unblinking pause).
4. **Rupture** — A supernatural event breaks the mood (DSLR distortion, shutter slam, lights dying, Substitute silhouette).
5. **Consequences** — Decisions persist (memory saved, incident level rises, casualty desk empties, lockdown hunt begins).

**Subversion Rule:** Deliberately break the pattern so players can **never** rely on surface rules like *"funny = safe"* or *"terrifying = mimic"*. Harmless anomalies (`Ceiling Walker` on Night 1, `Wrong-Way Visitor`) coexist with charming deadly mimics (`Perfect Visitor Elena Brooks`), eccentric humans (`Diving-Helmet Parent`), and recurring wildcards (`Bicycle Boy Leo Parker`).

### Three Non-Negotiable Design Principles

1. **Terrifying when alone:** Standing behind the reception glass at 3:00 AM with zero monsters visible must still feel tense, exposed, and uncanny.
2. **The Substitute is the identity of the game:** It is not merely a chase monster bolted onto a desk sim; it is the reason visitors are wrong, the reason glass reflections lie, the reason chores fail, and the reason Night 5 Seat 21 exists.
3. **First five minutes are immediately exciting:** No long intro walk, no lore dump, no ten-tab tutorial. Drop straight into `12:00 AM`, ring the phone for 10 seconds, send a live visitor to the glass, and let horror teach the rest.

---

## 3. Master Locked Decisions Table

| ID | Topic | Locked Decision | Rationale |
| :--- | :--- | :--- | :--- |
| **Q1** | Core Loop & Mode | Full **Night-Shift Reception** rebuild (solo-balanced, zero backend, optional live local browser mic — default OFF) | Delivers tight adrenaline pacing with zero server dependency |
| **Q2** | Tools & Elimination | **4 separated tools:** `INSPECT` (ID/CRT/Q&A/lamp), `PHOTOGRAPH` (DSLR), `APPROVE / QUARANTINE` (verdict + steel shutter), `HALCYON UV FLARE` (proprietary Halcyon emergency containment launcher, limited cartridges) | Eliminates Flash vs. Flare confusion; lore-grounded & creator-safe in a school setting |
| **Q3** | Tone | **70% horror / 30% behavioral absurdity** (NPC existence, movement & recurring memory — NOT joke dialogue) | Creates organic comedy-to-terror whiplash without cheapening Night 5 |
| **Q4** | Visual Direction | **Dark & moody modern** — crisp native resolution (`Math.min(dpr, 2)`, antialias `true`, **zero** pixelation, **zero** VHS scanlines), low ambient, warm desk lamp, cold corridor fluorescents, narrow flashlight cone, **readable shadows** | Preserves clue legibility and modern dread without hiding details in black crush |
| **Q5** | Structure & Length | Drop straight into **Night 1 (`12:00 AM`)** with 10s ringing phone brief → **5 escalating authored nights** (`6–12 min` each, `~45–55 min` total) + **Endless Mode** unlocked after completing Night 5 | Gives each night a distinct fear identity & full campaign payoff |
| **Q6** | Ammo & Capture Stakes | Limited Halcyon UV cartridges (`2–3` per night, `+1` restock in West Utility Room) + **1-hit close-up jumpscare** resets current night via instant 1-click `Retry Night` | Keeps every flare pull tense and retries frictionless |
| **R1** | Git Strategy | Build directly on `main` from clean pushed baseline `329560a` | Simple, linear history requested by user |
| **R2** | Classic Mode Visibility | Hide Classic 5-period Mode from the public title menu; keep all code intact behind `?mode=classic` | Keeps Night-Shift identity focused; Classic can return later as a bonus mode |
| **R3** | UV Flare on Human | Triggers **dead silence + immediate Lockdown Hunt** AND marks the human as a permanent casualty (empties their desk on Night 5; recurring characters remember) | High-stakes survival consequence instead of abrupt menu kick |
| **R4** | Rollout Strategy | Prototype-first milestones: **Milestone 1 (`Prototypes A + B + C`: complete 6–8 min Night 1)** → **Milestone 2 (`Prototype D`: Nights 2–5 & Seat 21)** → **Milestone 3 (`Prototype E`: Endless Mode & polish)** | Proves fun, scare pacing, and loop readability on Night 1 before scaling |
| **C1** | Originality Pivot | Visitors tied directly to Alderbrook 1994 history, Continuity Project, Daniel's identity, and desk-lamp glass reflections | Differentiates sharply from *Shift at Midnight* |
| **C2** | Lean Initial Hub | Start with **2 active entrances** (A & B), **max 2 planks/entrance**, **1 snare trap**, **2 hiding lockers**, **1 UV crate**, `>= 2.0m` archways, **2 distinct escape loops** | Prevents cluttered prep phase and AI snagging; expand only if playtest proves need |
| **C3** | Incident Escalation | Hidden `incidentLevel` ladder (`0` quiet → `1` disturbance → `2` Substitute prowls → `3+` lockdown) rather than identical lockdown on every wrong button | Makes consequences proportional, legible, and fair |
| **C4** | Zero Synth SFX | All audio uses verified files in `public/assets/audio/available.json` via Web Audio DSP layering | Upholds existing real-audio quality bar with zero 404s |
| **C5** | Bilingual Parity | 100% EN + O‘zbekcha (`O‘Z`) parity in `src/i18n/nightShiftEn.ts` and `src/i18n/nightShiftUz.ts`, enforced by `tests/I18n.test.ts` | Maintains project-wide bilingual commitment |

---

## 4. Anti-Drift Governance Protocol

Before writing or modifying **any** code in Milestone 1, 2, or 3, the implementer **MUST**:

1. **Read the relevant canonical docs in full:** `NIGHTSHIFT_MASTER_SPEC.md` plus every numbered doc referenced by that milestone in [06_TECHNICAL_ARCHITECTURE_AND_MILESTONES.md](nightshift/06_TECHNICAL_ARCHITECTURE_AND_MILESTONES.md).
2. **Treat exact numbers, coordinates, names, and dialogue lines as hard contracts.** Do not invent replacement names, shorten dialogue trees, swap hex colors, or drop edge-case transitions.
3. **Preserve protected assets & existing tests:**
   - Never touch `assets/custom/the_substitute_raw.glb`.
   - Keep `31/31` existing Vitest suites passing (respecting backward-compatibility guards listed in doc `06`).
4. **Update specs before code** if playtesting forces a balance tweak — document the delta directly inside the affected `docs/nightshift/0X_*.md` file before changing `src/`.
5. **Close every milestone with the full Definition of Done** in doc `06` (Vitest, `tsc --noEmit && vite build`, `audio:check`, GLB SHA-256 verification, live `1280×800` Chromium QA with screenshot inspection, and `docs/DEVELOPMENT_PROGRESS.md` checkbox update).

---

## 5. Document Map

| # | Document | Authoritative Scope | Primary Milestone |
| :---: | :--- | :--- | :---: |
| **01** | [01_CORE_LOOP_AND_MECHANICS.md](nightshift/01_CORE_LOOP_AND_MECHANICS.md) | 14-state `NightShiftDirector` FSM, full controls & cursor contract, 4-tool rules, impatience/`ignore`, hidden `incidentLevel` matrix, movement/stamina/flashlight math, 4 horror chores, lockdown/barricade/snare/locker math, `MicDetector`, clock, save schema, QA URL params | M1–M3 |
| **02** | [02_MAP_LIGHTING_AND_VISUAL_SYSTEMS.md](nightshift/02_MAP_LIGHTING_AND_VISUAL_SYSTEMS.md) | Exact `night_shift_hub` floorplan, verified `BoxCollider` table, prop & interactable coordinates, spawn/waypoint/sightline table, dark & moody modern lighting matrix, `GlassReflectionController` (`WebGLRenderTarget` + layers), DSLR dual-render pipeline, 31-joint retargeting & procedural bone/prop recipes, disposal contract | M1–M2 |
| **03** | [03_VISITOR_ROSTER_AND_MEMORY.md](nightshift/03_VISITOR_ROSTER_AND_MEMORY.md) | 4-type taxonomy, 3 anomaly levels, 6 harmless quirks, `validateVisitorConsistency`, **all 14 full visitor dossiers** (every ID/CRT/Q&A/outcome verbatim), Bicycle Boy 5-night branching table, Janitor memory table, `RecurringVisitorMemory` FSM | M1–M2 |
| **04** | [04_CAMPAIGN_NIGHTS_AND_NARRATIVE.md](nightshift/04_CAMPAIGN_NIGHTS_AND_NARRATIVE.md) | Canonical 1994 lore truth, `NightConfig` table for Nights 1–5, beat-by-beat timelines & verbatim phone/chalkboard scripts for **all 5 nights**, Night 5 Seat 21 inverted-booth finale & 3 endings, `EncounterDirector` pooling rules, Endless Mode scaling spec | M1–M3 |
| **05** | [05_SUBSTITUTE_AI_AND_AUDIO_UI.md](nightshift/05_SUBSTITUTE_AI_AND_AUDIO_UI.md) | Non-hunt shift presence, 12-state Hunt FSM, non-omniscient sight/noise perception table, millisecond jumpscare choreography, `1280×800` HUD wireframe & color tokens, complete 31-cue real-audio layering table (100% verified paths), `NightShiftLocale` i18n contract | M1–M3 |
| **06** | [06_TECHNICAL_ARCHITECTURE_AND_MILESTONES.md](nightshift/06_TECHNICAL_ARCHITECTURE_AND_MILESTONES.md) | Directory tree, exact TypeScript interfaces, existing-file surgical edit contract, full checkbox checklists for Milestones 1, 2, and 3 (Prototypes A → E), mandatory Definition of Done | M1–M3 |

---

## 6. Canonical Glossary

| Term | Exact Definition |
| :--- | :--- |
| **Alderbrook No. 14** | Municipal secondary school officially closed on **November 14, 1994** after an unexplained evening attendance incident. |
| **Continuity Project** | Classified 1994 Alderbrook experiment attempting to verify identity through continuous records, memories, and witnesses so nobody could disappear unnoticed. It produced **The Substitute**. |
| **Halcyon** | Shadow oversight organization that assigns Daniel Mercer to night-shift intake at Alderbrook and issues the proprietary UV containment flare launcher. |
| **Daniel Mercer** | Player protagonist & night-shift attendance clerk; secretly the missing **21st student (`AB-1994-021`)** from Room 204 whose memories were suppressed. |
| **Seat 21** | The permanently empty 21st desk in Alderbrook's register. Filling or burning/dismissing it determines the ending on Night 5. |
| **The Substitute** | Persistent 52-bone supernatural antagonist born from the Continuity Project. Observes, bends glass reflections, tampers with records, impersonates voices/visitors, and hunts during lockdowns. |
| **Incident Level** | Hidden integer (`0+`) tracking uncontained errors and wrong quarantines inside the current night. Never displayed numerically on HUD. |
| **Principal Verdict** | One of the two primary intake decisions: **APPROVE** (admit verified visitor) or **QUARANTINE** (slam steel containment shutter). |
| **Harmless Quirk** | Non-hostile nervous, awkward, or eccentric human trait (fidgeting, stammering, costume, late anxiety) deliberately placed on innocent visitors to prevent simplistic pattern-matching. |
| **Mimic (Doppelgänger)** | Hostile identity copy bearing Level 1, 2, or 3 anomalies. Allowing one inside triggers immediate Lockdown Hunt and increments `missedMimicCount`. |
| **Anomaly** | Entity or person violating physical rules (e.g., `1.58×` towering height, quadruped crawl, tiny bike obsession). May be **harmless** OR **hostile** — appearance never guarantees guilt. |
| **Recurring Visitor** | Persistent character (`Bicycle Boy`, `Janitor`) whose `RecurringVisitorMemory` survives across nights and changes props, greetings, and alliances based on Daniel's past verdicts. |
| **Shift** | One complete Night (`12:00 AM` → `6:00 AM`) ending in either `shift_complete` or `caught_jumpscare`. |

---

## 7. Optional Future Drop-In Audio Assets (Never Required)

The game ships **100% playable using only the 64 verified real audio files** already indexed in `public/assets/audio/available.json`. If custom ElevenLabs or foley files are added later into `public/assets/audio/sfx/`, `SpatialAudioEngine` checks `available.json` before fetching — so **zero 404 console errors** ever occur whether they exist or not:

- `phone_ring.mp3` — rotary desk telephone ring (replaces layered `pa_chime` + `distant_knock`).
- `flare_fire.mp3` — pressurized Halcyon UV cartridge ignition thump & hiss.
- `shutter_slam.mp3` — heavy rolling steel containment gate crash.
- `lockdown_siren.mp3` — muffled institutional lockdown klaxon loop.
- `bike_bell.mp3` — tiny brass tricycle/bicycle handlebar ring (`ding-ding`).
- `snare_snap.mp3` — chalk/salt wire tension trap snap.
- `plank_nail.mp3` — crisp hammer-on-pine barricade hit.

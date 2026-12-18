# THE LAST ATTENDANCE — Development Progress

## Phase 0 — Tooling & Foundation
- [x] Install **Ponytail** skill (`DietrichGebert/ponytail`) locally at `/Users/a1/.gemini/config/skills/ponytail/SKILL.md`
- [x] Install **Blender 5.3.0** (`/Applications/Blender.app`, `/opt/homebrew/bin/blender`)
- [x] Initialize git repository, `package.json`, strict `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`
- [x] Install npm dependencies (`three`, `vite`, `typescript`, `vitest`, `@vitest/coverage-v8`, `jsdom`) and stage local Draco decoders (`public/draco/`)

## Phase 1A — Design & Architecture Bible (`docs/`)
- [x] `docs/GAME_DESIGN.md` — Desktop-first loop, Active Inspection Camera, 5 acts, Endings A/B/C
- [x] `docs/STORY_BIBLE.md` — Alderbrook No. 14 mythology, The Substitute canon, 12-beat Chapter I script
- [x] `docs/ART_DIRECTION.md` — 1970s–90s concrete/terrazzo look, Layers 1–5, Desktop WebGL budgets
- [x] `docs/ROOM_GRAPH.md` — Logical RoomGraph, Occlusion swaps, Three Directors contracts
- [x] `docs/ASSET_PIPELINE.md` — Blender `bpy` + Nano Banana + ElevenLabs + `ffmpeg` PA pipeline
- [x] `docs/DEVELOPMENT_PROGRESS.md` — Milestone tracker

## Phase 1B — Blender Models, Asset Pipeline & Chapter I Vertical Slice
- [x] `assets/manifest.json` + validation test (`tests/AssetManifest.test.ts` — 21 models, 10 images, 11 audio clips)
- [x] Upgraded `blender/` Python modeling scripts:
  - `blender/common.py` (Blender 5.x RNA-filtered glTF exporter + curved panels, hollow cones, tapered limbs, UV spheres, beveled frames)
  - `blender/build_architecture.py` (7 architectural models: `door_frame`, `corridor_window`, `wall_radiator`, `exit_sign`, `bulletin_board`, `school_gate`, `key_ring`)
  - `blender/build_classroom_props.py` (13 sculpted institutional & apartment props)
  - `blender/build_substitute.py` (organic ~2.08m sculpt + Armature rig + `IdleStillness` action)
  - `blender/build_all.py`
- [x] All 21 `.glb` models compiled directly by **Blender 5.3.0** (`npm run models:build`) into `assets/raw/models/` & `public/assets/models/` — all 21 under triangle & byte budgets
- [x] `scripts/generate-images-nanobanana.mjs` + `scripts/generate-audio-elevenlabs.mjs` (`--dry-run` verified)
- [x] Procedural PBR bump/roughness/wood/rain-glass textures (`src/world/ProceduralTextures.ts`)
- [x] Upgraded 6 Chapter I environments (`src/world/RoomFactory.ts`, `src/world/rooms/chapter1Rooms.ts`) with baseboard trim, dust/rain motes, framed doors, radiators, windows, exit signs, and Layer 2 flicker
- [x] Ponytail-clean bottom-left diegetic Equipment Strip (`[1] Keys`, `[2/C] DSLR`, `[3/F] Light`, `[Tab] Shots X/4`) in `HudController.ts` + `InputController.ts` + `main.ts`

## Phase 1C — Verification & Living Knowledge Graph
- [x] Vitest unit/integration suite (`6/6` files, `12/12` tests; `Directors` 97.82%, `SpatialDirector` 95.91%)
- [x] `npm run typecheck` & `npm run build` pass with zero errors
- [x] Desktop browser verification (`http://localhost:5173/` & `?room=main_corridor` — 0 console/page errors, HTTP 200 on all 41/41 Apartment & 50/50 Corridor requests including ambientCG PBR maps, non-overlapping Equipment Strip & SMS card)
- [x] Full code & pipeline audit: fixed 9 bugs (picked-up invisible raycast skip, boot save-overwrite guard, modal/viewfinder/night-drive lock states, door-aware spawn & opposite-end Substitute placement, texture cache + room disposal, toast timer overlap + Continue/Restart UI, Blender `_shift_origin_to_world_point` world-transform math, Vite HTML-200 audio guard + room-ambience sync on unlock)
- [x] `/graphify` knowledge graph generated (`graphify-out/graph.json`, `GRAPH_REPORT.md`, `graph.html`)

---

## 5-Period Detective Horror Campaign Roadmap (`docs/ARCHITECTURE_AUDIT_AND_ROADMAP.md`)

- [x] **Milestone 0 — Repository Audit & Architecture Map:** `docs/ARCHITECTURE_AUDIT_AND_ROADMAP.md`, deterministic EventBus + immutable snapshot contracts
- [x] **Milestone 1 — Classroom 204 Investigation Vertical Slice:**
  - PS1/PS2 photo-projected low-poly Quaternius NPCs (`npc_student.glb`, `npc_student_female.glb`, `npc_teacher.glb`) with `128×128` RGB555 Bayer-dithered portraits
  - Diegetic CRT Archive Terminal (`ARCHIVE_94.EXE`), Desk Notebooks, Live 3D Face-to-Face Interrogation, DSLR Subject Anomalies, Manila Clipboard `[Tab]` Caseboard, Classroom 204 Escape Hunt & `CameraFocusController`
- [x] **Milestone 2 — Evidence Linking, Deduction Engine & Adaptive Profiler:**
  - Interactive Cross-Examination linking (`DeductionEngine.ts`), `CaseStrength` evaluation (`Thin` / `Developing` / `Compelling`), red-ink `CONFIRMED` deduction cards, and `InvestigationProfiler.ts`
- [x] **Milestone 3 — Hidden Infection Simulation & Quarantine Consequences:**
  - Deterministic friend-prioritized infection propagation (`InfectionDirector.ts`), non-uniform mimic tells (`MimicSystem.ts`), witness alienation & altered-testimony fallout (`QuarantineSystem.ts`), and Debrief Consequences UI
- [x] **Milestone 4 — Substitute 4-State Intelligence, Perception & Stealth:**
  - `StealthSystem.ts` (`Ctrl`/`X` crouch + desk cover), non-omniscient `PerceptionSystem.ts` (vision cones, obstacle LOS occlusion, noise memory), period-calibrated `HuntDirector.ts`, 4-state `SubstituteAI.ts` (`patrol` / `investigate` / `pursue` / `search` / `recede`, adaptive tampering & impersonation tells)
- [x] **Campaign Phase A — Period 2 (*Nobody Remembers*, Classrooms 205 & 206):** `CampaignDirector.ts`, 7 Period 2 NPCs with PS1/PS2 portrait textures, duplicated enrollment & simultaneous alibi contradictions, EN/UZ Period 2 localization, and seamless Period 1 -> Period 2 campaign advancement
- [x] **Campaign Phase B — Period 3 (*The Continuity Project*, Faculty Office & Restricted Archive):** Staff cover-up logs (`stf_301_grant`, `stf_301_keller`, `stf_301_wade`, `stf_301_cross`), Dr. Victor Brennan (`tch_301_brennan`) impersonation & tampering escalation, and Daniel's 1994 pre-arrival archive photograph (`photo_1994_daniel`)
- [x] **Campaign Phase C — Period 4 (*The School Remembers*, Infinite Wing):** Seat 21 doppelgänger (`dop_401_daniel`), Halcyon Charter #94-21 (`halcyon_contract_daniel`), Daniel's suppressed 1994 timeline (`mem_401_clara`, `mem_401_arthur`, `mem_401_elena`, `tch_401_mercer`), and playable Unnumbered Homeroom (`infinite_classroom`)
- [x] **Campaign Phase D — Period 5 (*The Last Attendance*, Attendance Hall) & Three Endings:** `EndingDirector.ts` (*The Departure*, *The Replacement*, *The Continuity*) with clean/scarred campaign consequence variants, Period 5 Continuity Archive Terminal inside `attendance_hall`, Master Register lockdown (`full_hunt`), EN/UZ localization, and full regression verification

---

## Night-Shift Reception Rebuild (`docs/NIGHTSHIFT_MASTER_SPEC.md`)

> Canonical anti-drift specification suite — Classic 5-period mode remains intact behind `?mode=classic`.

- [x] **Canonical Spec Suite:** [NIGHTSHIFT_MASTER_SPEC.md](NIGHTSHIFT_MASTER_SPEC.md) + `docs/nightshift/01_CORE_LOOP_AND_MECHANICS.md` through `06_TECHNICAL_ARCHITECTURE_AND_MILESTONES.md` (0 placeholders, verified audio paths & colliders)
- [x] **Milestone 1 (Prototypes A + B + C — Complete Night 1):** Lean `night_shift_hub`, sprint/stamina, desk-lamp `GlassReflectionController`, DSLR dual-render w/ flash Polaroid, Halcyon UV launcher, 5 Night 1 visitors (incl. Bicycle Boy, Ceiling Walker, Perfect Visitor), chores, lockdown/barricades/snare/lockers/mic, Substitute 12-state Hunt AI, 31 real-audio cues, EN/UZ parity, `32/32` test suites (`106/106` tests) & Chromium QA
- [ ] **Milestone 2 (Prototype D — Nights 2–5 & Seat 21 Finale):** Remaining 9 archetypes & props, Bicycle Boy & Janitor multi-night memory, Nights 2–4 escalation, Night 5 `AB-1994-021` inverted-booth DSLR & 3 Seat 21 endings, EN/UZ parity, tests & Chromium QA
- [ ] **Milestone 3 (Prototype E — Endless Mode & Polish):** Endless Mode unlocked post-Night 5, mic calibration & UX polish, performance/disposal verification, regression QA & walkthrough

# THE LAST ATTENDANCE — Milestone 0 Architecture Audit & Implementation Roadmap

**Date:** 2026-12-17  
**Campaign Direction:** 5-Period First-Person Psychological Deduction / Survival Horror (Desktop-First)  
**Protected Source Asset:** `assets/custom/the_substitute_raw.glb` (`51,481,996` bytes, SHA-256 `43c83b0f693d7a4d6d433f26150ad59f67e2c49f5f3aaf6fffe8704f467bf889` — never overwrite)

---

## Locked Architectural Decisions
1. **In-Place Evolution:** Keep all 12 rooms, Three.js engine, 52-bone Substitute GLB, DSLR system, Web Audio DSP, and EN/UZ i18n, evolving the main campaign into Daniel's 5-Period Halcyon investigation starting with the **Classroom 204 Prototype** (Milestone 1).
2. **Shared Low-Poly Rigged NPCs:** Build 1 shared rigged Student GLB (`5k–8k` tris) + 1 shared Teacher GLB (`5k–8k` tris) in Blender with `1024px` texture atlases and reusable skeletal animation clips (`SeatedWrite`, `SeatedWriteLeft`, `SeatedLookAtPlayer`, `SeatedMimicStare`, `TeacherIdle`, `TeacherLookAtPlayer`).
3. **Hybrid Diegetic + Portable Caseboard UX:** Physical CRT Archive Terminal in-room + `[E]` Notebooks & NPC Interrogations in 3D + unified `[Tab]` Caseboard (`Suspects & Quarantine`, `Evidence & Contradictions`, `DSLR Photos`) implemented as modular UI panels outside `HudController.ts`.
4. **Hunt Failure & Adaptive Learning:** Capture during escape/hunts triggers the close-up `ShoulderGrabScream` Psychological Blackout Reset (preserving all gathered evidence, raising distortion/tension, and injecting an anomalous photo into Daniel's DSLR roll) while tracking dominant investigation habits across all 5 periods.

---

## 1. Existing System Audit

| Subsystem | Files | Status | Summary |
| --- | --- | --- | --- |
| Event Bus | `src/core/EventBus.ts` | Fully Working | Strongly typed pub/sub decoupling Directors, Audio, World, and HUD. |
| State & Persistence | `src/core/GameState.ts`, `src/persistence/SaveStore.ts`, `SettingsStore.ts` | Fully Working | Immutable snapshots + LocalStorage/IndexedDB save hydration. Needs additive slices for Periods, Evidence, NPC States, Quarantine, Learning Profile. |
| Asset & PBR Loader | `src/core/AssetLoader.ts`, `public/assets/models/` (`21` props + `the_substitute.glb`) | Fully Working | Draco GLTF loader + `SkeletonUtils.clone` bone rebinding + PBR texture cache. |
| World & Room Disposal | `RoomGraph.ts`, `SpatialDirector.ts`, `RoomFactory.ts`, `chapter1Rooms.ts`, `expandedSchoolRooms.ts`, `gateEntranceRoom.ts`, `ProceduralTextures.ts` | Fully Working | 12 modular rooms, single active room mount, BFS soft-lock safety, occlusion checks, curated `hallucinationAnchors`. |
| Player & Collision | `InputController.ts`, `PlayerController.ts`, `CollisionSystem.ts` | Fully Working | PointerLock WASD + slow walk, sub-stepped AABB collision, `2.75m` raycast interactables, flashlight spotlight. Missing crouch/hiding & AI LOS occlusion. |
| Substitute & Apparitions | `SubstituteEntity.ts`, `ApparitionDirector.ts`, `HorrorDirector.ts`, `MemoryDirector.ts` | Working (Scripted/Hallucination) | 52-bone animated GLB (`6` clips), finite hallucinations, 3-beat Shoulder-Grab. Missing real-time hunt pathing, AI perception, impersonation, and tampering. |
| DSLR Camera | `PhotoAnomalySystem.ts` | Partially Working | Dual-capture disappearing anomalies work cleanly. Missing Caseboard subject attachment & Period 1–5 adaptive learning twists. |
| Audio & Narration | `SpatialAudioEngine.ts`, `NarrationDirector.ts`, `AtmosphereController.ts` | Fully Working | Hallway reverb DSP, token-guarded single-voice queue, room-validated pending queue, `32–56s` heartbeat bursts, `64` indexed audio files. |
| UI & Localization | `HudController.ts` (`1,325` L), `I18nManager.ts`, `en.ts`, `uz.ts`, `types.ts` | Working (Coupling Risk) | 100% EN/UZ key parity enforced by `tests/I18n.test.ts`. New panels must live in `src/ui/panels/` rather than bloating `HudController.ts` or `main.ts`. |
| NPCs / Deduction / Quarantine / Hunt AI / 5 Periods | — | Missing | Built incrementally across Milestones 1–6. |

---

## 2. Deterministic Simulation Rule
Separate three layers cleanly in code and tests:
1. **World Truth** (`isActualMimic`, true historical incident, Continuity Project experiment) — never exposed to UI.
2. **NPC Knowledge & State** (`trust`, `suspicion`, `questionsAsked`, `askedTopics`, `quarantined`, `vanished`, memory integrity).
3. **Player Evidence** (`EvidenceRecord` with `verified | disputed | unverified` classification + `ContradictionPair` evaluation).

All stochastic logic uses seeded PRNG (`src/core/SeededRng.ts`) rather than raw `Math.random()`.

---

## 3. Milestones 0 → 6

- **Milestone 0 — Repository Audit:** Audit complete; architecture locked.
- **Milestone 1 — Classroom 204 Investigation Prototype:** Shared Blender NPC GLBs (`npc_student.glb`, `npc_teacher.glb`) + CRT `archive_terminal.glb`, 6 seated students + 1 teacher in Classroom 204, CRT Archive query, Notebook inspection, 3-question Interrogation, DSLR subject anomaly, `[Tab]` Caseboard, 1 Quarantine decision with immediate story consequence, Substitute escape hunt + Psychological Blackout Reset, EN/UZ parity, unit tests + live browser QA.
- **Milestone 2 — Evidence Linking & Deduction Engine:** Contradiction pairs, suspect hypotheses (`Trust | Suspicious | Quarantine`), and `InvestigationProfiler`.
- **Milestone 3 — Quarantine Consequences & Hidden Infection Simulation:** `InfectionDirector`, non-uniform `MimicSystem` tells, and `QuarantineSystem` innocent-loss vs missed-mimic branching.
- **Milestone 4 — Substitute 4-State Intelligence (`SubstituteAI`):** `PerceptionSystem` (vision cones, LOS raycasts, noise memory), `StealthSystem` (crouch, cover), `HuntDirector`, evidence tampering, and impersonation tells.
- **Milestone 5 — Five-Period Campaign & Adaptive DSLR Twist:** Full Periods 1–5 across Reception, 204/205/206, Faculty Office, Infinite Wing, and Attendance Hall, culminating in *Daniel standing behind Daniel*.
- **Milestone 6 — Three Meaningful Endings & Polish:** `EndingDirector` (*Departure*, *Replacement*, *Continuity*), full EN/UZ audit, performance verification (`>= 60 FPS`), and doc updates.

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

## Future Phases
- **Phase 2:** Finish `HOMEBREW_NO_AUTO_UPDATE=1 brew install --cask blender && npm run models:build && npm run models:optimize`, run live Nano Banana (`npm run assets:images`) & ElevenLabs (`npm run assets:audio`), and tune lighting/audio mix in-engine.
- **Phase 3:** Expand Acts II–V (Library, Teachers' Room, Gymnasium, Basement, Layer 5 Attendance Hall, Endings A/B/C) + optional Mobile touch layer in `InputController`.

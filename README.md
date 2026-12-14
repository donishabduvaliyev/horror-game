# THE LAST ATTENDANCE

> *Some schools close. Some are never dismissed.*

A desktop-first first-person psychological survival horror game built with **Three.js**, **TypeScript**, **Blender (`bpy`)**, **Nano Banana (`gemini-nano-banana-3`)**, and **ElevenLabs**.

## Documentation

- [GAME_DESIGN.md](docs/GAME_DESIGN.md) — Core loop, Inspection Camera mechanics, controls, pacing, and endings
- [STORY_BIBLE.md](docs/STORY_BIBLE.md) — Alderbrook Municipal School No. 14 mythology, The Substitute, and 5-act script
- [ART_DIRECTION.md](docs/ART_DIRECTION.md) — 1970s–90s concrete & terrazzo look, Layers 1–5 lighting, desktop WebGL budgets
- [ROOM_GRAPH.md](docs/ROOM_GRAPH.md) — Non-Euclidean RoomGraph, Spatial/Memory/Horror Directors, and persistence schema
- [ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) — Blender 3D pipeline, Nano Banana 2D/PBR generation, ElevenLabs voice/SFX & PA DSP
- [DEVELOPMENT_PROGRESS.md](docs/DEVELOPMENT_PROGRESS.md) — Milestone tracker and verification log

## Quick Start

```bash
npm install
npm run dev
```

## Build, Test & Asset Commands

```bash
npm run typecheck
npm run test:coverage
npm run build

# Blender 3D pipeline (outputs assets/raw/models -> public/assets/models)
npm run models:build
npm run models:optimize

# Offline dry-run validation for Nano Banana & ElevenLabs
node scripts/generate-images-nanobanana.mjs --dry-run
node scripts/generate-audio-elevenlabs.mjs --dry-run
```

Set `GEMINI_API_KEY` and `ELEVENLABS_API_KEY` in your shell environment before running live asset generation (`npm run assets:images`, `npm run assets:audio`).

# THE LAST ATTENDANCE — Asset Creation & Management Pipeline

> **Production Stack:** **Blender (`bpy`)** for all 3D models (`public/assets/models/*.glb`) · **Nano Banana (`gemini-nano-banana-3`)** for 2D archival photos, registers, and flat-lit PBR albedo textures (`public/assets/textures/`) · **ElevenLabs + `ffmpeg`** for voices, sound effects, and institutional PA intercom audio (`public/assets/audio/`).

---

## 1. Central Asset Registry (`assets/manifest.json`)

Every 3D model, 2D texture/document, and audio asset is declared in `assets/manifest.json` with:
- `id`, `category` (`models` | `images` | `audio`)
- `outputPath` (runtime path under `public/assets/`)
- `budget` (`maxTris`, `maxBytes`, `targetSize`)
- Generation metadata (`prompt`, `aspectRatio`, `voiceId`, `paFilter`, `durationSeconds`)

Validate all manifest budgets anytime with:
```bash
npm test -- tests/AssetManifest.test.ts
```

---

## 2. Blender 3D Modeling Pipeline (`blender/`)

### Enforced Game-Dev Best Practices
1. **Metric Scale & Orientation:** `1 Blender Unit = 1 meter`. All objects export glTF `+Y` up / `+Z` forward with `scale = (1, 1, 1)` applied (`bpy.ops.object.transform_apply(scale=True)`).
2. **Pivots:** Floor furniture & props use **bottom-center** origins (`z = 0` at floor contact); hinged doors use **hinge-edge** origin; **The Substitute** uses **feet-center** origin.
3. **Topology & Shading:** Clean `bmesh` geometry with micro-beveled hard edges (`6–10mm`) so flashlight and 4100K fluorescent specular highlights catch realistically, plus Blender 4+/5+-safe smooth shading.
4. **UVs & Materials:** Non-overlapping `UV0` unwrap on every mesh, glTF 2.0 `Principled BSDF` materials (`Base Color`, `Roughness`, `Metallic`, `Emission Color`).
5. **Rigging (`the_substitute.glb`):** Minimal `Armature` (`Root` → `Spine` → `Chest` → `Head`, `Arm.L` / `Arm.R`) with `IdleStillness` and `ChalkWrite` animation actions.

### Commands
```bash
# Build all 14 .glb models headlessly via Blender into assets/raw/models & public/assets/models
npm run models:build

# Optimize & compress raw .glb files (dedup, prune, Draco) and verify byte budgets
npm run models:optimize
```

---

## 3. Nano Banana 2D Art & Texture Pipeline (`gemini-nano-banana-3`)

### Setup & Authentication (No Keys in Code)
1. Install `gemini-api` CLI:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash
   ```
2. Configure key securely in OS keychain (or export `GEMINI_API_KEY` in shell):
   ```bash
   gemini-api configure --api-key "<YOUR_KEY>"
   gemini-api whoami
   ```

### Prompt Rules
- **PBR Surfaces (Walls, Terrazzo, Acoustic Ceiling, Chalkboard):** Always append `"orthographic top-down flat studio lighting, zero baked shadows, zero specular highlights, seamless tileable"` so Three.js real-time lights behave accurately.
- **Archival Class Photos (1968, 1979, 1988, 1994, 2026):** Include consistent institutional backdrop cues and place **The Substitute** unobtrusively at the far edge/rear row in period-consistent monochrome/color grain.

### Commands
```bash
# Zero-cost dry-run validation
node scripts/generate-images-nanobanana.mjs --dry-run

# Generate all images (or one asset by id)
npm run assets:images
node scripts/generate-images-nanobanana.mjs --only photo_class_1994
```

---

## 4. ElevenLabs Voice & Sound Design Pipeline + `ffmpeg` PA Bus

### Setup (No Keys in Code)
Export your ElevenLabs API key in your terminal session:
```bash
export ELEVENLABS_API_KEY="<YOUR_ELEVENLABS_KEY>"
```

### How Clips Are Generated (`scripts/generate-audio-elevenlabs.mjs`)
- **Voice (`eleven_v4`):** Calls `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` for PA roll-call announcements, Martin Halstead voicemail, and 1994 staff cassette recordings.
- **Sound Effects (`/v1/sound-generation`):** Generates rain on glass, night-drive wipers, 60Hz ballast hum, terrazzo footsteps, DSLR shutter + flash whine, chair scrapes, and PA chimes.
- **Institutional PA Filter (`paFilter: true`):** Automatically processes generated PA speech through local `ffmpeg`:
  ```text
  -af "highpass=f=300,lowpass=f=3200,acompressor=threshold=-18dB:ratio=4,aecho=0.8:0.7:45:0.25"
  ```

### Commands
```bash
# Zero-cost dry-run validation
node scripts/generate-audio-elevenlabs.mjs --dry-run

# Generate all audio assets (or one clip by id)
npm run assets:audio
node scripts/generate-audio-elevenlabs.mjs --only pa_final_bell_call
```

> **Immediate Playability:** Until you run `npm run assets:images` and `npm run assets:audio`, the runtime automatically uses crisp procedural Canvas2D PBR textures and Web Audio synthesis fallbacks with zero broken assets.

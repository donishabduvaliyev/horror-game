# Stage 1 — Inspection Report: The Substitute (`the_substitute_raw.glb`)

**Date:** 2026-12-17  
**Blender Version:** 5.3.0 (`BLENDER_EEVEE`)  
**Source File (Untouched):** [the_substitute_raw.glb](file:///Users/a1/Desktop/horror-game/assets/custom/the_substitute_raw.glb)  
**Source Size:** `51,481,996 bytes` (`49.10 MiB`)  
**SHA-256:** `43c83b0f693d7a4d6d433f26150ad59f67e2c76354...` *(verified read-only; never modified)*  
**Metrics Dump:** [stage1_metrics.json](file:///Users/a1/Desktop/horror-game/rigging_project/stage1_metrics.json)  
**Inspection Script:** [stage1_inspect.py](file:///Users/a1/Desktop/horror-game/rigging_project/stage1_inspect.py)

---

## 1. Scene Hierarchy & Rigging State
- **Existing Armatures:** `0` (`None` — model is **not** rigged).
- **Vertex Groups:** `0`.
- **Shape Keys:** `0`.
- **Object Tree:**
  - `Node_0` (`EMPTY`, scale `[1, 1, 1]`, location `[0, 0, 0]`)
    - `tripo_node_db9efaa8-9c1c-45e7-97f8-06426311dec2` (`MESH`)

---

## 2. Dimensions, Scale & Orientation
- **World Bounds:**
  - `X`: `[-0.1075, +0.1075]` (`0.2150 m` front-to-back thickness)
  - `Y`: `[-0.3821, +0.3821]` (`0.7641 m` full armspan)
  - `Z`: `[-0.5000, +0.5000]` (`1.0000 m` total height)
- **Pivot / Origin:** Centered at pelvis/waist (`Z = -0.50 m` at soles of bare feet, not grounded at `Z = 0`).
- **Orientation:** Character faces **`+X`** with arms spread along **`Y`** (`±Y`).
  - *Required normalization in Stage 2/3:* Rotate `-90°` around `Z` so front faces **`-Y`** (canonical Blender character front) and arms align with **`±X`** for symmetrical bone mirroring, shift soles to **`Z = 0.0`**, and scale uniformly to intended height.

---

## 3. Geometry & Topology Findings
- **Vertices:** `768,916`
- **Edges:** `2,259,178`
- **Faces / Triangles:** `1,490,452` pure triangles (`0` quads, `0` n-gons, `0` zero-area faces)
- **Loose Elements:** `0` loose vertices, `0` loose edges
- **Non-Manifold Elements:** `0` non-manifold edges, `0` non-manifold vertices
- **UV / Color Layers:** 1 UV layer (`UVMap`), `0` color attributes
- **CRITICAL TOPOLOGY FINDING — Tiled Mesh Islands & Open Boundary Seams:**
  - **Connected Mesh Islands:** **`190`** separate shell patches (e.g. horizontal/regional tiles of `13k–21k` verts).
  - **Boundary Edges:** **`47,000`** open boundary edges along those patch seams.
  - **Coincident Seam Vertices (`≤ 0.1 mm`):** **`23,722`** duplicate vertices sitting on top of one another at island boundaries.

---

## 4. Materials & Textures
Single PBR material `tripo_material_db9efaa8-9c1c-45e7-97f8-06426311dec2` with **3 packed `4096 × 4096` RGBA** maps:
1. `Image_1` (`sRGB`, packed) → `Principled BSDF.Base Color`
2. `Image_0` (`Non-Color`, packed) → `Separate Color` (metallic/roughness channels)
3. `Image_2` (`Non-Color`, packed) → `Normal Map`

Visual look preserved cleanly across skin, exposed ribcage, eyeless split-jaw face, bloodied fingers, open dark coat, and trousers.

---

## 5. Anatomical Identification (Metrics + Visual Inspection)
- **Head & Neck (`~78%–100%` Z):** Bald pale skull with deep vertical upper facial cleft/fissure (eyeless), gaping bloody lower jaw with jagged teeth and tongue, slender neck muscles blending smoothly into collarbeds.
- **Torso & Open Coat (`~30%–78%` Z):** Emaciated bare ribcage/abdomen visible through an open long dark coat with lapels, pockets, and a rear buttoned back-tab. Coat hem ends around **`~30%` Z** (mid-thigh).
- **Arms (`~35%–72%` Z, `±Y` span):** Natural **A-pose** angled cleanly downward (~40–45° from torso) with rolled coat sleeves exposing gaunt veined forearms; good shoulder/armpit clearance from torso.
- **Hands & Fingers (`~32%–48%` Z, verified visually in right & left close-ups):**
  - Both hands are **open and well-spread**, with **5 clearly separated, articulated-poseable digits per hand** (thick opposable thumb + 4 elongated curved clawed fingers: Index, Middle, Ring, Little).
  - **Minor artifact observed in `07_closeup_hand_left.png`:** One small hanging droplet/spur hangs beneath the left index claw tip (`tripo_node` tiny stray tip geometry).
- **Legs & Feet (`0%–45%` Z):** Trousers clearly separated down to ankles (`leg_gap_y_12_30pct_m = 0.0618` normalized units = `~6.2%` of total height), ending in bare 5-toed feet resting flat (`0%–5%` Z).

---

## 6. Suitability for Automatic Rigging (`ARMATURE_AUTO`)
**Verdict: NOT suitable directly on the raw GLB; SUITABLE as an initial pass ONLY AFTER Stage 2 Optimization + Stage 3 Manual Weight Cleanup.**

Why raw automatic rigging fails or degrades on the untouched mesh:
1. **Ultra-high triangle count (`1,490,452` tris):** Blender's Bone Heat (`ARMATURE_AUTO`) solver becomes slow/memory-bound and is prone to heat-diffusion failure on million-polygon raw AI scans.
2. **190 Disconnected Seam Islands (`47,000` boundary edges):** Because island border edges are unwelded (`23,722` coincident seam vertices), bone heat diffuses independently per patch and joint bends would **split visible cracks/tears along the 190 island seams** unless seam vertices are welded (`Merge by Distance` at minimal tolerance) or cleanly re-baked.
3. **Long Coat Hem (`30%–50%` Z):** The coat tails hang close to the thighs/pelvis (`9,692` vertices near the centerline across `25%–45%` Z); automatic weights will inevitably bind lower coat edges unevenly to `Thigh.L` / `Thigh.R` instead of balanced pelvis + thigh falloff unless painted/refined in Stage 3.
4. **Fingers & Claws:** The wide A-pose spread and clean 5-finger separation make finger rigging **very viable**, provided decimation/remesh in Stage 2 uses a careful vertex-preserving strategy around the fingers and face so finger gaps don't collapse.

---

## 7. Inspection Renders
- Front: [01_front.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/01_front.png)
- Right Side: [02_side_right.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/02_side_right.png)
- Three-Quarter: [03_three_quarter.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/03_three_quarter.png)
- Back: [04_back.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/04_back.png)
- Head Close-up: [05_closeup_head.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/05_closeup_head.png)
- Right Hand Close-up: [06_closeup_hand_right.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/06_closeup_hand_right.png)
- Left Hand Close-up: [07_closeup_hand_left.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/07_closeup_hand_left.png)
- Feet Close-up: [08_closeup_feet.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage1_inspect/08_closeup_feet.png)

---
**Stopped at end of Stage 1. Ready for Stage 2 (Optimize) upon your approval.**

# Stage 2 — Optimization Report: `Substitute_Deform`

**Blender File:** [substitute_stage2_optimized.blend](file:///Users/a1/Desktop/horror-game/rigging_project/substitute_stage2_optimized.blend) (`78.05 MB`, packed 4K PBR maps)  
**Script:** [stage2_optimize.py](file:///Users/a1/Desktop/horror-game/rigging_project/stage2_optimize.py)  
**Metrics:** [stage2_metrics.json](file:///Users/a1/Desktop/horror-game/rigging_project/stage2_metrics.json)

## 1. Non-Destructive Preservation & Normalization
- Original GLB ([the_substitute_raw.glb](file:///Users/a1/Desktop/horror-game/assets/custom/the_substitute_raw.glb)) was imported untouched and duplicated inside Blender:
  - `Substitute_Original_Ref` placed in `00_Original_Reference` (hidden from render/export after comparison).
  - `Substitute_Deform` placed in `01_Deform_Mesh`.
- Applied `rotation_mode = 'XYZ'` `-90°` Z rotation, `2.10 m` height scaling, and floor-grounded origin (`Z = 0.0` at soles, front `-Y`, left `+X`, right `-X`).
- Exact dimensions compared:
  - Original normalized: `1.6046 m (X) × 0.4516 m (Y) × 2.1000 m (Z)`
  - Optimized deform: `1.6046 m (X) × 0.4521 m (Y) × 2.0999 m (Z)`

## 2. Topology Repair & Two-Pass Protected Reduction
1. **Tripo UV-Patch Seam Welding:** Merged `23,899` coincident seam vertices (`dist = 0.00025 m`).
   - Result: `190` disconnected islands (`47,000` boundary edges) → **`1` continuous watertight manifold shell** (`0` boundary edges, `0` non-manifold edges, `0` non-manifold verts).
2. **Two-Pass Detail-Protected Collapse:**
   - *Pass 1 (Uniform `ratio = 0.10`):* Reduced `1,490,038` → `~149k` triangles evenly across torso, ribs, coat pockets, trousers, head, hands, and feet.
   - *Pass 2 (Weighted Collapse via `DetailProtect`, `factor = 0.35`):* Protected head/jaw/teeth (`1.0`), hands/fingers (`1.0`), bare feet/toes (`0.78`), clavicles/elbows (`0.68–0.70`), and coat hem/trousers (`0.45`) down to **`72,000` triangles** (`35,998` vertices — **95.17% reduction**).
   - Final manifold & degenerate check: **`0` loose vertices, `0` loose edges, `0` boundary edges, `0` non-manifold edges, `0` non-manifold vertices**.

## 3. Visual Verification vs Original
- [01_compare_front.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/01_compare_front.png)
- [02_compare_3q.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/02_compare_3q.png)
- [03_compare_side.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/03_compare_side.png)
- [04_compare_head.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/04_compare_head.png)
- [05_compare_hand_right.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/05_compare_hand_right.png)
- [06_compare_feet.png](file:///Users/a1/Desktop/horror-game/rigging_project/renders/stage2_optimize/06_compare_feet.png)

All facial teeth/cleft detail, gaunt ribs, coat silhouette, bare toes, and separated 5-fingered clawed hands match the original geometry and PBR shading without visible degradation.

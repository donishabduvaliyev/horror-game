# THE SUBSTITUTE — Stage 5 Rigging Delivery Report

**Status:** Rigging complete and verified through Stage 5 (Blender 5.3.0). Ready for user inspection before any cinematic animation work begins.  
**Original Raw Asset Status:** Untouched (`SHA-256: 43c83b0f693d7a4d6d433f26150ad59f67e2c49f5f3aaf6fffe8704f467bf889`).

---

## 1. Deliverables & File Sizes

| Artifact | Path | Size (Bytes) | Size (MiB) | Notes |
| --- | --- | ---: | ---: | --- |
| Original Raw GLB (preserved) | `/Users/a1/Desktop/horror-game/assets/custom/the_substitute_raw.glb` | 51,481,996 | 49.10 MiB | Unmodified reference source (`1,490,452` tris, `0` bones) |
| Delivered Blender Project | `/Users/a1/Desktop/horror-game/rigging_project/delivery/the_substitute_rigged.blend` | 78,798,263 | 75.15 MiB | Contains hidden `Substitute_Original_Ref`, deformed `Substitute_Deform`, and `SubstituteRig` (`52` bones) |
| Delivered Rigged GLB | `/Users/a1/Desktop/horror-game/rigging_project/delivery/the_substitute_rigged.glb` | 11,621,760 | 11.08 MiB | Y-up glTF 2.0, skinned mesh + `52`-bone armature, re-import verified |
| Delivery Front Preview | `/Users/a1/Desktop/horror-game/rigging_project/delivery/previews/01_front.png` | — | — | Rendered directly from re-imported `the_substitute_rigged.glb` |
| Delivery Side Preview | `/Users/a1/Desktop/horror-game/rigging_project/delivery/previews/02_side.png` | — | — | Rendered directly from re-imported `the_substitute_rigged.glb` |
| Delivery Three-Quarter Preview | `/Users/a1/Desktop/horror-game/rigging_project/delivery/previews/03_three_quarter.png` | — | — | Rendered directly from re-imported `the_substitute_rigged.glb` |

---

## 2. Geometry & Optimization Summary

- **Original Mesh (`Substitute_Original_Ref`):** `1,490,452` triangles, `768,916` vertices, `190` disconnected UV/mesh islands, rotated `+X` forward.
- **Stage 2 Optimized Deformation Mesh (`Substitute_Deform`):**
  - Normalized orientation to `-Y` forward, `±X` arms, ground plane `Z = 0`, standing height `2.10 m`.
  - Coincident UV seam vertices welded (`23,899` vertices merged), producing `1` continuous watertight manifold island (`0` boundary edges, `0` non-manifold edges/vertices).
  - Protected two-pass collapse decimation (preserving head, hands/claws, and feet detail) to **`72,000` triangles** and **`35,998` welded vertices**.
- **Stage 5 Re-Imported Rigged GLB (`the_substitute_rigged.glb`):**
  - **Triangles:** `72,000` (`1` mesh primitive `Substitute_Deform_Mesh`)
  - **Vertices:** `41,970` (after standard glTF UV/normal split on export)
  - **Bounding Dimensions:** `1.6046 m × 0.4521 m × 2.0999 m`
  - **Skinning Integrity:** `52` vertex groups, `0` unweighted vertices (`reimported_unweighted_vertices: 0`), max `4` bone influences per vertex.

---

## 3. Complete Bone Hierarchy (`52` Bones)

- `Pelvis`
  - `Spine`
    - `Chest`
      - `UpperChest`
        - `Clavicle.L`
          - `UpperArm.L`
            - `Forearm.L`
              - `Hand.L`
                - `Index_01.L`
                  - `Index_02.L`
                    - `Index_03.L`
                - `Middle_01.L`
                  - `Middle_02.L`
                    - `Middle_03.L`
                - `Pinky_01.L`
                  - `Pinky_02.L`
                    - `Pinky_03.L`
                - `Ring_01.L`
                  - `Ring_02.L`
                    - `Ring_03.L`
                - `Thumb_01.L`
                  - `Thumb_02.L`
                    - `Thumb_03.L`
        - `Clavicle.R`
          - `UpperArm.R`
            - `Forearm.R`
              - `Hand.R`
                - `Index_01.R`
                  - `Index_02.R`
                    - `Index_03.R`
                - `Middle_01.R`
                  - `Middle_02.R`
                    - `Middle_03.R`
                - `Pinky_01.R`
                  - `Pinky_02.R`
                    - `Pinky_03.R`
                - `Ring_01.R`
                  - `Ring_02.R`
                    - `Ring_03.R`
                - `Thumb_01.R`
                  - `Thumb_02.R`
                    - `Thumb_03.R`
        - `Neck`
          - `Head`
  - `Thigh.L`
    - `Shin.L`
      - `Foot.L`
        - `Toe.L`
  - `Thigh.R`
    - `Shin.R`
      - `Foot.R`
        - `Toe.R`

---

## 4. Stage 3 & Stage 4 Weight Refinement & Pose Test Results

### Weight Cleanup Applied (Stage 3)
- Bound `Substitute_Deform` to `SubstituteRig` using Automatic Weights (`ARMATURE_AUTO`), then cleaned cross-bleed in snapshotted batches:
  - **Capsule-distance coat/arm isolation:** removed `12,477` cross-bleed weight entries between the sleeves/arms and the coat/hips (`remaining_coat_arm_bleed: 0`).
  - **Left/right cross-side isolation:** removed `5,088` cross-side bleed weights.
  - **Finger cluster isolation & normalization:** verified `0` inter-finger bleed (`finger_bleed_zeroed: 0`), smoothed `Pelvis`/`Spine`/`Chest`, clamped to `4` influences per vertex, and normalized all vertex weights (`unweighted_vertices: 0`).

### Stage 4 Deformation Pose Previews (`/Users/a1/Desktop/horror-game/rigging_project/renders/stage4_poses/`)
1. `01_arms_raised.png`: Shoulders, sleeves, chest ribs, and coat sides track cleanly overhead; one minor crease appears at the outer right coat-pocket corner under an extreme 180° overhead raise.
2. `02_arms_crossed.png`: Clean shoulder/elbow/wrist fold across the chest without coat or torso tearing.
3. `03a_head_left.png` / `03b_head_right.png` & `04_head_tilted.png`: Natural neck/jaw/collar twist and tilt without coat lapel clipping.
4. `05_elbows_bent.png`: Clean forearm bend and biceps/elbow volume preservation.
5. `06_fingers_curled.png`: Clean 5-finger curl and thumb opposition with zero adjacent-finger pulling.
6. `07_arm_reaching_forward.png` & `08_arm_reaching_shoulder.png`: Clean clavicle protraction, shoulder rotation, and clawed hand extension forward and toward a shoulder grab target.

---

## 5. Known Problems & Limitations

1. **Extreme 180° Overhead Arm Raise Crease:** At full 180° overhead arm elevation (`01_arms_raised.png`), the right coat-pocket corner shows a small pinch/crease where the rigid pocket edge borders the upper hip/arm boundary. Normal horror locomotion, idle, pointing, and shoulder-grab reaches stay well below 180° and deform cleanly.
2. **Rigid Sculpted Open Jaw (No Jaw Bone):** The vertical head split and elongated open mouth are sculpted as a single merged head geometry; no separate `Jaw` bone or blendshape was carved so as to preserve the original sculpt intact. Head animation relies on `Neck`/`Head` tilts, shakes, and body posture unless a jaw split is explicitly requested later.
3. **Coat Skirt Weighted to Pelvis/Thighs (No Cloth Simulation):** The coat tails are static skinned geometry attached to pelvis/thigh weights rather than dynamic physics/cloth bones; deep crouch or extreme high-kick poses can stretch lower coat hem folds.
4. **Packed 4K Textures:** The original character uses three `4096 × 4096` packed textures (`Image_0`, `Image_1`, `Image_2`). The exported `the_substitute_rigged.glb` is `11.08 MiB` (mostly geometry + packed textures); for final web delivery, texture downscaling to `2048 × 2048` / KTX2 compression can be considered when integrating into the game build.
5. **Custom Bone Display Helper on Blender GLB Re-Import:** When re-importing `the_substitute_rigged.glb` into Blender, Blender's glTF importer creates an `Icosphere` bone-shape helper object (`42` vertices) assigned to `pose.bone.custom_shape`. It is not exported as character mesh geometry (the GLB itself contains exactly `1` primitive `Substitute_Deform_Mesh`).

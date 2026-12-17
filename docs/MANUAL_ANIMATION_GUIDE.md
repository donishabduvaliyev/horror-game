# THE SUBSTITUTE — Manual & Mixamo Animation Guide (Blender → Three.js)

If you want to hand-animate custom horror behaviors or drop free Mixamo / Cascadeur mocap clips onto The Substitute without writing Python keyframes, follow this guide.

Everything targets **[the_substitute_animated.blend](file:///Users/a1/Desktop/horror-game/rigging_project/delivery/the_substitute_animated.blend)**, keeping **[the_substitute_raw.glb](file:///Users/a1/Desktop/horror-game/assets/custom/the_substitute_raw.glb)** untouched.

---

## 1. Rig Overview (`SubstituteRig` — 52 Bones)

Open **`rigging_project/delivery/the_substitute_animated.blend`** in Blender.

| Region | Bone Names | Notes |
|---|---|---|
| **Root & Torso** | `Pelvis`, `Spine`, `Chest`, `UpperChest`, `Neck`, `Head` | Always move height/hip sway on **`Pelvis`** (location + rotation), never move Armature object itself. |
| **Arms** | `Clavicle.L/.R`, `UpperArm.L/.R`, `Forearm.L/.R`, `Hand.L/.R` | Use Clavicles together with UpperArms for creepy reaching/lunge silhouettes. |
| **Legs** | `Thigh.L/.R`, `Shin.L/.R`, `Foot.L/.R`, `Toe.L/.R` | Model faces **`-Y` in Blender** (`+Z` in glTF); forward step swings legs toward `-Y`. |
| **Fingers (30)** | `Thumb/Index/Middle/Ring/Pinky _01.._03 .L/.R` | Pose individually or select a chain (`L`) and curl around local axis for claw gripping. |

> **Critical Rule:** Never rename `SubstituteRig`, `Substitute_Deform`, or any of the 7 exported NLA track / Action names below.

---

## 2. Exact Action Naming Contract (Required by `SubstituteEntity.ts`)

[SubstituteEntity.ts](file:///Users/a1/Desktop/horror-game/src/world/SubstituteEntity.ts) matches animation clips by regex. Keep these exact Action names inside the **NLA Editor**:

| Action Name | Game Behavior | Loop Setting in Engine | Suggested Length (@ 60 fps) |
|---|---|---|---|
| `IdleStillness` | Ambient standing / subtle rib breathing | `LoopRepeat` | `180` frames (`3.0s`) |
| `HallucinationStare` | Distant corridor stare + beckoning claw + head twitch | `LoopRepeat` | `150` frames (`2.5s`) |
| `DoorwayPeek` | Leaning out from doorway edge then recoiling | `LoopOnce` (clamped) | `108` frames (`1.8s`) |
| `PredatorStalk` | Classroom 204 Escape Hunt pursuit stride | `LoopRepeat` | `48` frames (`0.80s`) |
| `CorridorLunge` | Fast hallucination charge in corridors | `LoopRepeat` | `36` frames (`0.60s`) |
| `ShoulderGrabReach` | Looming behind player reaching onto shoulder | `LoopOnce` (clamped) | `60` frames (`1.0s`) |
| `ShoulderGrabScream` | Close-up whiplash scream & both claws raking forward | `LoopOnce` (clamped) | `72` frames (`1.2s`) |

---

## 3. Method A — Fastest Pro Look: Mixamo / Mocap Retargeting

1. **Download an FBX from Mixamo / Mocap Library:**
   - Choose creepy animations like *Zombie Walk*, *Zombie Run*, *Mutant Breathing Idle*, *Zombie Scream*, or *Stalking*.
   - Export as **FBX Binary**, **60 fps**, **With Skin** (or *Without Skin* skeleton only) and check **In Place** for walks/runs so Three.js controls world translation cleanly.
2. **Import into Blender alongside `SubstituteRig`:**
   - `File → Import → FBX (.fbx)`. Put the Mixamo armature at the origin `(0, 0, 0)` facing `-Y`.
3. **Retarget onto `SubstituteRig`:**
   - **Recommended free Blender add-on:** *Rokoko Studio Live* (`Retargeting` tab — click `Build Bone List`, map `Pelvis/Hips`, `Spine..Head`, `UpperArm..Hand`, `Thigh..Foot`, check *Auto Scale*, click **Retarget Animation**).
   - **Or manual bone constraints:** Add `Copy Rotation` constraints (`World Space` or offset) from Mixamo bones to `SubstituteRig`, then `Pose → Animation → Bake Action` (`Visual Keying` + `Clear Constraints`, `Step: 1`).
4. **Exaggerate for Body Horror:**
   - Once baked onto `SubstituteRig`, enable **Graph Editor** (`Shift+F6`), select `Neck` and `Head` Z/Y rotation curves, add an eerie `20°–35°` tilt offset, and curl `Thumb..Pinky` bones deeper into claws.

---

## 4. Method B — Hand Keyframing Smooth Horror Motion in Blender

To avoid stiff stop-and-start "slideshow" motion:

1. Switch to the **Animation** workspace (`Output Properties → Frame Rate: 60 fps`).
2. Select `SubstituteRig` → press **`Ctrl+Tab`** to enter **Pose Mode**.
3. Turn on **Auto Keying** (the round record dot on the Timeline header).
4. **Block Key Poses on Overlapping Frames (Don't stack all bones at the same frame!):**
   - For a walk cycle (`48f` loop): set **Contact (`f1`, `f25`)**, **Down (`f7`, `f31`)**, **Passing (`f13`, `f37`)**, and **Up (`f19`, `f43`)**, copying `f1` cleanly to `f49` (`Ctrl+C`, then `Ctrl+Shift+V` on `f25` for opposite stride!).
   - **Overlapping Action trick:** Shift `UpperChest`, `Head`, and `Hand` keyframes **3–5 frames later** in the Graph Editor (`G → X → 4`) so the torso and head trail hips like heavy, unnatural weight.
5. **Fix Jerky Tangents in Graph Editor:**
   - Press `A` to select all keyframes → `Key → Handle Type → Automatic` (`V → A`) or `Interpolation Mode → Bezier` (`T → B`) instead of `Auto Clamped` when you want continuous velocity through loops!
   - For seamless looping clips (`IdleStillness`, `PredatorStalk`, `CorridorLunge`, `HallucinationStare`), ensure frame `1` and frame `N+1` match identically, or add a **`Cycles`** F-Curve modifier (`Shift+E → Make Cyclic`) before baking.
6. **Push the Action to an NLA Track:**
   - Open **Dope Sheet → Action Editor**, name the clip (e.g., `PredatorStalk`), and click **`Push Down`** (the double-arrow icon) so it becomes a named **NLA Track**. Unmute all 7 tracks!

---

## 5. Exporting Back into the Game (1-Click Checklist)

1. In the **Outliner**, select **ONLY `SubstituteRig`** and **`Substitute_Deform`** (hide `Substitute_Original_Ref`).
2. Go to **`File → Export → glTF 2.0 (.glb/.gltf)`**:
   - **Format:** `glTF Binary (.glb)`
   - **Include:** Check **`Selected Objects`**
   - **Transform:** Check **`+Y Up`**
   - **Data → Armature / Animation:**
     - Check **`Export Deformation Bones Only`** (optional) and **`Animation`**
     - **Animation Mode:** **`NLA Tracks`**
     - Check **`Bake All Objects Animations`** (`Sampling Rate: 1` or `2` frames)
   - Keep **Draco Compression OFF** on `the_substitute.glb` (or ensure morph targets `JawOpen` / `ScreamSplit` remain intact and `maxBytes` in `assets/manifest.json` fits).
3. Save directly to:
   ```text
   /Users/a1/Desktop/horror-game/public/assets/models/the_substitute.glb
   ```
4. Verify in terminal before launching:
   ```bash
   npm test && npm run build
   ```

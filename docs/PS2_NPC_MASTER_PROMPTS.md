# THE LAST ATTENDANCE — PS2 / GTA:SA Horror NPC Master 3D Generation Prompt Pack

Use these prompts with **Meshy**, **Tripo3D**, **Rodin**, **Hyper3D**, or **Gemini/Flow concept sheets → 3D** whenever you want to generate custom external PS2-era character GLBs and drop them into *The Last Attendance* without altering the realistic school architecture.

---

## 1. Global Style Anchor (Paste Before Every Character Prompt)

> **Core Style Prefix:**
> *"PlayStation 2 RenderWare-era 2004 low-poly 3D horror character model, inspired by GTA San Andreas, Manhunt, and Silent Hill 2. Angular faceted low-poly silhouette (1,500–2,800 triangles), chiseled jawline, sunken orbital eye sockets, chunky mitered hands with fused finger blocks, crisp boxy blazer lapels and shirt collar modeled directly into the torso. Painted 512x512 pixelated diffuse texture with baked vertical ambient occlusion, harsh under-eye dark bags, muted desaturated 1994 school palette, completely matte roughness, zero glossy PBR skin, strict symmetrical A-pose, full body head-to-toe on neutral gray background."*

> **Negative Prompt (Paste into Negative / Exclude Field):**
> *"smooth subdivision surfaces, stacked spheres, Pixar clay style, anime eyes, stylized Chibi, photorealistic pores, wet subsurface scattering, shiny plastic specular highlights, fantasy armor, modern streetwear, ripped zombie gore, broken limbs, blood splatters everywhere, floating props, asymmetrical pose"*

---

## 2. Period 1 — Classroom 204 Character Prompts

### A. Oliver Hayes (`stu_204_oliver`) — *Seat 1 (The Mimic)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old boy in a faded slate-blue Alderbrook Academy blazer (#293242), off-white collared shirt, dark striped tie, and dark charcoal pleated trousers. Messy dark brown parted bangs (#2a221d), pale slightly gray-tinted skin, unusually stiff posture, heavy dark hollows around unfocused pinpoint eyes, faintly unsettling neutral mouth expression that looks just slightly "too symmetrical". Clean low-poly loafing shoes.

### B. Maya Alvarez (`stu_204_maya`) — *Seat 2 (Restless Friend)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old Latina girl in an oversized dark navy Alderbrook school blazer (#1e2738), crisp collared blouse, charcoal pleated skirt/trousers, shoulder-length jet-black hair (#161414) sculpted as angular PS2 hair shells, warm tan skin, tired dark under-eye circles, alert slightly worried brow.

### C. Thomas Bennett (`stu_204_thomas`) — *Seat 3 (Skeptical Back Row)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old tall lanky teen in an unbuttoned forest-olive school cardigan-blazer (#2c342b), loosened collar tie, dark khaki trousers, short cropped sandy-brown boxy haircut (#5c4430), gaunt cheekbones, skeptical squinted PS2 eyes, slightly hunched shoulders.

### D. Evelyn Chen (`stu_204_evelyn`) — *Seat 4 (Observant Classmate)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old East Asian girl in a neat burgundy-brown Alderbrook sweater-blazer (#3d262b), crisp white collar, dark pleated trousers, straight black chin-length bob haircut (#121216) framing an angular PS2 jawline, sharp focused eyes, composed expression.

### E. Caleb Dawson (`stu_204_caleb`) — *Seat 5 (Anxious Back Corner)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old boy in a Rumpled slate-charcoal school blazer (#2c2d31), crooked loosened tie, messy light-brown spiky PS2 hair shell (#4a392a), flushed pale skin, wide nervous under-eye shadows, bitten lip texture detail.

### F. Hannah Ellis (`stu_204_hannah`) — *Seat 6 (Quiet Front-Right)*
> **Prompt:**
> *[Global Style Prefix]* — 16-year-old girl in a muted plum-gray Alderbrook uniform cardigan (#382e3b), white Peter Pan shirt collar, dark trousers, tied-back auburn low-poly ponytail (#6e3824), soft muted freckles painted subtly onto pixel face atlas, downcast cautious gaze.

### G. Mr. Arthur Vance (`tch_204_vance`) — *Homeroom 204 Teacher*
> **Prompt:**
> *[Global Style Prefix]* — Exhausted 54-year-old male high school teacher, taller gaunt frame, worn tweed oatmeal-brown jacket (#483d32) over muted cream shirt and dark wool trousers, thinning combed-back iron-gray hair (#5d5b58) showing high forehead, thin black rectangular wire-frame glasses with visible sunken weary eyes behind the frames, stern tired expression, angular leather dress shoes.

---

## 3. Drop-In Replacement Workflow (Blender → Game)

When you export a custom GLB from Meshy / Tripo3D / Rodin:

1. **Preserve the Existing Rig & Actions:**
   - Open `rigging_project/build_npcs.py` or import `public/assets/models/npc_student.glb` (or `npc_teacher.glb`) into Blender so you already have the exact 17-bone `Armature` (`Pelvis`, `Spine`, `Chest`, `Neck`, `Head`, `UpperArm.L/R`, `Forearm.L/R`, `Hand.L/R`, `Thigh.L/R`, `Shin.L/R`, `Foot.L/R`) and all NLA animation tracks (`SeatedWrite`, `SeatedPageTurn`, `SeatedLookAround`, `SeatedFidget`, `SeatedLookAtPlayer`, `SeatedMimicStare`, or `TeacherIdle`, `TeacherWalk`, `TeacherChalkWrite`, `TeacherLookAtPlayer`).
2. **Match Facing & Scale:**
   - Orient the new mesh to face **`-Y` in Blender** (`+Z` in glTF) with feet resting at `z = 0.0` and height matching `~1.62m` (student) or `~1.82m` (teacher).
   - Apply transforms (`Ctrl+A → All Transforms`).
3. **Preserve Material Slot Naming (Optional Tinting):**
   - Name material slots using keywords `Skin`, `Hair`, `Blazer` / `Cardigan`, `Shirt`, and `Trousers` if you want `NpcEntity.ts` to recolor one base rig per student, OR bake individual per-character textures into separate GLBs if giving each student a unique silhouette.
4. **Enforce Crisp PS2 Texture Filtering & Poly Budget:**
   - Set Image Texture interpolation to **`Closest`**, keep Roughness **`0.88–0.96`**, verify triangle count is **`<= 3,200`** (`Mesh → Clean Up → Decimate` planar/collapse if needed), bind to the 17-bone armature, and export Draco GLB (`Y+ Up`, `NLA_TRACKS`) to:
     - `public/assets/models/npc_student.glb`
     - `public/assets/models/npc_teacher.glb`
5. **Verify Before Launching:**
   ```bash
   npm test && npm run build
   ```

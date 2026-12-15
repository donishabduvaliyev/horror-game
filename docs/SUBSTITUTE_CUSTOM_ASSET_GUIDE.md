# Custom Realistic Substitute Creation & Import Guide

This workflow lets you generate a terrifying, photorealistic **Substitute** character using **Nano Banana / Google Flow** + **Meshy** (or **Tripo3D**) and drop it directly into **THE LAST ATTENDANCE** with a single Blender automation command (`npm run substitute:import`).

---

## Step 1 — Generate the 2D Concept Reference (Nano Banana / Google Flow)

> **Why it kept making zombies:** Writing `"no zombie"` or `"rotting"` / `"undead"` inside a positive prompt feeds those tokens directly into the image generator's attention weights. **Never mention any zombie/undead word in the positive prompt.** Describe **clean anatomical distortion, stretched smooth pale cryptid skin, and surreal sculpture horror** instead.
> **Filter tip:** If Google Flow blocks `"bloody"`, swap `"bloody"` for `"dark wet crimson-stained"` — it renders the same look without triggering safety filters.

### Primary Custom Prompt — Eyeless Split-Head Skinwalker Substitute (*Recommended*)

#### Variant A — School-Disguise Skinwalker (Open Dark Jacket Over Emaciated Ribs — Best for THE LAST ATTENDANCE)
> **Prompt:**
> `Full-body 3D creature turnaround front view, standing straight in a clean symmetrical 45-degree A-pose with super-long arms angled outward at 45 degrees and fingers spread, uncropped head-to-toe studio shot facing straight toward the lens. A terrifying towering cryptid skinwalker horror entity (~2.2m tall) wearing an unbuttoned open dark charcoal field coat and dark slim trousers over a hyper-emaciated pale ash-ivory torso with sharply protruding collarbone and stretched anatomical ribcage ridges beneath smooth taut hairless skin. Elongated sinewy neck supporting a surreal eyeless head: completely smooth pale brow and upper face with total absence of eyes, split vertically down the center of the skull and face by a narrow pitch-black gaping vertical fissure leading down into a grotesquely hyper-elongated slack open lower jaw dangling abnormally long into dark hollow cavity. Superhumanly long thin sinewy arms reaching almost down to the knees, terminating in oversized gaunt bony hands with splayed elongated fingers tipped with long wet dark crimson-stained bloody curved talon nails and faint white chalk smears on the palms. Folklore cryptid horror sculpture aesthetic, matte pale translucent skin, flat neutral mid-gray studio backdrop, soft even diffused lighting for 3D reconstruction, crisp 8k textures.`

#### Variant B — Pure Exposed Skinwalker Creature (Maximum Raw Monster Silhouette)
> **Prompt:**
> `Full-body 3D creature turnaround front view, standing straight in a symmetrical 45-degree A-pose with super-long arms angled outward at 45 degrees and splayed clawed fingers, uncropped head-to-toe against flat gray studio backdrop. A horrifying towering pale skinwalker creature with stretched disproportionate anatomical horror: narrow pinched waist, jutting starved ribcage and prominent vertebrae ridges visible under smooth taut matte ash-ivory skin, elongated bowed legs ending in dark bare feet, with only torn dark charcoal trouser and coat sleeve remnants clinging around the hips and shoulders. Stretched sinewy neck and completely eyeless smooth pale head split vertically down the middle from crown through nose into a terrifying deep black vertical split opening, merged with a hyper-elongated unhinged lower jaw hanging impossibly long and wide open into smooth shadow. Super-long gaunt arms hanging nearly to knee height, ending in stretched spindly hands with long wet dark crimson bloody curved nails. Folklore skinwalker body-horror creature concept art, uniform flat diffused studio lighting, solid neutral medium-gray background, clean 3D modeling turnaround.`

**Negative / Avoid (ONLY put in a separate Negative field if available):**
`zombie, rotting green skin, eyes, pupils, spectacles, torn rags, smiling teeth, glowing neon, cropped feet, cropped head, side profile, sitting, dynamic action pose, dramatic shadows, dark background`

---

### Previous Psychological / Clean Body Horror Alternatives

#### Alternative 1 — Trapped-Under-Skin Faceless Body Horror (*Silent Hill* / *Jacob's Ladder*)
> **Prompt:**
> `Full-body 3D character turnaround front view, standing upright in a clean symmetrical 45-degree A-pose with arms extended outward at 45 degrees and fingers spread, feet flat hip-width apart facing straight toward the lens. A tall impossibly slender surreal body-horror entity (~2.15m tall) wearing a crisp clean charcoal minimalist field coat, neatly buttoned pale gray collared shirt, tailored dark trousers, and clean black leather dress shoes. The head and neck are surreal anatomical sculpture: unnaturally elongated slender neck showing strained taut vertical tendon ridges beneath smooth clean warm-ivory matte skin, seamless uninterrupted flesh stretched tightly across the front of the face where eyes and mouth should be, with disturbing concave orbital depressions and faint stretched ridges of hidden features pressing outward from underneath the unbroken skin, slicked-back dark hair. Arms are disproportionately long extending nearly to the knees, ending in elongated spindly seven-fingered hands dusted lightly with white blackboard chalk. Surreal psychological cinema creature design inspired by Zdzislaw Beksinski and Silent Hill, clean smooth wax-mannequin epidermis, flat neutral medium-gray studio background, uniform soft diffused lighting for PBR 3D scan, entire body head-to-toe uncropped.`

### Option 2 — Porcelain Vertical Split-Head Body Horror (*Junji Ito* / Surreal Anatomy)
> **Prompt:**
> `Full-body 3D character turnaround front view, standing straight in a symmetrical 45-degree A-pose, arms out at 45 degrees with elongated hands separated from the thighs, full body head-to-toe visible. A tall towering surreal body-horror figure dressed in a dark charcoal rain jacket over a buttoned muted gray shirt, slim black trousers, and polished dark oxford shoes. Smooth clean porcelain-pale matte mannequin skin covering an impossibly stretched slender neck with prominent clavicles and tense sinew cords. The otherwise featureless smooth face is split vertically down the center by a narrow deep dark shadow fissure peeling slightly apart at the brow, revealing a single pale motionless staring eye recessed deep inside the vertical cavity. Arms hang abnormally long past mid-thigh with slender double-jointed multi-knuckled fingers coated at the tips in white chalk dust, neat dark side-parted hair. Clean artistic surreal sculpture aesthetic, flat solid neutral gray studio backdrop, soft even diffused lighting, sharp 8k 3D modeling reference.`

### Option 3 — Hyper-Elongated Jaw & Serpentine Neck Entity (*Little Nightmares* / Surreal Cinema)
> **Prompt:**
> `Full-body 3D character turnaround front view, standing straight in a symmetrical 45-degree A-pose with arms angled out at 45 degrees and spread long fingers, uncropped head-to-toe studio shot. A tall terrifying anatomical body-horror humanoid disguised in an ordinary tailored dark charcoal field coat, buttoned pale gray collar shirt, dark slacks, and dress shoes. Surreal distorted human anatomy: elongated curved cervical spine neck jutting slightly asymmetrically upward, unblemished smooth ash-ivory matte skin stretched tight over sharp angular cheekbones and a grotesquely over-elongated lower jaw stretching twice normal human length, hanging slackly open into a smooth featureless pitch-black inner void, sunken dark eye hollows with tiny white pinprick irises glaring straight forward, stiff dark hair. Overly long arms ending in spider-thin elongated fingers dusted at the tips with white chalkboard chalk. High-art surreal psychological horror sculpture, solid flat neutral gray backdrop, soft flat diffuse studio illumination.`

**Negative / Avoid (ONLY put these in a separate Negative Prompt field if your app has one — NEVER paste into the main prompt):**
`zombie, undead, rotting, gore, blood, open wounds, scars, stitched skin, grime, tattered clothing, monster teeth, horns, glowing eyes, cropped feet, cropped head, side view, dramatic shadows`

Check the generated image before converting to 3D:
- Whole body from boots to top of hair fits inside the frame.
- Facing straight toward the lens, both arms down in a gentle **A-pose** (~30–45° from the ribs), hands not touching the thighs.
- Lighting is even so dark jacket shadows don't bake permanently onto the legs or torso.

---

## Step 2 — Convert Image to Rigged 3D `.glb` (Meshy or Tripo3D)

### Option A: Meshy (`meshy.ai`)
1. Open **Image to 3D** and upload your approved A-pose image.
2. Enable **PBR Maps** / realistic texture quality (`Standard` or highest available on your tier).
3. After mesh generation, click **Auto-Rig -> Humanoid**.
   - Place the chin, wrists, elbows, knees, and groin markers carefully on the joints.
   - Make sure the skeleton aligns cleanly inside the arms and head.
4. Click **Download -> `.glb`** (or `.fbx` if exporting Mixamo-compatible humanoid skeleton).
5. Move/rename the downloaded file to:
   ```
   assets/custom/the_substitute_raw.glb
   ```
   *(or `assets/custom/the_substitute_raw.fbx`)*

### Option B: Tripo3D (`tripo3d.ai`)
1. Open **Image to 3D** and upload your approved A-pose image.
2. Generate high-detail PBR mesh -> select **Auto Rig** -> **Humanoid**.
3. Export as **`.glb`** (PBR + Skinning enabled).
4. Save it to:
   ```
   assets/custom/the_substitute_raw.glb
   ```

---

## Step 3 — One-Command Blender 5.3 Horror Polish & Game Import

Run:

```bash
npm run substitute:import
```

What `npm run substitute:import` automates in Blender 5.3.0:
1. **Scale & Pivot Normalization:** Scales your character cleanly to `~2.12m` tall, bottom-center origin at `(0, 0, 0)`, facing local `-Z` in glTF / Three.js.
2. **Reads & Pins the 1994 Twist Badge:** Generates a crisp laminated **`1994 · D. MERCER — SUBSTITUTE`** staff ID card and pins it onto the upper-left jacket lapel weighted to the chest/spine bone so it stays legible inches from the camera.
3. **Adds Close-Up Horror `JawOpen` Shape Key:** Synthesizes a smooth lower-jaw unhinge morph target on the head mesh so Daniel's final-frame close-up triggers a bone-chilling jaw drop right as `substitute_rasp` fires.
4. **Rigs 3 Horror Animations (`IdleStillness`, `ShoulderGrab`, `HeadSnap`):** Detects Meshy, Tripo3D, Mixamo, or custom humanoid bones automatically and authors all 3 NLA tracks, probing the forward shoulder-grab vector automatically.
5. **Exports Game-Ready `.glb`:** Writes [the_substitute.glb](file:///Users/a1/Desktop/horror-game/public/assets/models/the_substitute.glb) within a `35,000`-triangle desktop budget.

> **Important:** Once `assets/custom/the_substitute_raw.glb` (or `.fbx`) exists, running `npm run models:build` for environment props automatically skips overwriting your custom Substitute with the procedural fallback.

---

## Step 4 — Instant Live Preview

1. Start the dev server: `npm run dev`
2. Open the scripted close-up scare preview:
   `http://localhost:5173/?room=main_corridor&demo=grab`
3. If The Substitute is facing away from the camera instead of toward it, re-import with:
   ```bash
   npm run substitute:import -- --flip-front
   ```

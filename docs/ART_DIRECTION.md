# THE LAST ATTENDANCE — Art Direction & Desktop WebGL Standards

> **Aesthetic Anchor:** *The Exit 8* crisp institutional clarity + *Silent Hill 2* weathered concrete melancholy + *P.T.* oppressive domestic/architectural stillness.

---

## 1. Visual Identity: 1970s–90s Municipal Concrete & Terrazzo

- **Color Palette (Act I / Layer 1):**
  - Walls: Faded institutional sage (`#7e8c7f`) upper plaster / muted putty cinderblock (`#9a9789`) lower wainscot, matte `roughness ~ 0.85`.
  - Floors: Speckled gray-cream terrazzo (`#8c8a84`) with subtle semi-gloss polish (`roughness ~ 0.38`) that catches fluorescent pools and flashlight cones.
  - Trim & Doors: Scuffed warm-gray steel frames (`#4f5459`), aged oak veneer doors (`#6e5038`), dulled brass levers.
  - Lighting Contrast: Warm 2800K tungsten desk lamp in Daniel's apartment vs. cold 4100K/4800K fluorescent tubes in Alderbrook No. 14 (`#dce9ee` / `#c8dce0`).

---

## 2. Five Architectural Layers — Lighting & Decay Progression

| Layer | Name | Lighting & Fog (`FogExp2`) | Architectural & Material Shifts |
| :--- | :--- | :--- | :--- |
| **1** | **The Ordinary School** | Steady 4100K fluorescents, clean shadow pools, light haze (`density: 0.018`) | Standard 20-desk layout, intact clocks, legible signage |
| **2** | **The Repetition** | Intermittent single-tube 60Hz flicker, deeper corridor falloff (`0.032`) | Duplicate corridor bays, swapped locker counts, clocks drifting |
| **3** | **The Distortion** | Sickly sodium/cyan split lighting, heavier fog (`0.048`), rain-wrong windows | Chairs turned toward walls, impossible door destinations, 21st desk appears |
| **4** | **The Forgotten School** | Warm amber archival tungsten pockets inside dead cold wings (`0.055`) | Decades collide (1968 chalkboards inside 1994 frames), archival props preserve |
| **5** | **The Attendance Hall** | Vast overhead grid fading into pitch void (`0.025` over huge scale) | Endless repeating desk rows, towering slate blackboard, solitary bell |

---

## 3. Desktop-First WebGL 2 Rendering & Performance Budget

| Metric | Desktop / Laptop Target | Notes |
| :--- | :--- | :--- |
| Renderer | WebGL 2, `ACESFilmicToneMapping`, `PCFSoftShadowMap` | Exposure `1.05`, `SRGBColorSpace` output |
| Pixel Ratio | `Math.min(window.devicePixelRatio, 2)` | Sharp text & architectural edges on Retina laptops |
| Draw Calls | **≤ 150** per frame | Use `THREE.InstancedMesh` for student desks, chairs, and ceiling tiles |
| Visible Triangles | **≤ 400,000** per frame | Modular beveled Blender meshes (`~300–1,800` tris/prop; Substitute `~4,500` tris) |
| Texture VRAM | **≤ 256 MB** total | 1024–2048px desktop textures; sRGB base color + linear ORM/Normal |
| Dynamic Shadow Casters | **1–2** max per active scene | Flashlight spotlight (`1024x1024` shadow map) + optional key lamp |

### Camera Viewfinder Discipline
- **Never** keep the whole screen permanently muddy, blurry, or covered in heavy VHS scanlines.
- Outside the viewfinder, the world looks disturbingly *real and sharp*.
- Subtle film grain, 16:9 optical crop marks, ISO/shutter readout, and slight chromatic aberration appear **only** while raising the DSLR (`Right-Click` / `C`) or inspecting captured photographs.

---

## 4. PBR Texture Hygiene

1. **No Baked Shadows in Albedo:** All Nano Banana surface prompts explicitly specify *"flat neutral overcast lighting, orthographic top-down, zero baked shadows, zero specular highlights, seamless tileable."*
2. **Color Space:** Base color maps load as `THREE.SRGBColorSpace`; Normal, Roughness, Metalness, and AO maps stay `THREE.NoColorSpace` (linear).
3. **ORM Channel Packing:** `R = Ambient Occlusion`, `G = Roughness`, `B = Metalness`.

---

## 5. Audio Design Direction

- **Apartment (Act I Start):** Soft city rain against glass, quiet fridge hum, tactile key clink, phone vibration.
- **School Layers 1–2:** 60Hz fluorescent ballast buzz (spatialized to active fixtures), dry rubber-sole footsteps on terrazzo, gentle rain muffled behind cinderblock.
- **DSLR Camera:** Crisp mechanical mirror slap + quiet high-pitched flash capacitor recharge whine.
- **PA Intercom:** 300Hz–3.2kHz bandpass compression + institutional hallway tail reverb (`aecho`) so voices sound undeniably trapped inside real ceiling speakers.
- **Silence Rule:** At least 40% of active exploration time carries only faint room tone—no continuous horror drone pad.

# 02 — Seamless Hub Map, Lighting, Glass Reflection & Rigging Systems

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact floorplan, `BoxCollider` bounds, prop/interactable placements, player/AI/camera coordinates, lighting mood matrix, `GlassReflectionController` math, DSLR dual-render pipeline, and 31-joint NPC retargeting/pose/prop recipes for `src/world/rooms/nightShiftHubRoom.ts`, `src/nightshift/GlassReflectionController.ts`, `src/nightshift/VisitorBehaviorController.ts`, and `src/nightshift/HalcyonFlareViewmodel.ts`. Amend this document **before** moving walls or changing light constants in `src/`.

---

## 1. Exact Floorplan (`night_shift_hub`, `15.6m × 14.4m`)

- **Bounds:** `x ∈ [-7.8, +7.8]`, `z ∈ [-6.8, +7.6]`.
- **Ceiling height:** `y = 3.15m` across all interior rooms/corridors; front vestibule soffit `y = 2.85m`.
- **Coordinate convention (verified against `PlayerController.ts:94`):** `forward = (-Math.sin(yaw), 0, -Math.cos(yaw))`. Therefore:
  - `yaw = Math.PI` faces **`+Z`** (toward the Reception Glass & Front Entrance A).
  - `yaw = 0` faces **`-Z`** (back into the Center Spine toward Entry B).
- **Lean initial defensive counts:** `2` active entrances (`Entry A`, `Entry B`), `max 2` planks per entrance (`4` total in stack), `1` snare trap, `2` hiding lockers (`Locker #1`, `Locker #2`), `1` Halcyon UV cartridge crate (`+1` spare).
- **Escape loop guarantee:** Every doorway/archway is **`>= 2.0m` clear wide** (except the booth rear doorway at `2.4m`, booth side staff door at `2.2m`, Center Spine at `2.2m`, West/East loops at `2.2m`). Zero dead ends.

```text
  x: -7.8        -5.4  -3.2  -1.4  0  +1.4  +3.2  +5.4        +7.8
     +--------------------------[Entry B]--------------------------+  z = -6.8
     |                NORTH RETURN CORRIDOR (2.1m)                 |
     +--------+     +--------+     | |     +--------+     +--------+  z = -4.6
     |  UV    |     |        |     | |     |        |     | Locker |
     | Crate  |     | WEST   |     |S|     |  EAST  |     |   #2   |
     |        |     |UTILITY |     |P|     |DETENT. |     |        |
     |Breaker |     | Planks |     |I|     | Snare  |     | Chalk  |
     |Locker#1|     |        |     |N|     |  Box   |     | LightSw|
     +-------------+     +---+     |E|     +---+     +-------------+  z = -0.8
     |           SOUTH LOBBY CROSS-HALL (2.0m wide)                |
     +----------------+         [2.4m Door]         +--------------+  z = +1.4
            (solid)   |   RECEPTION DESK BOOTH      |   (solid)
                      |   [Phone] [Desk/CRT/Lamp]   |
                      |   Player (-0.2, 1.65, 2.55) |
                      +--------===GLASS===--[S.Door]+                 z = +4.2
                      |      Visitor (-0.2, 4.95)   |
                      |   DARK RAINY VESTIBULE      |
                      +----------[Entry A]----------+                 z = +7.6
```

---

## 2. Complete `BoxCollider` Table (All Verified `min < max`)

| Collider ID | `minX` | `maxX` | `minZ` | `maxZ` | Purpose / Breach Rule |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `wall_west_outer` | `-7.9` | `-7.7` | `-6.8` | `7.6` | Outer west boundary |
| `wall_east_outer` | `7.7` | `7.9` | `-6.8` | `7.6` | Outer east boundary |
| `wall_north_w` | `-7.8` | `-1.0` | `-6.9` | `-6.7` | North wall west of Entry B |
| `wall_north_e` | `1.0` | `7.8` | `-6.9` | `-6.7` | North wall east of Entry B |
| `entry_b_door_blocker` | `-1.0` | `1.0` | `-6.9` | `-6.7` | **Entry B (`2.0m` wide)** — removed when breached |
| `wall_south_w` | `-7.8` | `-1.0` | `7.5` | `7.7` | South wall west of Entry A |
| `wall_south_e` | `1.0` | `7.8` | `7.5` | `7.7` | South wall east of Entry A |
| `entry_a_door_blocker` | `-1.0` | `1.0` | `7.5` | `7.7` | **Entry A (`2.0m` wide)** — removed when breached |
| `vestibule_wall_w` | `-4.3` | `-4.1` | `1.4` | `7.6` | West enclosure of booth & vestibule |
| `vestibule_wall_e` | `4.1` | `4.3` | `1.4` | `7.6` | East enclosure of booth & vestibule |
| `booth_back_wall_w` | `-7.8` | `-1.2` | `1.3` | `1.5` | West half of booth back wall |
| `booth_back_wall_e` | `1.2` | `7.8` | `1.3` | `1.5` | East half of booth back wall (`2.4m` doorway `x ∈ [-1.2, 1.2]`) |
| `booth_glass_counter` | `-4.1` | `1.9` | `4.1` | `4.3` | Reception glass wall (`6.0m` span) — permanent |
| `booth_side_door` | `1.9` | `4.1` | `4.1` | `4.3` | **Staff side door (`2.2m` wide)** — unlocks (removes collider) during `lockdown_prep` so player can sprint out to plank Entry A; closes during `lockdown_hunt` until Entry A is breached |
| `desk_counter` | `-1.7` | `1.3` | `3.3` | `3.95` | Reception desk inside booth (`1.8m` back clearance; `2.8m` east walk clearance) |
| `west_room_n_l` | `-7.7` | `-5.4` | `-4.7` | `-4.5` | West Utility north wall (left segment) |
| `west_room_n_r` | `-3.2` | `-1.1` | `-4.7` | `-4.5` | West Utility north wall (right segment; **`2.2m` arch `x ∈ [-5.4, -3.2]`**) |
| `west_room_s_l` | `-7.7` | `-3.6` | `-0.9` | `-0.7` | West Utility south wall (**`2.2m` arch `x ∈ [-3.6, -1.4]`**) |
| `west_room_e` | `-1.4` | `-1.1` | `-4.7` | `-0.7` | West spine wall (`2.2m` clear center spine to `east_room_w`) |
| `east_room_n_l` | `1.1` | `3.2` | `-4.7` | `-4.5` | East Detention north wall (left segment) |
| `east_room_n_r` | `5.4` | `7.7` | `-4.7` | `-4.5` | East Detention north wall (right segment; **`2.2m` arch `x ∈ [3.2, 5.4]`**) |
| `east_room_s_r` | `3.6` | `7.7` | `-0.9` | `-0.7` | East Detention south wall (**`2.2m` arch `x ∈ [1.4, 3.6]`**) |
| `east_room_w` | `1.1` | `1.4` | `-4.7` | `-0.7` | East spine wall (`2.2m` clear center spine) |
| `locker_1_box` | `-7.65` | `-6.95` | `-4.25` | `-3.15` | West Utility hiding Locker #1 |
| `locker_2_box` | `6.95` | `7.65` | `-4.25` | `-3.15` | East Detention hiding Locker #2 |
| `uv_crate_box` | `-7.6` | `-6.9` | `-2.15` | `-1.45` | Halcyon UV cartridge crate stand |
| `snare_table_box` | `5.8` | `6.8` | `-2.1` | `-1.4` | East Detention snare supply table |
| `plank_stack_box` | `-6.2` | `-5.3` | `-1.65` | `-1.0` | West Utility wood plank stack |

---

## 3. Prop & Interactable Placement Table

> All `modelId` values strictly reference the **25 verified GLBs** in `public/assets/models/`, or procedural Three.js geometry explicitly marked `procedural`.

| Object / Prop | `modelId` / Geometry | Position `[x, y, z]` | `rotY` | `scale` | Interactable `id` | `kind` | Tap / Hold |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| Reception Desk | `teacher_desk` | `[-0.2, 0, 3.62]` | `Math.PI` | `1.15` | — | — | Decorative + collider |
| Reception Desk Ext. | procedural dark oak box (`1.4×0.76×0.6`) | `[0.85, 0.38, 3.62]` | `0` | `1` | — | — | Supports CRT |
| CRT Registry Terminal | `archive_terminal` | `[0.85, 0.76, 3.55]` | `Math.PI + 0.32` | `1.0` | `desk_crt` | `'desk_crt'` | Tap `E` (or `Tab` in `desk_check`) |
| Reception Desk Lamp | `desk_lamp` | `[-1.25, 0.76, 3.52]` | `0.45` | `1.0` | `booth_lamp` | `'light_switch'` | Tap `E` / `L` |
| Rotary Desk Phone | procedural charcoal handset base | `[-0.82, 0.80, 3.56]` | `0.15` | `1` | `desk_phone` | `'desk_phone'` | Tap `E` |
| Shutter Control Button | procedural steel red-cap box | `[0.32, 0.81, 3.45]` | `0` | `1` | `shutter_button` | `'shutter_button'` | Tap `E` / `R` |
| Rolling Steel Shutter | procedural ribbed steel plane (`4.8×2.1`) | `[-0.4, 2.38, 4.18]` | `0` | `1` | — | — | Closed `y = 1.05` |
| Reception Glass Plane | procedural `MeshPhysicalMaterial`/shader quad (`5.2×1.95`) | `[-0.4, 1.72, 4.20]` | `0` | `1` | `glass_smudge` | `'glass_smudge'` | Hold `E` `1.8s` (handprints chore) |
| Wet Handprints Decal | procedural canvas alpha plane (`2.0×1.4`) | `[-0.2, 1.52, 4.23]` | `Math.PI` | `1` | — | — | Opacity `0 → 0.85` during chore |
| Front Entrance A | `door_frame` + `school_door` | `[0, 0, 7.5]` | `0` | `1` | `entry_a` | `'entry_point'` | Hold `E` `1.2s` to nail plank |
| North Fire Exit B | `door_frame` + `school_door` | `[0, 0, -6.75]` | `Math.PI` | `1` | `entry_b` | `'entry_point'` | Hold `E` `1.5s` bolt / `1.2s` plank |
| Staff Side Door | `door_frame` + `school_door` | `[3.0, 0, 4.2]` | `0` | `1` | — | — | Opens on Entry A breach |
| Locker #1 (West) | `locker_bank` | `[-7.3, 0, -3.7]` | `Math.PI / 2` | `1` | `locker_1` | `'locker'` | Tap `E` |
| Locker #2 (East) | `locker_bank` | `[7.3, 0, -3.7]` | `-Math.PI / 2` | `1` | `locker_2` | `'locker'` | Tap `E` |
| Breaker Box (West) | procedural gray steel cabinet + LED | `[-7.55, 1.45, -2.5]` | `Math.PI / 2` | `1` | `west_breaker` | `'breaker'` | Hold `E` `2.0s` |
| Halcyon UV Crate | procedural matte olive/violet pelican case | `[-7.25, 0.42, -1.8]` | `0` | `1` | `flare_crate` | `'flare_crate'` | Tap `E` (`+1` cartridge, 1×/night) |
| Plank Stack (West) | procedural stacked pine boards (`4` meshes) | `[-5.75, 0.22, -1.32]` | `0.18` | `1` | `plank_stack` | `'plank_stack'` | Tap `E` (`+1` plank, carry max `2`) |
| Snare Box (East) | procedural chalk/wire crate on table | `[6.3, 0.76, -1.75]` | `0` | `1` | `snare_crate` | `'snare_crate'` | Tap `E` (`+1` snare, carry max `1`) |
| Corridor Snare Marker | procedural faint brass chalk ring on floor | `[0, 0.02, -0.6]` | `0` | `1` | `snare_spot_center` | `'snare_spot'` | Hold `E` `0.9s` |
| Corridor Light Switch | procedural bakelite wall toggle plate | `[3.9, 1.32, -0.95]` | `Math.PI` | `1` | `corridor_switch` | `'light_switch'` | Tap `E` |
| Night 4 Cord-Cut Handset | procedural loose handset mesh | `[5.8, 0.08, -2.5]` | `0.9` | `1` | `loose_handset` | `'desk_phone'` | Hidden until Night 4 chore |
| East Chalkboard (Clues) | `chalkboard` (dynamic canvas texture) | `[6.1, 1.55, -0.94]` | `Math.PI` | `1` | — | — | Updated per night (doc `04`) |
| Wall Clock (Booth) | `wall_clock` | `[-2.6, 2.55, 4.08]` | `0` | `1` | — | — | Cosmetic dread anchor |
| Exit Signs (A & B) | `exit_sign` | `[0, 2.65, 7.22]`, `[0, 2.65, -6.48]` | `0`, `Math.PI` | `1` | — | — | Soft crimson glow |
| Ceiling Troffers (`5×`) | `fluorescent_troffer` | `(0, 3.12, 2.6)`, `(0, 3.12, 0.2)`, `(0, 3.12, -2.7)`, `(-4.5, 3.12, -2.7)`, `(4.5, 3.12, -2.7)` | `0` | `1` | — | — | Visual lamp anchors |
| Bulletin Board | `bulletin_board` | `[-2.6, 1.55, 1.54]` | `Math.PI` | `1` | — | — | Subtle 1994 notices |
| PA Speaker | `pa_speaker` | `[2.5, 2.75, 1.54]` | `Math.PI` | `1` | — | — | Audio anchor |
| Wall Radiators (`2×`) | `wall_radiator` | `[-7.55, 0, -5.8]`, `[7.55, 0, -5.8]` | `Math.PI/2`, `-Math.PI/2` | `1` | — | — | Atmospheric trim |
| Front Vestibule Windows | `corridor_window` (`2×`) | `[-3.98, 1.55, 5.85]`, `[3.98, 1.55, 5.85]` | `Math.PI/2`, `-Math.PI/2` | `1` | — | — | Rain streaks |

---

## 4. Spawns, Waypoints & Sightline Coordinates

| Anchor | `[x, y, z]` | `yaw` / Notes |
| :--- | :---: | :--- |
| **Player Spawn** | `[-0.2, 1.65, 2.55]` | `yaw = Math.PI` (faces `+Z` glass, counter, visitor, Entry A) |
| **Visitor Spawn** | `[0.0, 0, 7.15]` | Enters from rain inside Front Vestibule |
| **Visitor Desk Stop** | `[-0.2, 0, 4.95]` | `yaw = 0` (faces `-Z` directly at Daniel through glass `z = 4.2`) |
| **Visitor Exit (Approve)** | `[2.9, 0, 4.95]` → `[2.9, 0, 3.4]` → `[0, 0, 0.2]` | Slips through side staff door and fades out behind lobby wall |
| **Bicycle Boy Circle Waypoints** | `[(-1.6, 0, 5.3), (-0.2, 0, 6.2), (1.4, 0, 5.3), (-0.2, 0, 4.95)]` | Rides one tight comedic ring before stopping at the glass |
| **Locker #1 Interior / Exit / Sniff** | In: `[-6.7, 1.58, -3.7]` (yaw `-Math.PI/2`) · Exit: `[-6.1, 1.65, -3.7]` · Sniff: `[-5.9, 0, -3.7]` | Player faces `+X` out through slats |
| **Locker #2 Interior / Exit / Sniff** | In: `[6.7, 1.58, -3.7]` (yaw `Math.PI/2`) · Exit: `[6.1, 1.65, -3.7]` · Sniff: `[5.9, 0, -3.7]` | Player faces `-X` out through slats |
| **Substitute Spawn (Entry A / B)** | Entry A: `[0, 0, 6.9]` · Entry B: `[0, 0, -6.1]` | Picks unplanked or player-farthest entry |
| **Substitute Patrol Loop (CW)** | `[(0, -5.6), (4.4, -5.6), (4.4, 0.2), (0, 0.2), (-4.4, 0.2), (-4.4, -5.6)]` | Smooth 2-loop sweep through North Corridor & South Lobby |
| **Substitute Vestibule Cross** | `[-3.4, 0, 6.4]` → `[3.4, 0, 6.4]` | `1.3s` silent silhouette glimpse during `handprints` chore |
| **Substitute Breaker Glimpse** | `[0, 0, -3.4]` → `[-2.2, 0, -5.5]` | Seen for `0.9s` in flashlight cone during `breaker` chore |
| **Night 3 DSLR Behind-You Anchor** | `[-0.2, 0, 1.85]` (`yaw = Math.PI`) | Rendered on `layer 1` (photo-only!) standing directly behind Daniel |
| **Night 5 Inverted DSLR Camera** | `[-0.2, 1.68, 5.15]` looking at `[-0.2, 1.52, 2.55]` | Captures inside of booth showing Substitute wearing Daniel's face |

---

## 5. Readable Dark & Moody Modern Lighting Matrix

- **Renderer (NO pixelation, NO VHS scanlines):** `antialias: true`, `pixelRatio: Math.min(window.devicePixelRatio, 2)`, `toneMapping: THREE.ACESFilmicToneMapping`, `toneMappingExposure: 0.78`, `shadowMap.enabled: true`, `PCFSoftShadowMap`.
- **Scene Backdrop & Fog:** `background: 0x06080b`, `FogExp2(0x07090c, 0.038)`.

### Base Lights
| Light Name | Type | Color | Base Intensity | Position `[x, y, z]` | Range / Angle | Decay | Shadow |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `ns_ambient` | `AmbientLight` | `0x16202a` | `0.11` | — | — | — | No |
| `ns_hemi` | `HemisphereLight` | `0x2a3b48` / `0x0d0b0a` | `0.18` | — | — | — | No |
| `booth_desk_lamp` | `SpotLight` | `0xffcf8f` | `8.5` | `[-1.25, 1.25, 3.52]` | `d=7.5, a=Math.PI/3.2` | `1.5` | Yes |
| `booth_overhead` | `PointLight` | `0xcfdde3` | `2.6` | `[0, 2.9, 2.4]` | `d=8.5` | `1.7` | No |
| `vestibule_visitor_key` | `SpotLight` | `0xcbe0eb` | `11.5` | `[-0.2, 2.75, 5.25]` | `d=7.5, a=Math.PI/3.6` | `1.4` | No |
| `vestibule_rim` | `PointLight` | `0x88b0c4` | `3.6` | `[-0.2, 2.15, 6.05]` | `d=6.0` | `1.5` | No |
| `corridor_center_light` | `PointLight` | `0xbdd4d0` | `3.8` | `[0, 2.9, -2.5]` | `d=11.0` | `1.6` | No |
| `west_utility_light` | `PointLight` | `0x9fb8b6` | `2.8` | `[-4.5, 2.9, -2.7]` | `d=9.0` | `1.7` | No |
| `east_detention_light` | `PointLight` | `0x9fb8b6` | `2.8` | `[4.5, 2.9, -2.7]` | `d=9.0` | `1.7` | No |
| `emergency_red_lobby` | `PointLight` | `0xd92e2e` | `0.0` (pulse) | `[0, 2.6, 0.3]` | `d=12.0` | `1.6` | No |
| `crt_glow` | `PointLight` | `0x4be37d` | `0.85` | `[0.85, 1.15, 3.25]` | `d=2.4` | `1.8` | No |

### Mood Multipliers (Exact Table)
| Mood | `ns_ambient` | `booth_desk_lamp` | `vestibule_key` | Corridor Lights (`center/W/E`) | `emergency_red_lobby` | Exposure |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `normal_lamp_on` | `1.0` | `1.0` | `1.0` | `1.0` | `0.0` | `0.78` |
| `normal_lamp_off` | `0.85` | `0.0` | `1.15` | `0.9` | `0.0` | `0.80` |
| `breaker_out` | `0.35` | `0.0` | `0.45` | `0.0` | `0.6` (steady faint) | `0.76` |
| `corridor_switch_off` | `0.7` | `1.0` | `1.0` | `0.15` | `0.0` | `0.78` |
| `lockdown_prep_red` | `0.45` | `0.3` | `0.5` | `0.18` | `2.2 + 1.8 * sin(t*4)` | `0.76` |
| `lockdown_hunt` | `0.28` | `0.1` | `0.3` | `0.08` | `1.2 + 1.2 * sin(t*2.4)` | `0.74` |
| `flare_flash` | `1.0` | `1.0` | `1.0` | `1.0` | `0.0` (+ muzzle `18.0` decay `0.55s`) | `0.92 → base` |
| `jumpscare_rim` | `0.1` | `0.0` | `0.0` | `0.0` | `0.8` (+ Substitute rim `7.5`) | `0.84` |

*(Shadows remain readable — silhouettes, door frames, planks, and crates stay distinguishable against ambient bounce even in `breaker_out` / `lockdown_hunt`.)*

---

## 6. Reception Glass Reflection System (`GlassReflectionController.ts`)

- **Render target:** `THREE.WebGLRenderTarget(512, 256, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true })`.
- **Mirror plane:** `z = 4.20`.
- **Mirrored camera:** Every 2nd rendered frame (`30 Hz`) while player is inside booth (`player.z < 4.15`):
  - `mirrorCam.position.set(playerCam.position.x, playerCam.position.y, 2 * 4.20 - playerCam.position.z)`
  - Mirror forward vector Z component negated (`lookTarget.z = 2 * 4.20 - target.z`).
- **Three.js Camera Layers:**
  - `layer 0` — shared live & reflected world (walls, visitor body, props).
  - `layer 1` — **reflection-only anomalies** (lagged ghost head, extra Substitute behind visitor, booth intruder behind Daniel, Night 3 DSLR photo-only Substitute). **Disabled** on main live `camera`!
  - `layer 2` — **live-only meshes** (e.g., visitor's live head mesh swapped when `lagged_head` or `staring_while_away` is active). **Disabled** on `mirrorCam`!
- **Glass Overlay Opacity Formula (Lighting Reveals the Truth):**
  - `targetOpacity = deskLampOn ? 0.18 : 0.02` (lerped `dt * 8.0`). *(Tuned during Milestone 1 Chromium QA so visitors behind the glass stay crisp and readable while desk lamp ON still casts a clear ghostly reflection.)*
  - `reflectionMaterial`: `transparent: true, blending: THREE.AdditiveBlending, depthWrite: false`, mirrored horizontal UV (`repeat.x = -1, offset.x = 1`), subtle cool tint `0xd8e4ea`.
- **5 Anomaly Modes:**
  1. `none` — exact mirrored reflection of live visitor.
  2. `lagged_head` — ghost head copy on `layer 1` replays visitor's head rotation buffered **`1.1s` in the past**.
  3. `staring_while_away` — live visitor politely turns head `±26°` sideways while `layer 1` ghost head locks dead onto Daniel's eyes.
  4. `extra_figure` — dark Substitute silhouette on `layer 1` stands at `(-0.75, 0, 5.75)` directly behind the visitor.
  5. `booth_intruder` — faint figure on `layer 1` stands at `(0.45, 0, 2.05)` inside the booth behind Daniel's right shoulder for `2.2s`.

---

## 7. DSLR Dual-Render Anomaly System

- Reuses the single-tick capture pattern verified in `src/main.ts:1360` (`renderer.render(scene, camera); canvas.toDataURL('image/jpeg', 0.88)`).
- **Anomaly Modes (`DslrAnomalyKind`):**
  - `none` — renders normal scene (slightly cooler flash burst tint).
  - `twisted_expression` — swaps visitor face texture for `0` visible frames to a cached procedural canvas-distorted copy (stretched hollow dark mouth, blackened pupils, faint edge vignette), renders snapshot, immediately restores live face texture.
  - `eye_glow` — enables tiny unlit white-amber specular eye quads on `layer 1` for the snapshot frame only.
  - `substitute_behind_you` *(Night 3)* — snaps from `(-0.2, 1.68, 4.95)` or overlays Substitute silhouette directly behind Daniel's chair inside the frame.
  - `inverted_booth_daniel` *(Night 5)* — temporarily moves render camera to **`(-0.2, 1.68, 5.15)`** looking inward at `(-0.2, 1.52, 2.55)`, hides the live visitor, places **The Substitute wearing Daniel's face badge** inside the reception booth behind the desk, captures snapshot, restores camera & live scene in the same frame!
- **Memory safety:** Only keep the latest `4` Polaroid data URLs in memory; clear on `Retry Night` / `menu`.

---

## 8. 31-Joint Skeleton Retargeting, Procedural Poses & Props

All 3 NPC GLBs (`npc_student.glb`, `npc_student_female.glb`, `npc_teacher.glb`) share the **exact same 31 joints**:
`Bone, Body, Hips, Abdomen, Torso, Neck, Head, Shoulder.L/R, UpperArm.L/R, LowerArm.L/R, Palm.L/R, MiddleHand.L/R, Fingers.L/R, Thumb1/2.L/R, UpperLeg.L/R, LowerLeg.L/R, Foot.L/R, PoleTarget.L/R`.

### Runtime Retargeting (`VisitorBehaviorController.ts`)
- On initialization, load `npc_teacher.glb` once via `AssetLoader` to harvest its `TeacherIdle`, `TeacherWalk`, and `TeacherLookAtPlayer` clips.
- Clone each clip and **strip `.position` tracks except `Hips.position` (scaled by `0.92` for students)** while preserving every `.quaternion` track verbatim so student rigs stand, walk, and look smoothly with zero mesh collapse.

### Procedural Post-Mixer Pose & Prop Recipes
| Preset ID | Height Scale | Post-Mixer Bone Deltas (radians) | Procedural Three.js Accessory Props |
| :--- | :---: | :--- | :--- |
| `standard_stand` | `1.0` | Idle breath: `Torso.x += sin(t*2.1)*0.025`; subtle blink sway | None (or clipboard/pencil box) |
| `nervous_fidget` | `0.98` | `Shoulder.L/R.z += ±0.05`, quick `Head.y` darts every `2.4s`, `Torso.x += 0.04` | None |
| `bicycle_boy_s1` | `0.78` | Seated crouch (`Hips.y -= 0.18`), pedaling `UpperLeg.L/R.x = ±sin(t*7.5)*0.48`, hands gripping bars | Tiny matte-red frame bicycle (`2` torus wheels `r=0.22`, fork, handlebar + brass bell) |
| `bicycle_boy_s2` | `0.78` | Same pedaling faster (`sin(t*10.5)*0.52`), `Head.x -= 0.12` | **Oversized** wobbly adult frame (`r=0.38`) + bent rear fender |
| `bicycle_boy_s3` | `0.78` | Front dips forward (`Torso.x += 0.18`), frantic scraping hop | Broken bike — **front wheel missing** (sparks mesh on floor) |
| `bicycle_boy_s4` | `0.78` | Leaning wildly sideways (`Body.z = sin(t*8)*0.12`) | Absurd twin-bell dual-frame contraption w/ cardboard flag |
| `bicycle_boy_foot` | `0.80` | Still upright, zero bike, head slightly tilted `0.24` | Empty hands (Night 5 corridor) |
| `ceiling_walker` | **`1.58`** | `Abdomen.x += 0.34`, `Torso.x += 0.42`, `Neck.x -= 0.36`, arms scaled `1.22×` along Y, **`Head` lags `0.5s` behind `Torso`** | None (head grazes `y = 2.85m` vestibule soffit!) |
| `perfect_visitor` | `1.02` | Poised upright (`Torso.x -= 0.04`), smooth gentle head tilt `0.11`, minimal blink | Clean navy scarf + neat folder prop |
| `janitor_mop` | `1.05` | Right arm sweeps mop arc `LowerArm.R.x = sin(t*3.2)*0.32` | Wooden mop handle + splayed gray head + metal bucket |
| `wrong_way_crawl` | `0.95` | `Body.x += 1.28`, `Hips.y -= 0.62`, alternating arm/leg crawl (`sin(t*6.5)*0.55`), `Neck.x -= 1.05` looking UP calmly at glass | None |
| `inflatable_man` | `1.04` | Stiff arms out (`UpperArm.L/R.z = ±0.42`) | `5` oversized glossy puffy coat torus/sphere segments scaling out-of-sync (`1 + sin(t*1.9 + i)*0.08`) independently of torso! |
| `diving_helmet` | `1.04` | Slow stiff sway (`Torso.z = sin(t*1.3)*0.05`) | Vintage brass diving helmet sphere (`r=0.22`) + circular glass viewport + bolts over head |
| `daniel_mirror` | `1.0` | Dead-still posture matching Daniel's camera sway | Exact `AB-1994-021` badge & grey Halcyon lanyard |

### Halcyon UV Containment Launcher (`HalcyonFlareViewmodel.ts`)
- Attached directly to `camera` at rest `(0.26, -0.34, -0.44)` (holstered `y = -0.68`).
- Matte gunmetal rectangular barrel (`0.09 × 0.11 × 0.38`), brass Halcyon collar, glowing violet cartridge window (`0x9b6cff`, emissive `0` when empty), short chunky pistol grip, muzzle `PointLight(0xd9b8ff, 0, 12, 1.4)` decaying from `18.0 → 0` over `0.55s`, `5` rising sphere smoke puffs (`opacity 0.55 → 0`, `1.4s`).

---

## 9. Performance & Resource Disposal Contract

- Desktop target: **`60 FPS`** at `1280×800` (render target runs at `512×256 @ 30 Hz`, skipped completely when player is outside booth or in menus).
- All meshes created by `nightShiftHubRoom.ts` carry `userData.ownedByRoom = true` for clean `RoomFactory.disposeRoomGroup()` cleanup.
- On exiting Night-Shift Mode (e.g., returning to menu or `?mode=classic`), `NightShiftRuntime.dispose()` MUST dispose `renderTarget`, procedural canvas textures, smoke geometries, and call `micDetector.stop()`.
- `SubstituteChaseAI.buildNavGrid(colliders, 0.24, 0.25)` runs **only** on night start and once when `Entry A` breaches (removing `entry_a_door_blocker` + `booth_side_door`). Average A* query over `63×58` grid: `< 0.25ms`.

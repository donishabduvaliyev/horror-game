# 05 — Substitute AI, Non-Hunt Presence, Audio Layering & UI Spec

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact Substitute non-hunt shift presence, 12-state Hunt FSM, non-omniscient perception/noise math, millisecond jumpscare choreography, `1280×800` desktop HUD wireframe & tokens, **31-cue real-audio layering table** (100% verified against `public/assets/audio/available.json`), and bilingual `NightShiftLocale` contract. **Zero** procedural oscillator SFX allowed.

---

## 1. Substitute Non-Hunt Shift Presence (Connects Both Halves of the Game)

The Substitute is **never** just a lockdown monster — it inhabits every shift:

| Presence Mode | Nights | Exact Trigger & Staging | Duration |
| :--- | :---: | :--- | :---: |
| **`vestibule_cross`** | N1+ | Walks silently left-to-right `[-3.4 → 3.4, z = 6.4]` behind rain glass during `handprints` chore | `1.3 s` |
| **`breaker_glimpse`** | N1+ | Stands silhouetted at `(0, 0, -3.4)` then darts toward `(-2.2, 0, -5.5)` during `breaker` chore | `0.9 s` |
| **`behind_visitor_drift`** | N2+ | Slides behind stopped visitor at `z = 5.95` during `desk_check` (visible outside AND in lit reflection) | `1.6 s` |
| **`dslr_behind_you`** | N3 | Layer-1 figure at `(-0.2, 0, 1.85)` revealed only in Evelyn Chen's DSLR frame | Snapshot only |
| **`glass_slam_550`** | N1–N4 (0 lockdowns) | Sprints from Entry A vestibule to `z = 4.65`, slams glass (`grab_reach`), cracks decal, fades out | `12.0 s` total |
| **`impersonation_booth`** | N4–N5 | Night 4 Thomas Bennett mimics Daniel's voice; Night 5 `inverted_booth_daniel` DSLR reveals Substitute behind desk | Authored beat |

---

## 2. 12-State Substitute Hunt FSM (`lockdown_hunt`)

```mermaid
stateDiagram-v2
    [*] --> approach_entry
    approach_entry --> bang_plank: Entry has planks > 0
    approach_entry --> breach_enter: Entry has 0 planks
    bang_plank --> breach_enter: Last plank breaks
    breach_enter --> patrol: Enters hub & opens side door if Entry A
    patrol --> investigate_noise: Noise heard >= threshold
    patrol --> pursue: Player visible in sight cone
    investigate_noise --> pursue: Player spotted
    investigate_noise --> check_locker: Noise came from locker inside 14m
    investigate_noise --> search_area: Reached noise origin
    search_area --> patrol: 4.0s decay elapsed
    search_area --> pursue: Player spotted
    pursue --> check_locker: Saw player enter locker
    pursue --> search_area: Lost LOS for 4.0s
    pursue --> capture_jumpscare: Distance <= 1.25m & !stunned
    check_locker --> capture_jumpscare: Player inside & exposed
    check_locker --> search_area: Locker empty / false alarm
    patrol --> stunned_snare: Stepped on armed snare
    pursue --> stunned_snare: Stepped on armed snare
    investigate_noise --> stunned_snare: Stepped on armed snare
    stunned_snare --> search_area: 4.5s elapsed
    pursue --> stunned_flare: Hit by Halcyon UV (<= 6.5m, ±42 deg)
    patrol --> stunned_flare: Hit by Halcyon UV (<= 6.5m, ±42 deg)
    stunned_flare --> search_area: 5.0s elapsed
    patrol --> dawn_recede: Hunt timer hits 0s
    search_area --> dawn_recede: Hunt timer hits 0s
    pursue --> dawn_recede: Hunt timer hits 0s
    stunned_snare --> dawn_recede: Hunt timer hits 0s
    stunned_flare --> dawn_recede: Hunt timer hits 0s
    capture_jumpscare --> [*]
    dawn_recede --> [*]
```

| Hunt State | Clip (`SubstituteEntity.ts`) | Morphs (`JawOpen` / `ScreamSplit`) | Speed Multiplier | Notes |
| :--- | :---: | :---: | :---: | :--- |
| `approach_entry` | `stalk` | `0.15 / 0.0` | `0.95×` | Prefers unplanked or player-farthest entry (Entry A / B) |
| `bang_plank` | `grab_reach` | `0.45 / 0.25` | `0` | Hits every `1.8s`; breaks `1` plank every `3` bangs (`~5.4s`) |
| `breach_enter` | `lunge` | `0.65 / 0.4` | `1.0×` | Removes entry collider; **Entry A also opens `booth_side_door`**, rebuilds navgrid once |
| `patrol` | `stalk` | `0.1 / 0.0` | `0.78×` | Sweeps CW loop waypoints from doc `02` Section 4 |
| `investigate_noise` | `stalk` | `0.3 / 0.0` | `1.0×` | A* path to last heard noise coordinate |
| `pursue` | `lunge` | `0.7 / 0.45` | **`1.18×`** | Uses `SubstituteChaseAI` burst/twitch rhythm on `0.25m` navgrid |
| `search_area` | `stare` | `0.35 / 0.15` | `0.55×` | Sweeps `±90°` around last known pos for `4.0s` |
| `check_locker` | `grab_reach` | `0.6 / 0.35` | `0.9×` | Walks to locker sniff point; rips door if `sawPlayerEnter || flashlightOn || micSpiking` |
| `stunned_snare` | `grab_scream` | `0.95 / 0.8` | `0` | Locked `4.5s` on center corridor chalk/salt snare |
| `stunned_flare` | `grab_scream` | `1.0 / 0.9` | `0` | Locked `5.0s`, recoils backward, dimmed rim light |
| `capture_jumpscare` | `grab_scream` | `1.0 / 1.0` | `0` | Hands off to `1550ms` choreography below |
| `dawn_recede` | `idle` | `0.0 / 0.0` | `0` | Hallucination opacity fades `1.0 → 0.0` over `0.8s` |

- **Base Hunt Speeds (by Night):** N1 `2.85`, N2 `3.05`, N3 `3.25`, N4 `3.50`, N5 `3.75`, Endless `Math.min(4.35, 3.1 + (n-1)*0.14)` m/s.
- **Anti-Camping Fairness Rule:** If player hides silently inside a locker with **zero** noise/light/mic spikes and was **not** seen entering, Substitute **must** depart within `4.0s` after passing the locker — never camps permanently.

---

## 3. Non-Omniscient Perception & Noise Radii Table

- **Sight Cone:** `±58°` (`116°` total FOV), occluded strictly against solid walls/booth partitions (`BoxCollider` segment intersection).
- **Base Sight Range:** `9.5 m`.
  - Corridor lights OFF: `× 0.62` (`5.89 m`)
  - Player crouching: `× 0.72` (`6.84 m`)
  - Player flashlight ON: `× 1.35` (`12.8 m`, stacks up to `13.5 m`)
  - Player inside locker (flashlight OFF, not seen entering): **`0 m`** (invisible)
- **Memory Decay:** After losing LOS, hunts last known position for **`4.0 s`**, then transitions to `search_area`.

| Noise Source | Radius (m) | Trigger Condition |
| :--- | :---: | :--- |
| Idle (low/high tension) | `0.4` / `1.1` | Silent breathing |
| Crouch walk | `1.8` | Moving while crouched |
| Alt slow-walk | `3.2` | Holding `AltLeft` |
| Flashlight click (`F`) | `3.0` | Toggle ON/OFF |
| Locker open/close (`E`) | `4.5` | Stepping in or out |
| Normal walk | `5.5` | Default `WASD` |
| DSLR shutter (`Q`) | `6.0` | Capturing photo during hunt |
| Nail plank (`E` hold) | `7.0` | On hammer completion |
| **Sprint (`Shift`)** | **`10.5`** | Holding `Shift` while moving |
| **Live Mic Spike** | **`14.0`** | Sustained `>= threshold` for `0.18s` (also flags locker!) |
| **Halcyon UV Flare (`LMB`)** | **`16.0`** | Firing flare cartridge |

---

## 4. Close-Up Jumpscare Choreography (`caught_jumpscare`, `1550 ms`)

| Timestamp | Visual / Camera / Entity Action | Audio |
| :---: | :--- | :--- |
| `0 ms` | Freeze player input; snap Substitute `0.95m` in front of player facing player eyes (`+0.15m` height offset); mount cold rim light `7.5` above/front | `jumpscare_hit` + `shoulder_grab` |
| `0–220 ms` | Fast forced camera yaw/pitch lock onto Substitute face; play `grab_reach`; FOV slams `64° → 48°` | `substitute_rasp` |
| `220–950 ms` | Play `grab_scream`; `JawOpen → 1.0`, `ScreamSplit → 1.0`; high-frequency camera shake (`AtmosphereController.triggerShock(1.0)`); crimson vignette flashes `0.72` | Tail of `substitute_rasp` |
| `950–1400 ms` | Lunge head `+0.32m` toward camera (`fov → 38°`); rim light spikes `11.0` then flickers violently | Peak cutoff |
| `1400–1550 ms` | Hard cut to `#050507` pitch black | Complete silence |
| `1550 ms` | Enter `game_over` — unlock cursor, show `SHIFT TERMINATED` card + 1-click **Retry Night** | Faint `amb_fluorescent_hum` |

---

## 5. Desktop `1280×800` HUD Wireframe & Visual Tokens

```text
+-----------------------------------------------------------------------------+
| [NIGHT 1 · 1:30 AM] [VIS 2/5] [UV:2] [PLK:0] [SNR:0]       [MIC:OFF ▄▂░]    |  <- Top Strip (44px)
|                                                                             |
| +--------------------+                                                      |
| | STUDENT ID CARD    |                                                      |
| | [128x128] NAME     |           LIVE 3D RECEPTION GLASS                    |
| |  PORTRAIT CODE     |          (65%+ OPEN VIEWPORT AREA)                   |
| |           RM / AGE |         Visitor breathes, tilts head,                |
| | ||||| | |||||  ||  |       Desk Lamp reveals real reflection!             |
| +--------------------+                                                      |
| | 4-LINE CRT [Tab]   |                                                      |
| | > OLIVER HAYES     |                                                      |
| | > STATUS: DECEASED |                                                      |
| | > AGE 15 · RM 204  |                                                      |
| | > RECORD SEALED    |                                          +---------+ |
| +--------------------+                                          |POLAROID | |
| [1 Why?] [2 Room?] [3 Pass?]                                    |[Q PHOTO]| |
|                                                                 +---------+ |
|          "Paper fades when you keep it in the basement..."                  |  <- Crisp Subtitle
| [STAMINA ████████░░░░░░]  (fades out when 100% full)                        |
|   [V APPROVE]   [Q PHOTO]   [R QUARANTINE]   [G HALCYON UV (2)]             |  <- Bottom Bar
+-----------------------------------------------------------------------------+
```

### Exact Design Tokens (Reusing `HudController.ts`)
- Fonts: `--font-display` (`Cinzel`), `--font-narrative` (`Cormorant Garamond`), `--font-typewriter` (`Special Elite`), `--font-ui` (`IBM Plex Mono`).
- Palette: Bone `#e8e1d3`, Muted `#989286`, Brass `#b89e69`, Crimson `#9e3a3a` / `#c94c4c`, CRT Phosphor `#5ce888`, UV Accent `#9b6cff`, Surface `rgba(8, 10, 12, 0.88)`, Hairline `rgba(226, 217, 198, 0.16)`.
- **No tab-soup, no full-screen modal backdrop during `desk_check`.**
- **Title Menu (`menu`):** Eyebrow `ALDERBROOK NO. 14`, Title `THE LAST ATTENDANCE`, 1-line subtitle, primary button **`BEGIN NIGHT 1`** (or **`CONTINUE NIGHT N`** if saved), **`ENDLESS SHIFT`** (shown ONLY when `endlessUnlocked === true`), **`SETTINGS`**, and `EN / O‘Z` pill switcher. **NO Classic Mode button exposed** (reachable via `?mode=classic`).
- **Additional overlays:**
  - **Hold-`E` Circular Ring:** `44px` brass SVG arc centered beside reticle while holding `E`.
  - **Locker Vertical-Slat Vignette:** Full-screen CSS mask with `7` dark steel slats (`12%` opacity gap slots around center clear peek zone).
  - **Lockdown Countdown Banner:** Top-center pulsing crimson `LOCKDOWN · PREP 0:38` / `SURVIVE 0:42`.
  - **Mic Calibration Popover:** Small anchored dropdown under `[MIC: ON]` with live RMS meter bar, threshold tick line, slider `0.08..0.65`, and privacy note *"Local only — never recorded or sent."*
  - **6:00 AM Punch-Card Debrief:** Crisp typewriter shift summary (`Approved`, `Quarantined`, `UV Used`, `Casualties`, `Memories Updated`) + **`NEXT NIGHT`**, **`RETRY NIGHT`**, **`MAIN MENU`**.
  - **Caught Screen (`game_over`):** Crimson-stamped `SHIFT TERMINATED` + cause + 1-click **`RETRY NIGHT`**, **`MAIN MENU`**.

---

## 6. Complete 31-Cue Real-Audio Layering Table (100% Verified Paths)

> Every active source file below is verified present in `public/assets/audio/available.json`. Optional future drop-ins live inside `docs/NIGHTSHIFT_MASTER_SPEC.md` Section 7 and are checked via `available.json` before fetching (**zero 404s**).

| Night-Shift Cue | Active Verified File(s) from `available.json` | Gain | `playbackRate` | Pan / Filter | Stagger (ms) | Cooldown (ms) |
| :--- | :--- | :---: | :---: | :--- | :---: | :---: |
| `flare_draw` | `/assets/audio/sfx/pickup.mp3` | `0.55` | `0.88` | center | `0` | `200` |
| `flare_fire` | `/assets/audio/sfx/blackout.mp3` + `/assets/audio/sfx/shutter.mp3` + `/assets/audio/sfx/substitute_rasp.mp3` | `0.95 / 0.85 / 0.50` | `1.18 / 0.68 / 1.35` | center, HP `120Hz` | `0 / 0 / 45` | `400` |
| `flare_empty` | `/assets/audio/sfx/pickup.mp3` | `0.42` | `1.55` | center, HP `900Hz` | `0` | `250` |
| `shutter_slam` | `/assets/audio/sfx/door.mp3` + `/assets/audio/sfx/blackout.mp3` | `0.90 / 0.72` | `0.62 / 0.82` | center, LP `1800Hz` | `0 / 25` | `500` |
| `shutter_open` | `/assets/audio/sfx/chair_scrape_02.mp3` | `0.48` | `0.78` | center, LP `1600Hz` | `0` | `400` |
| `plank_pickup` | `/assets/audio/sfx/pickup.mp3` | `0.55` | `0.76` | center | `0` | `200` |
| `plank_nail` | `/assets/audio/sfx/distant_knock.mp3` + `/assets/audio/sfx/pickup.mp3` | `0.78 / 0.52` | `1.45 / 0.90` | center | `0 / 12` | `180` |
| `plank_bang` | `/assets/audio/sfx/distant_knock.mp3` + `/assets/audio/sfx/door.mp3` | `0.92 / 0.65` | `0.72 / 0.70` | stereo toward entry | `0 / 18` | `300` |
| `plank_break` | `/assets/audio/sfx/chair_scrape.mp3` + `/assets/audio/sfx/door.mp3` | `0.85 / 0.92` | `0.65 / 0.58` | stereo toward entry | `0 / 35` | `500` |
| `snare_place` | `/assets/audio/sfx/pickup.mp3` | `0.48` | `0.70` | center | `0` | `250` |
| `snare_snap` | `/assets/audio/sfx/shoulder_grab.mp3` + `/assets/audio/sfx/substitute_rasp.mp3` | `0.90 / 0.80` | `1.35 / 0.92` | center | `0 / 20` | `500` |
| `phone_ring` | `/assets/audio/sfx/pa_chime.mp3` | `0.62` | `1.28` | pan `-0.35`, BP `1400Hz` | `0` | `2400` |
| `phone_pickup` | `/assets/audio/sfx/pickup.mp3` | `0.58` | `1.12` | pan `-0.35` | `0` | `250` |
| `bell_ding` | `/assets/audio/sfx/pa_chime.mp3` | `0.50` | `1.65` | center, HP `1200Hz` | `0` | `350` |
| `locker_enter` | `/assets/audio/sfx/door.mp3` | `0.65` | `1.22` | center, LP `2200Hz` | `0` | `300` |
| `locker_exit` | `/assets/audio/sfx/door.mp3` | `0.62` | `1.10` | center | `0` | `300` |
| `locker_rip` | `/assets/audio/sfx/chair_scrape.mp3` + `/assets/audio/sfx/shoulder_grab.mp3` | `0.88 / 0.95` | `1.20 / 0.85` | center | `0 / 30` | `600` |
| `lockdown_alarm` | `/assets/audio/sfx/pa_chime.mp3` + `/assets/audio/sfx/blackout.mp3` | `0.82 / 0.72` | `0.64 / 0.95` | center | `0 / 0` | `1800` |
| `glass_knock` | `/assets/audio/sfx/distant_knock.mp3` | `0.68` | `1.15` | center, HP `500Hz` | `0` | `450` |
| `glass_slam` | `/assets/audio/sfx/door.mp3` + `/assets/audio/sfx/stinger_02.mp3` | `1.00 / 0.88` | `0.55 / 0.88` | center | `0 / 0` | `1000` |
| `glass_wipe` | `/assets/audio/sfx/chalk_scratch.mp3` | `0.38` | `0.85` | center, LP `1900Hz` | `0` | `300` |
| `breaker_trip` | `/assets/audio/sfx/blackout.mp3` | `0.95` | `0.90` | center | `0` | `600` |
| `breaker_restore` | `/assets/audio/sfx/fluorescent_buzz_02.mp3` + `/assets/audio/sfx/pickup.mp3` | `0.55 / 0.65` | `1.00 / 0.82` | center | `0 / 40` | `500` |
| `lamp_click` | `/assets/audio/sfx/pickup.mp3` | `0.45` | `1.42` | pan `-0.30` | `0` | `150` |
| `dslr_snap` | `/assets/audio/sfx/shutter.mp3` | `0.82` | `1.02` | center | `0` | `1200` |
| `shift_bell` | `/assets/audio/sfx/pa_chime.mp3` | `0.78` | `0.92` | reverb wet `0.55` | `0` | `2000` |
| `stamp_approve` | `/assets/audio/sfx/distant_knock.mp3` | `0.52` | `1.65` | pan `0.15` | `0` | `300` |
| `crt_toggle` | `/assets/audio/sfx/fluorescent_buzz_03.mp3` | `0.26` | `1.20` | pan `0.35` | `0` | `200` |
| `crt_glitch` | `/assets/audio/sfx/fluorescent_buzz_04.mp3` | `0.48` | `0.72` | pan `0.35` | `0` | `400` |
| `jumpscare_hit` | `/assets/audio/sfx/stinger.mp3` + `/assets/audio/sfx/shoulder_grab.mp3` + `/assets/audio/sfx/substitute_rasp.mp3` | `1.00 / 1.00 / 0.95` | `1.00 / 1.00 / 1.00` | center | `0 / 0 / 120` | `1200` |
| `footstep_ceiling` | `/assets/audio/sfx/footstep.mp3` | `0.45` | `1.24` | LP `1300Hz`, pan alternating | `0` | `260` |

---

## 7. Localization (`i18n`) Contract

- New files: `src/i18n/nightShiftEn.ts` (`export const NIGHT_SHIFT_EN`) & `src/i18n/nightShiftUz.ts` (`export const NIGHT_SHIFT_UZ: NightShiftLocale`).
- Wired onto `TranslationBundle.nightShift` inside `src/i18n/types.ts`, `src/i18n/en.ts`, and `src/i18n/uz.ts`.
- Required top-level sections on `NightShiftLocale`: `hud`, `actions`, `prompts`, `crt`, `mic`, `lockdown`, `chores`, `phoneCalls`, `chalkboard`, `visitors` (keyed identically to `vis_*` IDs), `debrief`, `gameOver`, `endings`, `toasts`.
- **100% key parity & non-empty string checks** are enforced automatically by `tests/I18n.test.ts` on every `npm test`.

# 01 — Core Loop, State Machine, Controls & Mechanics

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact FSM states, keybinds, timers, movement constants, incident rules, chore specs, lockdown math, mic detection math, and persistence schema for `src/nightshift/NightShiftDirector.ts`, `src/nightshift/MicDetector.ts`, `src/player/InputController.ts`, and `src/player/PlayerController.ts`. Amend this document **before** changing any gameplay constant in `src/`.

---

## 1. Complete `NightShiftDirector` State Machine (14 States)

```mermaid
stateDiagram-v2
    [*] --> menu
    menu --> briefing: Start Night / Retry / Endless
    briefing --> chores_idle: Phone answered or 10s elapsed or E skipped
    chores_idle --> visitor_approach: Next chore done or approach timer fires
    visitor_approach --> desk_check: Visitor reaches glass (z = 4.95)
    desk_check --> verdict_resolve: APPROVE / QUARANTINE / FLARE / Impatience ignore
    verdict_resolve --> chores_idle: Safe verdict & visitors remain & incident < 3
    verdict_resolve --> shift_scare_finale: Last visitor safe & 0 lockdowns (Nights 1-4)
    verdict_resolve --> lockdown_prep: Approved mimic / Flared human / incident >= 3 / Night 5 Daniel
    shift_scare_finale --> shift_complete: 12s glass slam & retreat done
    lockdown_prep --> lockdown_hunt: Prep timer hits 0s (or E skips prep)
    lockdown_hunt --> caught_jumpscare: Substitute capture radius hit
    lockdown_hunt --> night5_choice: Hunt timer hits 0s on Night 5
    lockdown_hunt --> shift_complete: Hunt timer hits 0s (Nights 1-4 & Endless)
    caught_jumpscare --> game_over: 1.55s grab_scream completes
    game_over --> briefing: Retry Night (1-click)
    game_over --> menu: Return to Title
    night5_choice --> ending_epilogue: Choice clicked (BURN / ABSENT / SEAT_21)
    ending_epilogue --> menu: Title Screen
    ending_epilogue --> briefing: Start Endless Mode
    shift_complete --> briefing: Next Night / Replay
    shift_complete --> menu: Title Screen
```

### Exhaustive 14-State Specification Table

| State | Entry Actions | Per-Tick Logic | Allowed Inputs | Exit Triggers & Next State | Timers | Primary Audio Cues |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `menu` | Freeze player, unlock cursor, hide NightShift HUD, show Title Menu | Idle booth ambient sway | Click Start / Continue / Endless / Settings / EN-O‘Z | Start/Continue/Endless → `briefing` | None | Room ambience idle |
| `briefing` | Spawn at `(0, 1.65, 2.55)` yaw `π`; set `deskLampOn = true`; start desk phone ring | Ring phone every `2.6s`; if answered play brief subtitle & voice cue | `WASD`, look, `L` (lamp), `F` (flashlight), `E` (answer/skip), `Esc` (pause) | Auto after `10.0s` (or `4.0s` after pickup, or press `E` twice) → `chores_idle` | `briefingTimer = 10.0s` | `phone_ring`, `phone_pickup` |
| `chores_idle` | Activate scheduled chore if due (else start short quiet breather); advance clock | Tick chore overdue timer (`> 45s` spawns disturbance); trigger non-hunt Substitute vestibule/window glimpse | Full movement, sprint, crouch, `E` (tap/hold chore/props), `F`, `L`, `Q`, `G`, `Esc` | Chore completed (or breather ends when no chore pending) → `visitor_approach` | Breather `6.0s` (N1–N2), `4.5s` (N3–N5); Chore overdue `45.0s` | Chore-specific cues, `glass_knock` |
| `visitor_approach` | Spawn next planned visitor at `(0, 0, 7.2)` moving toward `(0, 0, 4.95)` | Walk/ride/crawl animation at archetype speed; bell ding on arrival for Bicycle Boy | Full movement, `F`, `L`, `Q`, `G`, `Esc` (verdict locked until stopped) | Visitor reaches stop (`dist < 0.08m`) → `desk_check` | `3.5s–6.5s` depending on archetype speed | `footstep` / `bell_ding` / `footstep_ceiling`, `glass_knock` |
| `desk_check` | Show docked left/bottom inspection HUD; unlock mouse cursor **without auto-pausing** (if player is in booth); enable reflection renderer | **WORLD STAYS LIVE**: breathing, neck tilt, reflection anomaly, shadows, phone calls, impatience timer, delayed Q&A typing | `1/2/3` (Q&A), `Tab` (toggle CRT), `L` (lamp), `Q` (DSLR), `V` (Approve), `R` (Quarantine), `G` (draw/holster UV), `LMB` (fire UV if drawn / drag-look on canvas), `RMB` (drag-look), `WASD` (walking away > `3.5m` closes docked panel temporarily without dismissing visitor), `Esc` | `APPROVE`/`QUARANTINE`/`FLARE` or impatience timeout → `verdict_resolve` | Impatience: `90s` (N1–N3), `75s` (N4–N5), `70s` (Endless); soft knock `45s`, hard knock `70s` (or `55s`) | `crt_toggle`, `dslr_snap`, `lamp_click`, `glass_knock`, `flare_draw` |
| `verdict_resolve` | Hide inspection HUD; save `RecurringVisitorMemory` decision; compute hidden `incidentLevel` delta; trigger animations (walk out / shutter slam / flare dissolve / dead silence) | Wait for resolve beat animation before advancing | Movement, `L`, `F`, `Q`, `Esc` (verdict buttons locked) | Immediate lockdown rule → `lockdown_prep`; last safe visitor (N1–N4, 0 lockdowns) → `shift_scare_finale`; last safe (Endless) → `shift_complete`; else → `chores_idle` | Approve walk-out `2.2s`; Shutter close/hold/open `0.45s + 2.4s + 0.6s = 3.45s`; UV mimic dissolve `1.8s`; UV human dead silence `1.5s`; Wrong quarantine beat `2.6s` | `stamp_approve`, `shutter_slam` + `shutter_open`, `flare_fire`, `lockdown_alarm` |
| `lockdown_prep` | Switch lighting to `lockdown_prep_red`; unlock plank stack, snare box, Entry A/B barricade points, lockers, and light switches; sound alarm pulse | Count down prep timer; remote bangs start softly at `t <= 8s`; player sprints, grabs planks/snare, nails doors, hides | Full movement, sprint, crouch, `E` (tap/hold), `F`, `L`, `G`+`LMB` (stun ready), `Q`, `Esc` | Timer hits `0s` OR press `Space` while inside a locker with `>= 5s` left (optional skip-to-hunt) → `lockdown_hunt` | `45.0s` (N1–N3), `40.0s` (N4), `35.0s` (N5), `Math.max(28, 45 - (n-1)*2)` (Endless) | `lockdown_alarm`, `plank_pickup`, `plank_nail`, `snare_place`, `locker_enter`, `heartbeat` |
| `lockdown_hunt` | Spawn Substitute outside Entry A or Entry B (preferring unplanked or player-farthest entry); switch lighting to `lockdown_hunt`; keep `SubstituteChaseAI` active | Tick 12-state Hunt FSM, noise/sight/mic detection, plank bangs, snare trigger, flare stun, dawn countdown | Full movement, sprint, crouch, `E` (locker/repair plank), `F`, `L`, `G`+`LMB` (stun Substitute), `Q` (noise), `Esc` | Capture check passes → `caught_jumpscare`; hunt timer hits `0s` on Night 5 → `night5_choice`; hunt timer hits `0s` otherwise → `shift_complete` | `45.0s` (N1), `50.0s` (N2), `55.0s` (N3), `60.0s` (N4–N5), `Math.min(75, 45 + (n-1)*4)` (Endless) | `plank_bang`, `plank_break`, `snare_snap`, `locker_rip`, `substitute_breath`, `substitute_rasp`, `heartbeat` |
| `caught_jumpscare` | Freeze player; force camera toward Substitute; play `1550ms` close-up choreography (doc `05` Section 4) | Blend jaw/split morphs, rim light, camera shake, hard black cut at `1400ms` | None (uninterruptible `1.55s`) | Timer `1.55s` → `game_over` | `1.55s` | `jumpscare_hit`, `shoulder_grab`, `substitute_rasp` |
| `shift_scare_finale` | Nights 1–4 **zero-lockdown** reward scare: dim fluorescents, Substitute rushes vestibule glass (`5:50 AM`), slams glass violently, cracks glass decal, vanishes into dark | Wait for `12.0s` tension + retreat beat | Movement, `L`, `F`, `Q`, `Esc` | Timer `12.0s` → `shift_complete` | `12.0s` (`4.0s` approach + `0.4s` slam + `7.6s` silence/breath) | `glass_slam`, `stinger`, `fluorescent_buzz`, `shift_bell` |
| `shift_complete` | Unlock cursor; save `NightShiftSave` (`highestUnlockedNight`, recurring memory, casualties, clues, Endless streak); play `6:00 AM` school bell; display punch-card debrief | Wait for button click | Click Next Night / Retry Night / Title Menu | Next Night → `briefing`; Retry → `briefing`; Title → `menu` | None | `shift_bell` |
| `night5_choice` | Fade into **Seat 21 Final Attendance** booth view (casualty desks empty, missed mimics watching from dark corridor); show 3 clear choice buttons | Subtle breathing & distant fluorescent hum | Click `BURN_REGISTER` / `STAMP_ABSENT` / `SIGN_SEAT_21` | Choice clicked → `ending_epilogue` (unlocks Endless Mode permanently) | None | `amb_dread_drone`, `chalk_scratch` |
| `ending_epilogue` | Display ending title, consequence-aware epilogue, campaign stats (`casualties`, `missedMimics`, `continuityClues`, `bicycleBoyOutcome`), unlocked Endless badge | Subtle slow camera drift | Click Start Endless / Title Menu | Endless → `briefing` (night `1`, `mode: 'endless'`); Title → `menu` | None | `pa_chime`, `shift_bell` |
| `game_over` | Unlock cursor; show clean red-stamped `SHIFT TERMINATED` card with cause (`CAUGHT BY THE SUBSTITUTE` / `LOCKED IN`) + instant 1-click **Retry Night** | None | Click Retry Night / Title Menu | Retry → `briefing` (same night, reset night-local state); Title → `menu` | None | Silence / faint `amb_fluorescent_hum` |

---

## 2. Complete Controls & Input Matrix

| Input | Action | Mode | Active States | Details |
| :--- | :--- | :--- | :--- | :--- |
| `W / A / S / D` or Arrows | Move | Hold | All playable states | Relative to camera yaw |
| `Shift` (`ShiftLeft` / `ShiftRight`) | **Sprint** | Hold | `chores_idle`, `visitor_approach`, `lockdown_prep`, `lockdown_hunt`, `shift_scare_finale` | `4.85 m/s`, drains stamina `22/s`, `+7°` FOV kick |
| `AltLeft` | Slow walk | Hold | All playable states | `1.45 m/s`, quiet footsteps (`3.2m` noise); preserves existing `InputSnapshot.slowWalk` contract |
| `Ctrl` / `X` | Crouch (hold / toggle) | Hold / Tap | All playable states | `1.25 m/s`, eye height `1.07m`, `-2°` FOV, quiet footsteps (`1.8m` noise) |
| Mouse move | Look | Continuous | Pointer-locked OR `RMB`/canvas-drag | Sensitivity from `SettingsStore` (`0.4×..2.0×`) |
| `E` | Interact (contextual) | Tap or Hold | Playable states | Tap: answer/skip phone, enter/exit locker, pick up plank/snare/UV cartridge, flip wall light. Hold: bolt door (`1.5s`), wipe handprints (`1.8s`), restore breaker (`2.0s`), nail plank (`1.2s`), place snare (`0.9s`). |
| `F` | Toggle Flashlight | Tap | Playable states (except inside locker forces OFF) | Narrow harsh beam (`Math.PI / 6.8`), `3.0m` noise click |
| `L` | Toggle Desk Lamp | Tap | Inside booth (`dist` to lamp `< 3.5m`) OR during `desk_check` | Reveals/hides reception glass reflection (`0.44` vs `0.04`) |
| `Tab` | Toggle 4-Line CRT Panel | Tap | `desk_check` | Shows/hides docked CRT record (`e.preventDefault()`) |
| `1` / `2` / `3` | Ask Q&A Question 1 / 2 / 3 | Tap | `desk_check` | Triggers typing reply (`0.4s` normal, `2.2s` delayed tell) |
| `Q` | Photograph (DSLR Snapshot) | Tap | All playable states | Real dual-render snapshot; `0.18s` flash, `1.5s` cooldown, `6.0m` hunt noise |
| `V` | **APPROVE** Visitor | Tap | `desk_check` | Principal Verdict: admit visitor |
| `R` | **QUARANTINE** Visitor (Shutter) | Tap | `desk_check` | Principal Verdict: slam rolling steel containment shutter |
| `G` | Draw / Holster Halcyon UV Flare | Tap | All playable states (except inside locker) | `0.28s` slide-up draw/holster; stays drawn across `desk_check` & `lockdown_hunt` |
| `LMB` (while flare drawn) | Fire Halcyon UV Flare | Tap | `desk_check`, `lockdown_prep`, `lockdown_hunt` | Fires across desk at visitor OR `6.5m` forward cone at Substitute |
| `RMB` hold | Free-look while cursor unlocked | Hold | `desk_check` | Lets players look at reflection/corridor while inspecting ID/CRT |
| `Space` | Fast-forward lockdown prep (inside locker only) | Tap | `lockdown_prep` (`inLocker && prepTimer >= 5s`) | Immediately triggers `lockdown_hunt` |
| `Esc` | Pause / Close Settings | Tap | Any active state | Closes Settings popover first, else toggles Pause overlay |

> **Pointer-Lock Rule (Critical Bug Guard):**
> In Classic Mode, `onPointerLockLost` auto-pauses immediately. In Night-Shift Mode, **entering `desk_check` intentionally calls `document.exitPointerLock()`** so the player can click docked `APPROVE`, `QUARANTINE`, `Q&A`, `CRT`, `DSLR`, `UV`, or `MIC` buttons effortlessly. Therefore `onPointerLockLost` MUST **NOT** pause during `desk_check`, `night5_choice`, `ending_epilogue`, `shift_complete`, `game_over`, or when `intentionalUnlock === true`. Pressing `Esc` always opens Pause.

---

## 3. Separated 4-Tool System (Exact Contracts)

1. **`INSPECT` (Information Gathering — `ID Card`, `4-Line CRT`, `3 Q&A`, `Desk Lamp`)**
   - **ID Card (docked left):** Always visible during `desk_check`. Portrait (`128×128` RGB555 face texture or swapped photo anomaly), 4 bold fields (`NAME`, `ID CODE`, `ROOM / AGE`, `ISSUED`), plus bottom visual barcode strip (crisp bars OR unmistakable `MISSING` dashed void).
   - **4-Line CRT Registry (docked below ID, toggleable with `Tab`):** Exactly **4 scannable lines** — never paragraphs:
     - `NAME / ID:` (e.g., `OLIVER HAYES · AB-204-06`)
     - `STATUS:` (`ACTIVE` | `DECEASED (1994)` | `MISSING (1994)` | `UNKNOWN`)
     - `AGE / ROOM:` (e.g., `15 · RM 204`)
     - `NOTE:` (max 6 words, e.g., `LEFT-HANDED · MOTHER: E. HAYES`)
   - **3 Quick Q&A Chips (`1` / `2` / `3`):** Asking triggers a crisp 1–2 line subtitle below the glass. Normal reply types in `0.4s`; if the visitor has the `delayed_reaction` tell, they stare silently for `2.2s` before answering. Asking does **not** lock movement or block the reflection.
   - **Desk Lamp (`L`):** Flips the warm brass desk lamp (`0.44` glass reflection opacity ON vs `0.04` OFF). Essential to spot `lagged_head`, `staring_while_away`, `extra_figure`, and `booth_intruder`.

2. **`PHOTOGRAPH` (`Q` — DSLR Evidence Capture)**
   - Flashes a clean white strobe (`0.18s`), emits `dslr_snap`, cooldown `1.5s`.
   - Captures a **real WebGL frame** using single-tick dual-render (`camera.layers` / temporary texture swap, see doc `02` Section 6) so the live world never glitches.
   - Displays a Polaroid-style preview pinned bottom-right for `6.0s` (click thumbnail anytime during `desk_check` to zoom-toggle the latest photo).
   - During `lockdown_hunt`, snapping the DSLR emits `6.0m` noise (can lure The Substitute if you flash inside a hallway).

3. **`APPROVE` (`V`) vs. `QUARANTINE` (`R`) — Principal Verdicts**
   - **`APPROVE`:** Green rubber stamp audio/pulse, visitor turns and walks out toward vestibule exit (or slips past if mimic).
   - **`QUARANTINE`:** Heavy rolling steel containment shutter slams down over the glass in `0.45s` (`y: 2.38 → 1.05`), holds closed `2.4s`, then reopens in `0.6s` (empty exterior vestibule).

4. **`HALCYON UV FLARE` (`G` draw / `LMB` fire — Last-Resort Containment)**
   - **Lore:** Proprietary **Halcyon Bio-Optical Containment Launcher** mounted beneath Daniel's reception counter. Fires high-output 365nm magnesium-UV cartridges that disrupt Continuity mimic coherence. **Never** framed as a firearm/gunshot in UI or copy.
   - **Timings:** Draw `0.28s`, muzzle flash `PointLight` peak `18.0` decaying linearly over `0.55s` (violet-white `0xd9b8ff`), recoil kick (`pitch +0.095 rad`, recover `0.35s`), 5 expanding translucent smoke puffs rising `1.4s`, holster `0.22s`.
   - **Empty cartridge:** Clicking `LMB` at `0` ammo triggers dry metallic click (`flare_empty`) + brief HUD flash `0 UV — CHECK UTILITY CRATE`.
   - **Restock:** One dark West Utility Room crate holds `+1` spare cartridge per night (total `3` usable on Nights 1–2, `4` on Nights 3–5).
   - **During `desk_check`:** Blasting a **mimic** dissolves it into smoke with shriek/rasp (`-1` ammo, safe!). Blasting a **human / harmless anomaly** drops the room into `1.5s` dead silence, triggers immediate `lockdown_prep`, and pushes their ID to `casualtyIds` (`-1` ammo).
   - **During `lockdown_hunt`:** Firing within `6.5m` of The Substitute inside a `±42°` camera forward cone **stuns it for `5.0s`** (`stunned_flare`, recoils covering face, `-1` ammo). Does not kill it.

---

## 4. Hidden `incidentLevel` & Consequence Matrix

> `incidentLevel` is **strictly hidden** — never print a numeric meter or `"MIMIC!"` label on HUD. Players feel it through flickering lights, whispers, restless shadows, and audio dread.

| Player Action | Target Ground Truth | Immediate Result | `incidentLevel` Delta | Persistent Memory / Stats |
| :--- | :--- | :--- | :---: | :--- |
| **`APPROVE`** | `human` or `harmless_anomaly` | Visitor smiles/nods & leaves safely; clock advances | `+0` | Record `'approved'`; `approvedCorrect++` |
| **`APPROVE`** | `mimic` | Mimic slips into building; lights strobe red; **IMMEDIATE `lockdown_prep`** (mimic silhouette joins hunt tension & adds to Night 5 waiting figures) | Force `>= 3` | Record `'approved'`; `missedMimicCount++` |
| **`QUARANTINE`** | `mimic` | Shutter slams; muffled scrape behind steel; visitor gone when shutter lifts | `+0` | Record `'quarantined'`; `quarantinedCorrect++` |
| **`QUARANTINE`** | `human` or `harmless_anomaly` | Shutter slams; muffled pounding / frightened cry; permanent trust drop & casualty on record | `+1` (first wrong) / `+2` (if `>= 1` already) | Record `'quarantined'`; push `casualtyIds` if human (note: recurring `Bicycle Boy` survives with bruised bike & anger!) |
| **`HALCYON UV FLARE`** | `mimic` | Blinding flash + shriek + violet smoke dissolve; `-1` cartridge; visitor banished | `+0` | Record `'flared'`; `flaredMimics++` |
| **`HALCYON UV FLARE`** | `human` or `harmless_anomaly` | Blinding flash → **`1.5s` dead silence** → **IMMEDIATE `lockdown_prep`**; `-1` cartridge | Force `>= 3` | Record `'flared'`; push `casualtyIds` (permanent; Bicycle Boy remembers being shot with UV light!) |
| **`IGNORE` (timeout)** | `human` or `harmless_anomaly` | Visitor sighs/knocks hard and walks off into rain | `+0` (soft fault: `ignoredCount++`) | Record `'ignored'` |
| **`IGNORE` (timeout)** | `mimic` | Mimic taps glass twice and melts into dark vestibule | `+1` | Record `'ignored'`; `missedMimicCount++` |

**Escalation Ladder (evaluated after every non-forced action):**
- `incidentLevel === 0`: Normal dark baseline.
- `incidentLevel === 1`: Warning disturbance — subtle single fluorescent sputter, distant PA chime echo, harsher ambient hum, red stamp note in debrief.
- `incidentLevel === 2`: Active interference — Substitute briefly appears in **center corridor doorway** behind Daniel during next chore/check, lights dip more frequently, extra knock on glass.
- `incidentLevel >= 3`: **Immediate `lockdown_prep`** (lights cut to emergency red, alarm pulses, doors rattle).

---

## 5. Visitor Impatience & `ignore` Rule

- Impatience clock starts on entering `desk_check`.
- **Nights 1–3:** `90.0s` total (`45s` soft knock + idle shift; `70s` hard double-knock + impatient subtitle; `90s` forced `ignore` departure).
- **Nights 4–5:** `75.0s` total (`35s` soft knock; `55s` hard double-knock; `75s` forced `ignore` departure).
- **Endless Mode:** `Math.max(55, 85 - (night - 1) * 4)` seconds.
- Opening the DSLR, asking Q&A, or toggling the lamp does **not** reset impatience (only keeps the encounter tense and brisk).

---

## 6. Player Movement, Stamina, Crouch, FOV & Flashlight Math

| Parameter | Exact Value | Notes |
| :--- | :---: | :--- |
| Crouch speed | `1.25 m/s` | `Ctrl` hold or `X` toggle |
| Slow-walk speed | `1.45 m/s` | `AltLeft` hold (preserves `InputSnapshot.slowWalk`) |
| Walk speed | `2.65 m/s` | Default `WASD` |
| **Sprint speed** | **`4.85 m/s`** | `Shift` hold when `!crouching && !exhausted && moving` |
| Capsule radius | `0.34 m` | Matches `CollisionSystem.resolveMovement` |
| Raycast interact reach | `2.75 m` | Matches `PlayerController.findFocusedInteractable` |
| Stamina range | `0 .. 100` | Initial `100` |
| Stamina drain (sprinting) | `22.0 / s` | ~`4.5s` full sprint burst |
| Stamina regen delay | `1.10 s` | Starts after sprint ends |
| Stamina regen rate | `16.0 / s` idle · `11.0 / s` walking | Always pauses while sprinting |
| Exhaustion hysteresis | Lock at `<= 0` → unlock at `>= 25` | Plays heavy breath cue; prevents rapid sprint stutter |
| Eye height (standing / crouch) | `1.65 m` / `1.07 m` | Lerp rate `dt * 9.0` |
| Base FOV / Sprint / Crouch / DSLR | `64°` / `71°` (`+7°`) / `62°` (`-2°`) / `46°` | Passed through `AtmosphereController.computeTargetFov(tension, staring, viewfinder, sprinting)` |
| Night-Shift Flashlight (`SpotLight`) | `0xfff1d6`, intensity `12.5`, dist `18.0`, angle `Math.PI / 6.8` (`~26.5°`), penumbra `0.52`, decay `1.8`, shadow `1024×1024` | Automatically turns OFF when entering a locker |

---

## 7. Four Horror-Generating Chores

| Chore ID | Zone & Target | Action | Duration | Visual / Audio Staging | Overdue Escalation (`> 45s`) |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`rattling_door`** | North Fire Exit (`Entry B`, `z = -6.8`) | Hold `E` to slide iron bolt | `1.5 s` | Door shakes `±0.025m` on Z with rhythmic `distant_knock` + `chair_scrape`; stops cleanly when bolted | Substitute shadow slams past window; `incidentLevel` stays unchanged (pure dread) until visitor arrives |
| **`handprints`** | Outer Reception Glass (`z = +4.22`) | Hold `E` from booth inside (`glass_smudge`) | `1.8 s` | Translucent dark wet handprint decal fades in **while player watches** (`0 → 0.85` opacity); **Substitute silhouette crosses front vestibule** right behind the decal | Handprints multiply & smudge obscures 40% of glass view during next visitor check |
| **`breaker`** | West Utility Room (`x = -7.35, z = -2.6`) | Hold `E` on breaker box | `2.0 s` | Corridor & booth fluorescents **snap off** (`blackout` cue); emergency LED turns red; **dark silhouette sweeps across center archway** while walking in | Forces player to inspect next visitor with flashlight + desk lamp only until flipped |
| **`phone`** *(+ Night 4 `disconnected_handset`)* | Booth Desk Phone (`x = -0.82, y = 0.81, z = 3.56`) — Night 4 handset spawns in **East Detention** on floor `(5.8, 0.08, -2.5)` | Tap `E` | Instant pickup + `4.0–7.5s` line | Rotary ring every `2.6s`; caller delivers critical lore/warnings (see doc `04` verbatim scripts); Night 4 forces leaving the booth to retrieve the screaming cord-cut handset | Rings louder (`+35%` gain), slows breathing; auto-plays through PA speaker if ignored `> 50s` |

---

## 8. Lockdown Prep & Breach Hunt Mechanics

### Defensive Resources (Lean Initial Counts)
- **Wood Plank Stack** (West Utility Room): **`4` total planks per night**, player carries max **`2`**. Hold `E` `1.2s` at Entry A or Entry B to nail `1` plank.
  - Max **`2` planks per entry** (`Entry A` Front Door, `Entry B` North Fire Exit).
  - Each plank absorbs **`3` heavy bangs** (`~1.8s` per bang = **`~5.4s` delay per plank**; `2` planks = **`~10.8s`**).
- **Chalk/Salt Snare Box** (East Detention Room): **`1` snare per night**, player carries max **`1`**. Hold `E` `0.9s` on center corridor snare marker `(0, 0.02, -0.6)` to arm.
  - Stepping over it stuns The Substitute for **`4.5s`** (`stunned_snare`) with loud `snare_snap` + `substitute_rasp` and consumes the snare.
- **2 Hiding Lockers** (`Locker #1` West Utility, `Locker #2` East Detention): Tap `E` to step in/out (`0.3s` transition).
  - Forces flashlight OFF, restricts head look to **`±35°` yaw / `±15°` pitch**, applies crisp vertical **slatted metal peephole vignette** (dark steel slats with clear center gap).
  - **Locker Detection Truth Table:**
    - Safe (ignored by Substitute): `flashlight === false && !sawPlayerEnter && !micSpiking`
    - **Ripped open → `caught_jumpscare`:** `sawPlayerEnter === true` OR `flashlight === true` (within `9.5m` LOS) OR `micSpiking === true` (within `14.0m`, Substitute walks to `check_locker` and rips door open!).
- **Light Switches:**
  - Desk Lamp (`L` or click on lamp inside booth) — controls glass reflection & warm booth visibility.
  - East Wall Corridor Switch (tap `E`) — toggles cold fluorescent ceiling strips (`1.0` vs `0.15` emergency glow). Turning corridor lights OFF lowers Substitute sight range to `0.62×`.
- **Entry A Breach Side-Door Rule:** When The Substitute finishes breaking Entry A (Front Door) and enters the vestibule, the booth's **side staff door** (`x = 2.0, z = 2.9`) automatically snaps open (removing collider `booth_side_door`) so both player and `SubstituteChaseAI` can navigate freely between the vestibule and booth.

---

## 9. Optional Live Microphone Detection (`MicDetector.ts`)

- **Default:** `OFF`. **NEVER** invokes `getUserMedia` on page load or shift start.
- **Activation:** Only inside explicit click on top-bar `MIC: OFF` pill.
- **Privacy guarantee:** 100% local Web Audio `AnalyserNode` (`fftSize = 2048`). Zero recording, zero upload, zero localStorage audio buffers. Tooltip / popover explicitly reads: *"Local only — never recorded or sent."*
- **Status enum:** `'off' | 'active' | 'denied' | 'unsupported'`. Denied/unsupported displays a clean non-blocking toast and keeps the game 100% playable with zero penalty.
- **Detection math:**
  - Computes RMS amplitude $r = \sqrt{\frac{1}{N} \sum_{i=0}^{N-1} x_i^2}$ where $x_i = (\text{sample}_i - 128) / 128$.
  - Smoothed display meter: `level01 = Math.min(1, r * 3.2)` with exponential decay `0.85`.
  - User-adjustable threshold slider: `0.08 .. 0.65` (default **`0.24`**).
  - Spike triggers `isSpiking = true` after `r >= threshold` is held continuously for **`>= 0.18s`** (avoids false positives from single mouse clicks or desk bumps), with `1.0s` cooldown.
- **Gameplay effect (only during `lockdown_prep` & `lockdown_hunt`):** Emits **`14.0m` noise lure** directly to `SubstituteChaseAI`. Inside a locker, a spike causes The Substitute to transition to `check_locker` and inspect that exact locker!

---

## 10. Clock Display, Save Schema, Retry & QA URL Params

### Clock Mapping (`12:00 AM` → `6:00 AM`)
- Advances cleanly across visitors (`0..visitorCount`) and chores:
  - `briefing` → **`12:00 AM`**
  - Visitor index `i` (0-based of `N` total): `hourIndex = (i / N) * 5.2` (maps cleanly across `12:00 AM → 5:15 AM`)
  - `lockdown_prep` → **`5:30 AM`**, `lockdown_hunt` → **`5:45 AM`** (pulses crimson)
  - `shift_scare_finale` → **`5:50 AM`**
  - `shift_complete` → **`6:00 AM`**

### Persistence Schema (`localStorage` key: `tla_nightshift_v1`)
```ts
export interface NightShiftSave {
  readonly schemaVersion: 1;
  readonly highestUnlockedNight: number; // 1..5
  readonly storyCompleted: boolean; // true after Night 5 ending -> unlocks Endless Mode
  readonly endlessUnlocked: boolean;
  readonly endlessBestNight: number;
  readonly totalRuns: number;
  readonly recurringMemory: Readonly<Record<string, RecurringVisitorMemory>>;
  readonly casualtyIds: readonly string[]; // permanent human/harmless casualties emptying Night 5 desks
  readonly missedMimicCount: number; // adds shadowy figures waiting on Night 5
  readonly continuityCluesFound: readonly string[]; // unlocked phone/chalkboard clue IDs
  readonly micThreshold: number; // 0.08..0.65 (default 0.24; mic itself ALWAYS boots OFF)
}
```

### Retry Night Reset vs. Keep Table
| Field | On `Retry Night` (after `caught_jumpscare`) |
| :--- | :--- |
| Current night's `incidentLevel`, chores, plank placements, snare, UV crate, timer | **Reset to start-of-night defaults** |
| Memory decisions made during the *failed attempt* | **Rolled back** to start-of-night snapshot (prevents duplicate `appearances++`!) |
| Casualties & `missedMimicCount` from *earlier* completed nights | **Kept** |
| `micThreshold` & `SettingsStore` (language, volume, sensitivity) | **Kept** |

### QA URL Parameters (Dev & Browser Testing Only)
- `?mode=nightshift` *(default)* | `?mode=classic` *(loads preserved 5-period mode)*
- `&night=1..5` — boot directly into Night `N`
- `&visitor=0..5` — skip directly to visitor slot index (auto-places visitor at desk if combined with `&skipBrief=1`)
- `&skipBrief=1` — bypass 10s phone briefing into active `chores_idle` / `desk_check`
- `&lockdown=1` — jump directly into `lockdown_prep` (or `&lockdown=hunt` for immediate breach)
- `&endless=1` — test Endless Mode directly without clearing Night 5

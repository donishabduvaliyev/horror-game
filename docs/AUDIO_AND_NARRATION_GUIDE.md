# Audio, Predatory Narration & Free Real SFX Production Guide

All cheap procedural Web Audio synths have been removed from [SpatialAudioEngine.ts](file:///Users/a1/Desktop/horror-game/src/audio/SpatialAudioEngine.ts). The game now plays **only real recorded audio files** (your ElevenLabs MP3s + free CC0/Pixabay real-world SFX), automatically routed through a live Web Audio horror DSP rack (1994 tape bandpass -> skull-presence EQ -> *Hellblade* dual-voice binaural shadow echo -> hallway convolution reverb -> behind-the-door children's distance muffling).

---

## Part 1 — Predatory Narrator Script (ElevenLabs Web UI OR API)

### Voice Setup in ElevenLabs
- **Model:** **Eleven v3** (supports `[whispers]`, `[sighs]`, `[pause]`, `[soft chuckle]` emotion tags)
- **Recommended Voice Library Tags:** Search ElevenLabs Voice Library for `Dark Storyteller`, `Suspense Narrator`, `Creepy Whisper`, or deep calm baritone voices with intimate breath texture (e.g. a calm documentary narrator whose low register drops effortlessly into close-mic whispers).
- **Recommended Sliders (Manual Web UI):**
  - **Stage 1 (Lines 01–04 — Calm & Helpful):** Stability `38–42%` · Similarity `82%` · Style Exaggeration `28–38%` · Speaker Boost **ON**
  - **Stage 2 (Lines 05–09 — Cold & Unsettling):** Stability `28–32%` · Similarity `84%` · Style Exaggeration `44–50%` · Speaker Boost **ON**
  - **Stage 3–4 (Lines 10–16 — Gaslighting, Binaural Whispers & Mask Off):** Stability `22–28%` · Similarity `85–88%` · Style Exaggeration `52–62%` · Speaker Boost **ON**

Drop downloaded MP3 files into `public/assets/audio/narration/` (or `public/assets/audio/narration/uz/` for Uzbek — see [AUDIO_AND_NARRATION_GUIDE_UZ.md](file:///Users/a1/Desktop/horror-game/docs/AUDIO_AND_NARRATION_GUIDE_UZ.md)) using the exact filenames below (OR generate all 16 automatically via `ELEVENLABS_API_KEY=... npm run assets:audio`).

| Exact Filename (`public/assets/audio/narration/...`) | Stage | Trigger Moment | Copy-Paste ElevenLabs Text (with Eleven v3 Tags) |
| --- | --- | --- | --- |
| `nar_01_apartment.mp3` | 1 (Calm) | Game start in Apartment | `[calm, warm] Just a routine survey before sunrise, Daniel. [softly] Keys and camera are on the desk... nothing to hurry for.` |
| `nar_02_gate.mp3` | 1 (Calm) | Arriving outside Alderbrook Gate | `[calm, measured] Alderbrook closed November fourteenth, nineteen ninety-four. [pause] Look close... someone left a second-floor light burning for you.` |
| `nar_03_reception.mp3` | 1 (Calm) | Entering Reception Hall | `[quietly] Twenty desks on the charter, yet they kept buying chalk after closing day. Check the ledger if you want, then head down the main corridor.` |
| `nar_04_corridor_first.mp3` | 1 (Calm) | First pass in Main Corridor | `Straight ahead to Classroom two-zero-four. [softly] Notice how warm the air still feels... as if the bell only rang a minute ago.` |
| `nar_05_room204_entry.mp3` | 2 (Cracks) | Entering Classroom 204 | `[softly, uneasy] Count the desks before you raise your lens, Daniel. Twenty for the roll... [whispers] tell me if you notice why there is one spare chair.` |
| `nar_06_chair_anomaly.mp3` | 2 (Cracks) | Opening the anomalous 204 photo | `[cold, darkly amused] You turned around and it was gone. Still sure your camera is only showing things inside the room?` |
| `nar_07_corridor_shifted.mp3` | 2 (Cracks) | Layer 2+ Main Corridor | `[low voice] Funny how hallways stretch when you look away. Two-zero-five and two-zero-six were not locked yesterday... go see who sits there.` |
| `nar_08_hesitation.mp3` | 2 (Cracks) | Standing still 22s+ inside school | `[whispers] Why did you stop walking? We can both hear the footsteps behind that door... unless you would rather stay here in the dark.` |
| `nar_09_room205_peek.mp3` | 2 (Cracks) | After Classroom 205 window peek vanishes | `[soft chuckle] Relax... that was only your reflection in the observation glass. Did it take a little too long to step out of frame?` |
| `nar_10_exit_lie.mp3` | 3 (Gaslight) | Returning to Main Corridor in Layer 2+ | `[persuasive, gentle] You have enough photographs for Halcyon. Turn back toward Reception right now—the front courtyard doors are open. [whispers] I promise.` |
| `nar_11_exit_mock.mp3` | 3 (Dual-Voice) | Falling for the lie at Reception Exit Doors | `[sighs, darkly amused] Oh, Daniel... you really believed the street was still outside that glass. [cold] Why did you think anyone leaves before the bell?` |
| `nar_12_infinite_wing.mp3` | 3 (Dual-Voice) | Entering Infinite North Wing | `[intimate, taunting] North if it looks normal, south when it lies—read carefully. Three right turns to wake up... [whispers] though I so enjoy watching you circle.` |
| `nar_13_loop_reset.mp3` | 3 (Dual-Voice) | Wrong turn resets Infinite Loop | `[cold] Wrong door. Did you forget what you saw five steps ago, or are you starting to remember why you came back here every night?` |
| `nar_14_pre_grab.mp3` | 4 (Mask Off) | Right before / as Shoulder-Grab turns camera | `[whispers, breathless] Don't turn around, Daniel... I'm standing right behind you. [soft rasp] Just stand still and let me mark you present.` |
| `nar_15_hall_entry.mp3` | 4 (Mask Off) | Entering The Attendance Hall | `[hollow, intimate] Twenty-one desks waiting in the dark. Look at your jacket cuff, Daniel—white chalk dust. I never had to look far to find you.` |
| `nar_16_register_final.mp3` | 4 (Mask Off) | Opening the Master Attendance Register | `[whispers, predatory] There is the ledger. Cross your own name out and walk into the rain... or take seat twenty-one, and stop pretending you ever went home.` |

---

## Part 2 — Free Real SFX Drop-In Guide (Pixabay / Freesound CC0 / Sonniss GDC)

Download real-world recordings (`.mp3`, `.wav`, or `.ogg`) into `public/assets/audio/sfx/`.
**Tip:** The game engine automatically filters and pitches `child_laugh_*` and `child_scream_*` to sound distant behind closed doors (`lowpass` + `0.85x–0.94x` pitch + left/right hallway reverb), so even normal realistic schoolyard recordings work chillingly well!

### Best Free Sources (Zero Attribution Hassle)
- **Pixabay Sound Effects (`pixabay.com/sound-effects/`):** Free for commercial/non-commercial games, no attribution required.
- **Freesound (`freesound.org`):** Filter search by **License -> Creative Commons 0 (CC0)** so zero attribution is required.
- **Sonniss GDC Game Audio Bundles (`sonniss.com/gameaudiogdc`):** Free Hollywood-grade commercial SFX archives.

### Exact SFX Drop-In Filenames (`public/assets/audio/sfx/...`)

| Filename | Recommended Search Query (Pixabay / Freesound CC0) | Purpose |
| --- | --- | --- |
| `child_laugh_01.mp3` | `creepy child laugh`, `little girl giggle echo` | Distant giggling behind closed school doors |
| `child_laugh_02.mp3` | `children laughing distant`, `kids giggling hallway` | Randomized second laugh variant |
| `child_laugh_03.mp3` | `child giggle whisper eerie` | Third laugh variant |
| `child_scream_01.mp3` | `distant child scream horror`, `girl scream echo` | Rare high-tension Layer 2+ scream down the hall |
| `child_scream_02.mp3` | `short distant scream muffled` | Second scream variant |
| `amb_rain_window.mp3` | `rain on window night traffic loop` | Loop — Apartment & Gate exterior ambience |
| `amb_school_hallway.mp3` | `fluorescent hum room tone empty hallway` | Loop — School interior cold room tone |
| `amb_dread_drone.mp3` | `dark sub bass horror drone ambient` | Loop — Swells smoothly as tension > 30% |
| `footstep.mp3` | `single footstep concrete shoe hard floor` | Walking stride on terrazzo corridor floor |
| `door.mp3` | `heavy wooden door latch creak close` | Opening school & classroom doors |
| `pickup.mp3` | `keys jingle pick up`, `camera pick up` | Picking up Keys / DSLR |
| `shutter.mp3` | `DSLR camera shutter click flash` | Taking inspection photos |
| `pa_chime.mp3` | `school bell three tone chime intercom` | School PA chime before announcements |
| `pa_voice.mp3` | *(Or generated via `npm run assets:audio`)* | Intercom announcement voice |
| `chair_scrape.mp3` | `wooden chair drag floor scrape` | Occlusion behind-your-back chair swap |
| `chalk_scratch.mp3` | `chalkboard chalk screech scratch` | Classroom 205 window vanish cue |
| `heartbeat.mp3` | `slow heavy human heartbeat thump` | High-tension pulse cue |
| `stinger.mp3` | `horror bowed metal screech stinger` | Substitute sighting reveal |
| `fluorescent_buzz.mp3` | `fluorescent light flicker buzz spark` | Ballast sputter synced to flickering lamps |
| `distant_knock.mp3` | `heavy three knocks wooden door echo` | Behind closed corridor doors |
| `shoulder_grab.mp3` | `cloth grab sudden thud horror hit` | Substitute grabs Daniel from behind |
| `substitute_rasp.mp3` | `inhuman dry throat rasp breath horror` | Face-to-face jaw snap reveal |
| `blackout.mp3` | `heavy electrical breaker switch power down` | Corridor lights cut to blackout |
| `drive_wipers.mp3` | `car interior rain windshield wipers` | Drive from apartment to school |

---

## Part 3 — Verify Everything You Added

Run:

```bash
npm run audio:check
```

This updates [available.json](file:///Users/a1/Desktop/horror-game/public/assets/audio/available.json) and prints exactly which Narration lines and SFX are installed vs still missing. *(During `npm run dev`, Vite also refreshes `/assets/audio/available.json` dynamically whenever you drop in new files.)*

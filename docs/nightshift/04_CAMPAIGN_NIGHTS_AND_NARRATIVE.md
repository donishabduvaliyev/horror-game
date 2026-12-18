# 04 — 5-Night Campaign, Verbatim Scripts, Seat 21 Finale & Endless Mode

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact `NightConfig` table, beat-by-beat pacing timelines, verbatim telephone & chalkboard scripts for **all 5 nights**, Night 5 **Seat 21** inverted-booth sequence, **all 3 endings**, `EncounterDirector` pool rules, and Endless Mode scaling formulas for `src/nightshift/NightShiftConfig.ts` and `src/nightshift/EncounterDirector.ts`. Never drop or rewrite authored story beats when implementing Milestone 1 or 2.

---

## 1. Canonical Lore Truth (Developer Reference Only — Never Dumped as Prose)

- **Alderbrook School No. 14** officially closed on **November 14, 1994** following an evening attendance incident.
- The **Continuity Project** attempted to guarantee nobody could ever disappear unnoticed by continuously logging identity, witnesses, and attendance. When the 21st student (**Daniel Mercer**, Seat 21, `AB-1994-021`) went missing from records, the system refused to mark him absent and began synthesizing identity copies — birthing **The Substitute**.
- **Halcyon** did not hire Daniel by accident: sending him back with a proprietary **Halcyon UV Containment Launcher** is the mechanism keeping the loop fed so Seat 21 is finally filled.
- Every night shift feels standalone, playful, and terrifying on the surface — while phone calls, chalkboards, recurring visitors, and DSLR photos quietly assemble the truth without a single wall-of-text document.

---

## 2. Exact `NightConfig` Table (Nights 1–5 · ~45–55 Min Total First Playthrough)

| Night | Target Time | Seed | Visitors | Mimics | Start UV | Prep (s) | Hunt (s) | Impatience (s) | Sub Speed (m/s) | Enabled Chores | Core Fear Identity |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **1** | `6–8 min` | `19940101` | `5` | `2` | `2` (`+1` crate) | `45` | `45` | `90` | `2.85` | `rattling_door`, `handprints`, `breaker`, `phone` | Learning the job, absurdity vs. danger, first threat |
| **2** | `7–9 min` | `19940202` | `5` | `2` | `2` (`+1` crate) | `45` | `50` | `90` | `3.05` | `breaker`, `handprints`, `phone`, `rattling_door` | Subtle impersonation, recurring memory, interference |
| **3** | `8–10 min` | `19940303` | `6` | `2` | `3` (`+1` crate) | `45` | `55` | `90` | `3.25` | `phone`, `breaker`, `rattling_door`, `handprints` | Unreliable records, Continuity Project, phone deception |
| **4** | `8–10 min` | `19940404` | `6` | `3` | `3` (`+1` crate) | `40` | `60` | `75` | `3.50` | `disconnected_handset`, `breaker`, `handprints`, `rattling_door` | Active deception, traitor bait, relentless stalking |
| **5** | `10–12 min` | `19940505` | `4` *(3 + You)* | `2` + Climax | `3` (`+1` crate) | `35` | `60` | `75` | `3.75` | `phone`, `breaker` | **Daniel's doppelgänger, Seat 21, final decision** |

---

## 3. Night 1 — Complete Beat-by-Beat Script (`6–8 min` · Milestone 1)

> **Includes the mandatory 3-Visitor Identity Test** (*Bicycle Boy* harmless anomaly + *Ceiling Walker* scary harmless anomaly + *Perfect Visitor Elena Brooks* charming mimic) embedded in a full shift.

1. **`12:00 AM` — Phone Call 1 (Briefing, `10s`, skip with `E`):**
   - *"Halcyon dispatch. Welcome to Alderbrook desk. Check IDs, match the green CRT, watch the glass with your lamp on. Never wave through a dead record. The purple launcher under the counter is for emergencies only—count your cartridges."*
2. **`12:15 AM` — Visitor 1:** `Hannah Ellis` (`vis_hannah_ellis`, **Human**, harmless nervous fidget). Teaches normal `ID + CRT + Q&A → APPROVE`.
3. **`1:00 AM` — Chore 1:** `rattling_door` (North Fire Exit B shakes; walk back, hold `E` `1.5s` to bolt; distant `chair_scrape` echoes down North Corridor).
4. **`1:30 AM` — Visitor 2:** `Leo Parker / The Bicycle Boy` (`vis_bicycle_boy`, **Recurring Harmless Anomaly**, stage `1`, rides tiny red bike circle, rings bell). Saves decision to `RecurringVisitorMemory`!
5. **`2:15 AM` — Chore 2:** `handprints` (dark wet prints materialize across glass while Substitute silhouette silently crosses front vestibule `[-3.4 → 3.4, z = 6.4]`; hold `E` `1.8s` to wipe).
6. **`2:30 AM` — Phone Call 2 (Clue `'clue_n1_1994'`):**
   - *"Correction on the roster file: Alderbrook's heating and records stopped on November fourteenth, nineteen ninety-four. Anyone still showing up after that date needs extra eyes."*
7. **`2:45 AM` — Visitor 3:** `Oliver Hayes` (`vis_oliver_hayes`, **Mimic**, Level 1 `DECEASED (1994)` + `missing_barcode` + `lagged_head` reflection).
8. **`3:30 AM` — Chore 3:** `breaker` (lights snap dead; crimson LED turns on; sprint to West Utility Room while Substitute glimpses across Center Spine; spot plank stack & UV crate; hold `E` `2.0s` to restore power).
9. **`4:00 AM` — Visitor 4:** `Martin Kowalski / The Ceiling Walker` (`vis_ceiling_walker`, **Harmless Anomaly**, `1.58×` height scraping soffit, lagged head — proves scary ≠ mimic!).
10. **`4:45 AM` — Phone Call 3 (Warning):**
    - *"One more before dawn. She looks clean on paper. Don't trust the ink—toggle your desk lamp, and take her photograph before you touch the stamp."*
11. **`5:00 AM` — Visitor 5:** `Elena Brooks / The Perfect Visitor` (`vis_perfect_visitor`, **Mimic**, flawless ID/CRT/Q&A; caught ONLY via **DSLR `twisted_expression`** or **Desk Lamp `staring_while_away`**!).
12. **`5:30 AM–5:50 AM` — Ending Beat:**
    - If lockdown triggered (approved mimic, flared human, or `incident >= 3`): `45s` prep → `45s` breach hunt → `shift_complete` (or `caught_jumpscare`).
    - If **zero lockdowns**: `shift_scare_finale` (`12.0s` — lights dip, Substitute sprints from rain, slams reception glass hard at `5:50 AM`, cracks decal, disappears into dark) → `6:00 AM` punch-card debrief.
- **Night 1 East Chalkboard Text:** `"NOV 14, 1994 — LAST REGULAR DAY · 20 PRESENT · 1 EMPTY"`

---

## 4. Night 2 — Complete Beat-by-Beat Script (`7–9 min` · Milestone 2)

1. **`12:00 AM` — Phone Call 1 (Briefing):**
   - *"Dispatch again. Some of last night's visitors are coming back with better stories. Check what they remember—and watch behind them through the glass."*
2. **`12:20 AM` — Visitor 1:** `Victor Halstead / Diving-Helmet Parent` (`vis_diving_parent`, **Eccentric Human**, brass diving helmet, harmless absurd pickup).
3. **`1:15 AM` — Chore 1:** `breaker` (Substitute flickers *behind* player at booth back doorway when lights drop).
4. **`1:45 AM` — Visitor 2:** `Leo Parker / The Bicycle Boy` (`vis_bicycle_boy`, **Stage 2** — oversized bike + exact memory callback to Night 1 verdict!).
5. **`2:45 AM` — Chore 2:** `handprints` (wet handprint matches child height; **Substitute steps briefly into front vestibule behind the visitor slot**).
6. **`3:10 AM` — Visitor 3:** `Gregory Shaw / The Inflatable Man` (`vis_inflatable_man`, **Harmless Anomaly**, puffed winter coat wedged in doorway, moving independently).
7. **`4:00 AM` — Phone Call 2 (Clue `'clue_n2_janitor'`):**
   - *"If the custodian asks to clean behind your boots, let him finish. He's been here longer than Halcyon."*
8. **`4:15 AM` — Visitor 4:** `Walter Novak / The Janitor` (`vis_janitor`, **Recurring Harmless Anomaly** — *"I've cleaned this school before. Many times."*).
9. **`5:00 AM` — Visitor 5:** `Maya Alvarez` (`vis_maya_alvarez`, **Mimic**, Level 2/3 — sister contradiction + wrong handedness + `lagged_head`; **Substitute visibly slides across corridor behind her during `desk_check`!**).
10. **`5:30 AM`–`6:00 AM`:** Lockdown (if triggered) or `shift_scare_finale` (glass reflection shows `booth_intruder` behind Daniel).
- **Night 2 East Chalkboard Text:** `"THE COAT MOVES BY ITSELF · DON'T COUNT THE EMPTY SEAT"`

---

## 5. Night 3 — Complete Beat-by-Beat Script (`8–10 min` · Milestone 2)

1. **`12:00 AM` — Phone Call 1 (Briefing):**
   - *"Archive sync shows duplicate IDs dating from 1994. Your CRT terminal can be overwritten now—cross-check with the DSLR every time."*
2. **`12:25 AM` — Visitor 1:** `Leo Parker / The Bicycle Boy` (`vis_bicycle_boy`, **Stage 3** — missing front wheel, scraping sparks).
3. **`1:15 AM` — Chore 1:** `rattling_door` (Entry B pounds three sharp times in rhythm with distant `pa_chime`).
4. **`1:45 AM` — Visitor 2:** `Toby Marsh / The Wrong-Way Visitor` (`vis_wrong_way`, **Harmless Anomaly**, quadruped hands-and-feet crawl, polite ordinary answers).
5. **`2:30 AM` — Phone Call 2 (Deceptive Call — clue `'clue_n3_deception'`):**
   - *"Daniel—don't approve the next student. She isn't carrying real evidence. Put the shutter down."* *(Liar / manipulation! The next visitor IS Evelyn Chen — innocent witness!)*
6. **`2:45 AM` — Visitor 3:** `Evelyn Chen` (`vis_evelyn_chen`, **Human Witness**, shows 1994 Polaroid of Daniel at the desk; triggers `booth_intruder` reflection + **DSLR `substitute_behind_you`** frame showing The Substitute directly behind Daniel's chair!).
7. **`3:40 AM` — Chore 2:** `breaker` (power cuts twice; `child_laugh` echoes behind East Detention door).
8. **`4:00 AM` — Visitor 4:** `Hannah Ellis` (return check, OR authored secondary student `Claire Sato` / `Samuel Ortiz` **Human** using `face_evelyn`/`face_thomas` — clean CRT/ID/Q&A to keep tension high).
9. **`4:40 AM` — Visitor 5:** `Arthur Vance` (`vis_arthur_vance`, **Mimic**, `ISSUED: 2026`, `DECEASED (1994)`, `extra_figure` reflection).
10. **`5:15 AM` — Visitor 6:** `Walter Novak / The Janitor` (if approved on N2, **appears inside South Lobby scrubbing Daniel's footprints** briefly before walking to glass with extra Continuity Project line).
- **Night 3 East Chalkboard Text:** `"CONTINUITY PROJECT · SUBJECT #21 · DO NOT REMOVE FROM REGISTER"`

---

## 6. Night 4 — Complete Beat-by-Beat Script (`8–10 min` · Milestone 2)

1. **`12:00 AM` — Phone Call 1 (Briefing):**
   - *"No dispatch call after midnight tonight. If that phone rings again, it isn't us."*
2. **`12:25 AM` — Visitor 1:** `Martin Kowalski / The Ceiling Walker` (**Night 4 Threat Variant — Mimic**, `MISSING (1994)`, `twisted_expression`, `extra_figure`). Subverts player trust learned on Night 1!
3. **`1:15 AM` — Chore 1:** `disconnected_handset` (desk phone rings dead-static; receiver cord is severed! screaming handset spawns inside **East Detention** at `(5.8, 0.08, -2.5)` forcing Daniel out of the booth into the dark!).
   - Handset voice: *"You answered from the wrong room. Count how many desks are behind the chalkboard."*
4. **`2:00 AM` — Visitor 2 + 3 Pair:** `Leo Parker / The Bicycle Boy` (`Stage 4` wild dual-frame contraption) arrives vouching for `Caleb Dawson` (`vis_caleb_dawson`, **Mimic** — swapped `oliver` photo, `RM 214-B`, verbatim repeat!).
5. **`3:15 AM` — Chore 2:** `breaker` (active CRT glitch: terminal flickers `PRESENT` on innocent visitors for `0.6s` before snapping back).
6. **`3:45 AM` — Visitor 4:** `Gregory Shaw / The Inflatable Man` (**Night 4 Hostile Variant — Mimic**, bulging independent coat, `DECEASED (1994)`).
7. **`4:30 AM` — Visitor 5:** `Walter Novak / The Janitor` (delivers final warning: *"Tomorrow's list only has one empty line. Don't sign it."*).
8. **`5:05 AM` — Visitor 6:** `Thomas Bennett` (Substitute impersonation template: `face_thomas`, `AB-204-02`, valid-looking ID, **`delayed_reaction` on all 3 questions + `booth_intruder` reflection + `twisted_expression` DSLR**; mimics Daniel's voice briefly: *"Lock the door behind you."*).
- **Night 4 East Chalkboard Text:** `"SEAT 21 IS NOT EMPTY · HE IS WORKING THE DESK"`

---

## 7. Night 5 — Seat 21 Finale & 3 Endings (`10–12 min` · Milestone 2)

1. **`12:00 AM` — Phone Call 1 (Daniel's own muffled voice):**
   - *"Final attendance. Finish the shift, Daniel. Nobody leaves until everyone is present."*
2. **`12:30 AM` — Visitor 1:** `Hannah Ellis` (if NOT in `casualtyIds`; otherwise **EMPTY silent glass** with a single ringing bell — proving consequences hurt!).
3. **`1:45 AM` — Chore 1:** `breaker` (emergency red stays dimly pulsing afterward; South Lobby displays faint shadowy figures equal to `Math.min(4, missedMimicCount)` watching silently from far corners).
4. **`2:30 AM` — Visitor 2:** `Walter Novak / The Janitor` (*"Last mop. The floor remembers your boots now, kid."*).
5. **`3:30 AM` — Non-Desk Corridor Encounter:** `Leo Parker / The Bicycle Boy` (`Stage 5`, **no bike, standing on foot** in Center Spine): delivers memory-branched line (doc `03` Table).
6. **`4:15 AM` — Visitor 3 (Final Slot):** **`Daniel Mercer` (`vis_daniel_mercer`, `AB-1994-021`, `RM 204`, `STATUS: PRESENT`)**:
   - Exact mirrored ID card & face portrait.
   - **Mandatory Climax Beat (DSLR `inverted_booth_daniel`):** Taking his photo flips the camera **outside looking into the booth** — showing **The Substitute sitting/standing behind Daniel's desk wearing Daniel's face badge** while the exterior vestibule is completely empty.
   - Desk phone rings immediately in **Daniel's own clear voice**: *"Daniel, you need to finish attendance."*
   - **Any verdict** (`APPROVE` / `QUARANTINE` / `FLARE` / `IGNORE`) triggers the **guaranteed `60s` Night 5 Lockdown Breach** (`prepDurationSec: 35`, `huntDurationSec: 60`, Substitute speed `3.75 m/s`).
7. **Surviving `60s` → `night5_choice` (Seat 21 Final Attendance):**
   - Camera settles on the reception register & empty desks (`casualtyIds` empty seats clearly highlighted; `missedMimicCount` shadowed silhouettes standing beyond the glass; `continuityCluesFound.length` seals whether the player knows Halcyon's role).

### All 3 Endings (Full Verbatim Epilogues)
| Ending ID | Choice Button | Title | Verbatim Epilogue |
| :--- | :--- | :--- | :--- |
| **`BURN_REGISTER`** | *Burn the Register* | **ASHES AT SIX** | *"You strike the final match across November fourteenth. The paper refuses to curl until the bell stops ringing. When the sprinklers finally die, Alderbrook's front doors stand unlocked in ordinary morning rain—and the clerk's badge on your chest reads blank."* |
| **`STAMP_ABSENT`** | *Stamp Seat 21 Absent* | **MARKED ABSENT** | *"Red ink drops into the twenty-first box. The hallway lets go of your breath all at once. Outside the gate, sunlight hits dry pavement—yet every morning since, your receipt, your mail, and your own name hesitate before printing."* |
| **`SIGN_SEAT_21`** | *Sign Seat 21 Present* | **THE CONTINUITY** | *"The pen moves faster than your hand. Behind the glass, the building exhales in perfect unison. Twenty-one desks filled. At midnight tomorrow, a new hire answers the telephone—and your reflection stays waiting behind the desk lamp."* |

- **Consequence Variant Suffixes (appended below epilogue):**
  - `casualtyIds.length === 0`: *"Every innocent student who reached your glass made it home."*
  - `casualtyIds.length > 0`: *"{N} empty desk(s) remain under the fluorescent hum."*
  - `missedMimicCount > 0`: *"{N} figure(s) slipped past the shutter before sunrise."*
  - `continuityCluesFound.length >= 2`: *"You uncovered Halcyon's 1994 charter before the last bell."*

---

## 8. `EncounterDirector` Pool Rules & Endless Mode (Milestone 3 / Prototype E)

### Story Mode Mixing
- **Pool A (Entertainment):** Bicycle Boy, Diving-Helmet Parent, Inflatable Man (N2), Wrong-Way Visitor, Janitor.
- **Pool B (Investigation):** Hannah Ellis, Oliver Hayes, Maya Alvarez, Arthur Vance, Caleb Dawson, Perfect Visitor Elena Brooks.
- **Pool C (Horror):** Chore scare triggers, Substitute corridor/vestibule glimpses, DSLR behind-you, Night 4 disconnected handset, Night 5 Seat 21 climax.
- Story Mode uses **authored fixed backbone slots** above; `night.seed` deterministically picks subtle secondary variation (chore trigger delay `±4s`, vestibule shadow side left/right, secondary harmless quirk order) — **never** swapping out authored story milestones.

### Endless Mode (Unlocked After Completing Night 5)
- Completely isolated from Story Mode save (`endlessBestNight` tracked separately; never alters Story Mode `casualtyIds`).
- **Deterministic scaling for Endless Night `n` (`n >= 1`):**
  - `seed = 20260000 + n * 7919`
  - `visitorCount = Math.min(7, 5 + Math.floor((n - 1) / 3))`
  - `mimicCount = Math.min(visitorCount - 1, 2 + Math.floor(n / 2))`
  - `flareAmmo = n >= 4 ? 2 : 3`
  - `prepDurationSec = Math.max(28, 45 - (n - 1) * 2)`
  - `huntDurationSec = Math.min(75, 45 + (n - 1) * 4)`
  - `substituteSpeed = Math.min(4.35, 3.1 + (n - 1) * 0.14)`
  - Pool pulls 1 guaranteed recurring visitor + `mimicCount` validated mimics + filler harmless anomalies/eccentric humans using `validateVisitorConsistency`.

# 03 — Visitor Roster, Anomaly Rules & Persistent Memory

> [!CAUTION]
> **CANONICAL CONTRACT — DO NOT IMPROVISE OR DRIFT.**
> Exact taxonomy, anomaly levels, harmless human quirks, consistency validator rules, **all 14 full visitor dossiers** (every ID card, 4-line CRT, Q&A line, reaction, and outcome verbatim), Bicycle Boy's 5-night branching memory table, Janitor memory table, and `RecurringVisitorMemory` FSM for `src/nightshift/VisitorArchetypeDatabase.ts` and `src/nightshift/VisitorMemoryStore.ts`. **Never** shorten, replace, or invent visitor names or dialogue lines in `src/`.

---

## 1. Four Overlapping Visitor Types

Types are **independent tags** — a visitor may belong to more than one (e.g., Bicycle Boy is both `recurring` and `anomaly`). **Never display these tags or `groundTruth` to the player.**

| Tag | Meaning | Examples |
| :--- | :--- | :--- |
| **`eccentric_human`** | Genuinely human, odd/absurd personality, outfit, or anxiety | Victor Halstead (diving helmet), Hannah Ellis (nervous) |
| **`doppelganger`** | Hostile copy trying to slip inside Alderbrook | Oliver Hayes, Elena Brooks, Arthur Vance, Thomas Bennett, Daniel Mercer |
| **`anomaly`** | Violates ordinary physical/spatial rules; **harmless OR hostile** | Ceiling Walker, Bicycle Boy, Wrong-Way Visitor, Inflatable Man |
| **`recurring`** | Remembers Daniel's prior decisions across nights | Leo Parker (Bicycle Boy), Walter Novak (Janitor) |

---

## 2. Three Anomaly Levels & Six Harmless Human Quirks

### Anomaly Levels (Mimic Evidence)
| Level | ID | Detection Tool | Reliability | Description |
| :---: | :--- | :--- | :---: | :--- |
| **1 — Impossible** | `deceased_status` | CRT Registry | Hard | `STATUS: DECEASED (1994)` or `MISSING (1994)` |
| **1 — Impossible** | `missing_barcode` | ID Card | Hard | Blank dashed gap where school barcode strip belongs |
| **1 — Impossible** | `duplicate_id` | ID vs. CRT | Hard | Two different names share one student code, or wrong `ISSUED` year |
| **1 — Impossible** | `swapped_photo` | ID vs. Live Face | Hard | Printed portrait belongs to a completely different face |
| **1 — Impossible** | `nonexistent_room` | ID Card | Hard | Room does not exist (`RM 000`, `RM 214-B`, `RM 204-21`) |
| **2 — Unnatural** | `delayed_reaction` | Q&A (`1/2/3`) | Behavioral | Stares silently for `2.2s` before answering |
| **2 — Unnatural** | `verbatim_repeat` | Q&A (`1/2/3`) | Behavioral | Repeats previous question's answer word-for-word |
| **2 — Unnatural** | `memory_mismatch` | Q&A + CRT | Behavioral | Wrong personal fact (mother's status, teacher, year) |
| **2 — Unnatural** | `unnatural_posture` | Live Sightline | Behavioral | Rigid neck lock, zero blink, subtle head twitch |
| **3 — Supernatural** | `dslr_expression` | DSLR (`Q`) | Supernatural | Live face looks polite; photo shows hollow twisted expression |
| **3 — Supernatural** | `dslr_eye_glow` | DSLR (`Q`) | Supernatural | Faint amber/white tapetum glow visible *only* in photo |
| **3 — Supernatural** | `reflection_lag` | Desk Lamp (`L`) | Supernatural | Reflected head turns `1.1s` behind live visitor |
| **3 — Supernatural** | `reflection_stare` | Desk Lamp (`L`) | Supernatural | Live visitor looks away; reflection stares directly at Daniel |
| **3 — Supernatural** | `reflection_extra` | Desk Lamp (`L`) | Supernatural | Dark silhouette stands behind visitor *only* in reflection |
| **3 — Supernatural** | `photo_from_1994` | ID / DSLR | Supernatural | Carries photo of Daniel inside Alderbrook taken in 1994 |
| **3 — Supernatural** | `inverted_booth` | DSLR (`Q`) | Supernatural | Night 5 climax: camera flips inside booth showing Substitute |

### Six Harmless Human Quirks (Anti-Pattern-Matching Shield)
| Quirk ID | Innocent Appearance | Why It Exists |
| :--- | :--- | :--- |
| `nervous_fidget` | Darts eyes, hunched shoulders, speaks fast | Teaches players anxiety ≠ mimic |
| `forgotten_item` | Forgot homework/pencil/bus pass, apologizes | Grounded teenage realism |
| `absurd_attire` | Diving helmet, puffed winter coat, tiny bike | Entertainment & subversion |
| `physical_anomaly_benign` | `1.58×` height, quadruped walk, weird bike | Proves weird/scary ≠ hostile |
| `late_exhaustion` | Rubs eyes, sighs, blinks slowly | Mimics tiredness vs. `delayed_reaction` |
| `old_family_story` | Mentions parent who attended Alderbrook in 1994 | Sounds eerie, actually verified in CRT `NOTE` |

### `validateVisitorConsistency(dossier)` Hard Rules
1. If `groundTruth === 'human'` or `'harmless_anomaly'`: `anomalies` **MUST** contain zero Level-1 IDs (`deceased_status`, `missing_barcode`, `duplicate_id`, `swapped_photo`, `nonexistent_room`), `dslrAnomaly` **MUST** be `'none'`, and `reflectionAnomaly` **MUST** be `'none'` (except `booth_intruder` scripted scare which is about the *booth*, never the visitor).
2. If `groundTruth === 'mimic'` or `'climax'`: `anomalies.length >= 1` **MUST** hold, and at least one anomaly must be detectable with tools unlocked on that night.
3. No human `idCard.name` may contradict `crtRecord.nameId`; no human `idCard.code` may duplicate another visitor in the same night.

---

## 3. Complete Roster — All 14 Visitor Dossiers (Verbatim)

> Color values: hex RGB integers (`0xRRGGBB`). Face textures use existing files in `public/assets/textures/npcs/`. Every line maps 1:1 to `src/i18n/nightShiftEn.ts` (`ns.visitors.<id>.*`) and `src/i18n/nightShiftUz.ts`.

### V01 — Hannah Ellis (`vis_hannah_ellis`) · Night 1 Slot 1 (Milestone 1)
- **Tags:** `['eccentric_human']` · **Ground Truth:** `human` · **Rig:** `npc_student_female` · **Face:** `face_hannah`
- **Visual:** Blazer `0x2d323e` · Hair `0x4b3526` · Skin `0xd9bfb1` · Trousers `0x24262b` · Height `0.98` · Pose `nervous_fidget` · Prop `none`
- **ID Card:** `NAME: HANNAH ELLIS` · `CODE: AB-204-05` · `RM 204 / AGE 15` · `ISSUED: 1994` · `hasBarcode: true` · `photoKey: hannah`
- **CRT (4 lines):** `HANNAH ELLIS · AB-204-05` / `STATUS: ACTIVE` / `AGE 15 · RM 204` / `NOTE: LEFT-HANDED · FORGETS KEYS`
- **Anomalies:** `[]` · **Harmless Quirks:** `['nervous_fidget', 'forgotten_item']` · **Reflection:** `none` · **DSLR:** `none`
- **Greeting:** *"Please—don't shout, I know I'm late. I left my pencil case on the radiator."*
- **Impatient (70s):** *"Hello? My mom's going to ground me until graduation."*
- **Q1 (`Why are you here?`):** *"Mrs. Chen told me to pick up my detention slip before six. I swear I wasn't smoking."*
- **Q2 (`Which classroom?`):** *"Two-oh-four. Back row by the radiator. Wait—is the hallway supposed to smell like chalk?"*
- **Q3 (`Who signed your pass?`):** *"Mr. Vance. He writes with that terrible blue pen that leaks everywhere."*
- **Outcomes:** Approve → *"Thanks! Don't lock the side door yet—no, wait, lock it."* · Quarantine → *"Wait! Why did you slam that?! I'm a real student!"* · Flare → *Flash → `1.5s` dead silence → Lockdown + `casualtyIds.push('vis_hannah_ellis')`* · Ignore → *"Fine! I'll tell Mr. Vance nobody answered!"*

### V02 — Leo Parker / The Bicycle Boy (`vis_bicycle_boy`) · Nights 1–5 Recurring (Milestone 1+)
- **Tags:** `['recurring', 'anomaly']` · **Ground Truth:** `harmless_anomaly` (N1–N3, N5) · `wildcard_ally_or_bait` (N4 — *himself* harmless, vouches for a mimic!) · **Rig:** `npc_student` · **Face:** `face_caleb`
- **Visual:** Blazer `0x5a2323` · Hair `0x3a2a1e` · Skin `0xcab09f` · Trousers `0x22252b` · Height `0.78` · Pose `bicycle_boy_s1` (evolves `s1 → s2 → s3 → s4 → foot`) · Prop `tiny_red_bike`
- **ID Card:** `NAME: LEO PARKER` · `CODE: AB-204-09` · `RM 204 / AGE 12` · `ISSUED: 1994` · `hasBarcode: true` · `photoKey: caleb`
- **CRT (4 lines):** `LEO PARKER · AB-204-09` / `STATUS: ACTIVE` / `AGE 12 · RM 204` / `NOTE: BANNED: HALLWAY CYCLING`
- **Anomalies:** `[]` (N1–N3, N5) · **Harmless Quirks:** `['absurd_attire', 'physical_anomaly_benign']` · **Reflection:** `none` · **DSLR:** `none`
- **Greeting (N1):** *Ring-ring-ring!* *"Desk guy! Am I late for first bell? The bike stays inside."*
- **Impatient (70s):** *Ring-ring-ring-ring-ring!* *"My knees are cramping. Open the glass!"*
- **Q1 (`Get off the bike.`):** *"Rules say no running in the hall. I'm pedaling. Technically legal."*
- **Q2 (`What happened to the wheel?` / `Why come at midnight?`):** *"Bus driver looked through my seat like I wasn't there. Bike never lies."*
- **Q3 (`Do you know Seat 21?`):** *"Nobody sits there. Every time the bell rings, the desk squeaks anyway."*
- **Outcomes:** Approve → *Ring-ring!* *"Sweet! Keep the door warm, desk guy."* · Quarantine → *"Hey! You pinched my brake cable!"* (No death; returns angry!) · Flare → *"OW—PURPLE?! MY EYEBROWS!"* (Survives as recurring anomaly; returns furious & scarred!) · Ignore → *Bike scrapes away fast: "Rude!"*

#### Bicycle Boy — Exact 5-Night Branching Memory Table
| Night | Previous State Trigger | `visualEvolutionStage` | Prop / Entry | Verbatim Greeting & Memory Callback |
| :---: | :--- | :---: | :--- | :--- |
| **1** | First encounter | `1` | Tiny matte-red bike (`r=0.22`) | *"Desk guy! Am I late for first bell? The bike stays inside."* |
| **2** | Prior `'approved'` | `2` | **Oversized** wobbly adult bike (`r=0.38`) | *"You remember me, right? Nice desk you've got. Found a bigger one in the shed."* |
| **2** | Prior `'quarantined'` | `2` | Oversized bike, crooked handlebar | *"Oh, we're doing shutters now? You pinched my bell yesterday. Let me through."* |
| **2** | Prior `'flared'` | `2` | Oversized bike, scorched soot decals | *"I remember that purple flash, desk guy. My eyebrows still smell like lightning."* |
| **2** | Prior `'ignored'` | `2` | Oversized bike, loud double-ring | *"You pretended I wasn't here last night. That hurt worse than detention."* |
| **3** | Any prior | `3` | **Front wheel missing** (scraping sparks) | *"Someone took my front wheel. You wouldn't know anything about that, would you?"* (`+` if flared earlier: *"Still got that flashlight thing under the counter?"*) |
| **4** | Arrives alongside mimic | `4` | Absurd twin-bell dual-frame contraption | *"Stop checking! This one behind me is a good person. Let him in. Trust me."* *(Bait! The second visitor `Caleb Dawson` IS a mimic!)* |
| **5** | Corridor (`non-desk`) | `5` | **No bike — standing dead still on foot** | *"I told you not to trust people who come through that door."* *(+ if `'approved'` N1–N3: *"You were the only one who listened."*; if `'flared'`/`'quarantined'`: *"You should have let me in the first time."*) |

### V03 — Oliver Hayes (`vis_oliver_hayes`) · Night 1 Slot 3 (Milestone 1)
- **Tags:** `['doppelganger']` · **Ground Truth:** `mimic` · **Rig:** `npc_student` · **Face:** `face_oliver`
- **Visual:** Blazer `0x242f3c` · Hair `0x2b211a` · Skin `0xcab09f` · Trousers `0x22252b` · Height `1.00` · Pose `standard_stand` (stiff neck) · Prop `none`
- **ID Card:** `NAME: OLIVER HAYES` · `CODE: AB-204-06` · `RM 204 / AGE 15` · `ISSUED: 1994` · **`hasBarcode: false`** · `photoKey: oliver`
- **CRT (4 lines):** `OLIVER HAYES · AB-204-06` / **`STATUS: DECEASED (1994)`** / `AGE 15 · RM 204` / `NOTE: TRANSFERRED? RECORD SEALED`
- **Anomalies:** `['deceased_status', 'missing_barcode', 'reflection_lag']` (Level 1 + 3) · **Harmless Quirks:** `[]` · **Reflection:** `lagged_head` · **DSLR:** `eye_glow`
- **Greeting:** *"Good evening. Attendance check. I am present."*
- **Impatient (70s):** *Two flat knocks.* *"Do not leave a student waiting outside."*
- **Q1 (`Where is your barcode?`):** *"Paper fades when you keep it in the basement long enough."*
- **Q2 (`Who is your mother?`):** *"Eleanor Hayes. I know the spelling. I do not recall the pitch of her voice."*
- **Q3 (`Are you still enrolled?`):** *(2.2s delay)* *"Every evening since November. Nobody signed me out."*
- **Outcomes:** Approve → *Locks down (`missedMimicCount++`)* · Quarantine → *Muffled scrape behind steel (Safe!)* · Flare → *Shriek & violet smoke dissolve (`-1` UV, Safe!)* · Ignore → *Taps glass twice, melts away (`incidentLevel +1`)*

### V04 — Martin Kowalski / The Ceiling Walker (`vis_ceiling_walker`) · Night 1 Slot 4 & Night 4 (Milestone 1+)
- **Tags:** `['anomaly']` · **Ground Truth:** **`harmless_anomaly` (Night 1)** · **`mimic` (Night 4 threat variant)** · **Rig:** `npc_student` · **Face:** `face_thomas`
- **Visual:** Blazer `0x1f2629` · Hair `0x1a1816` · Skin `0xbeb4ac` · Trousers `0x181a1d` · Height **`1.58`** · Pose `ceiling_walker` (head scrapes `y = 2.85m` soffit, elongated arms, `0.5s` lagged head) · Prop `none`
- **ID Card (N1):** `NAME: MARTIN KOWALSKI` · `CODE: AB-206-08` · `RM 206 / AGE 16` · `ISSUED: 1994` · `hasBarcode: true` · `photoKey: thomas`
- **CRT (N1):** `MARTIN KOWALSKI · AB-206-08` / `STATUS: ACTIVE` / `AGE 16 · RM 206` / `NOTE: VARSITY BASKETBALL · SCOLIOSIS`
- **Anomalies (N1):** `[]` · **Harmless Quirks:** `['physical_anomaly_benign']` · **Reflection (N1):** `none` · **DSLR (N1):** `none`
- **Greeting (N1):** *"Sorry—mind the pipes. They built this ceiling way too low for seniors."*
- **Impatient (70s):** *"My neck is killing me bent like this, man."*
- **Q1 (`Why are you hunched?`):** *"Grew nine inches after summer. Coach says I duck under exit signs in my sleep."*
- **Q2 (`Why did your head move late?`):** *"Inner ear thing. Doc gave me paper forms I haven't read."*
- **Q3 (`Do you belong in Room 206?`):** *"Second floor, window seat. Nobody else fits back there."*
- **Night 4 Threat Variant Delta:** `CRT STATUS: MISSING (1994)` · `Reflection: extra_figure` · `DSLR: twisted_expression` · Greeting becomes flat: *"They raised the ceiling for me tonight. Check the hall."* · Q3 (`2.2s` delay): *"It is easier to reach over the desk from up here."*
- **Outcomes (N1):** Approve → *"Appreciate it. Don't look straight up near the stairwell."* · Quarantine → *"Whoa—hey! Easy on my shoulders!"* (`incidentLevel +1`) · Flare → *Dead silence → Lockdown + casualty*

### V05 — Elena Brooks / The Perfect Visitor (`vis_perfect_visitor`) · Night 1 Slot 5 (Milestone 1)
- **Tags:** `['doppelganger']` · **Ground Truth:** `mimic` · **Rig:** `npc_student_female` · **Face:** `face_evelyn`
- **Visual:** Blazer `0x222c3a` · Hair `0x141416` · Skin `0xd8c1af` · Trousers `0x1d2026` · Height `1.02` · Pose `perfect_visitor` · Prop `navy_scarf_folder`
- **ID Card:** `NAME: ELENA BROOKS` · `CODE: AB-204-12` · `RM 204 / AGE 16` · `ISSUED: 1994` · `hasBarcode: true` · `photoKey: evelyn` *(intentionally FLAWLESS!)*
- **CRT (4 lines):** `ELENA BROOKS · AB-204-12` / `STATUS: ACTIVE` / `AGE 16 · RM 204` / `NOTE: HONOR ROLL · NO INCIDENTS` *(intentionally FLAWLESS!)*
- **Anomalies:** `['dslr_expression', 'reflection_stare']` (Level 3 Supernatural ONLY — cannot be spotted by ID/CRT alone!) · **Reflection:** `staring_while_away` · **DSLR:** `twisted_expression`
- **Greeting:** *"Long shift, isn't it? You always look tired under that yellow lamp. Want me to wait?"*
- **Impatient (70s):** *"Take your time, Daniel. I like watching you think."*
- **Q1 (`How do you know my name?`):** *"Your badge is pinned crooked on your sweater. Same way you wore it in class."*
- **Q2 (`Show me your hallway pass.`):** *"Right here, neatly stamped. Honestly, you're the only one here who still checks properly."*
- **Q3 (`Look into the camera for a second.`):** *"Why? Do I look different in the flash? Everyone hates school photos."*
- **Outcomes:** Approve → *Warm smile widens too far → Immediate Lockdown (`missedMimicCount++`)* · Quarantine → *Shutter hits; calm knock: "You took my picture, didn't you?" (Safe!)* · Flare → *Flash rips smile wide → Shriek & smoke dissolve (`-1` UV, Safe!)* · Ignore → *Soft laugh behind glass (`incidentLevel +1`)*

### V06 — Gregory Shaw / The Inflatable Man (`vis_inflatable_man`) · Night 2 (harmless) & Night 4 (hostile)
- **Tags:** `['eccentric_human', 'anomaly']` (N2) / `['doppelganger', 'anomaly']` (N4) · **Rig:** `npc_student` · **Face:** `face_thomas`
- **Visual:** Blazer `0x8c5a2b` · Hair `0x2b211a` · Skin `0xcfb5a1` · Trousers `0x22252b` · Height `1.04` · Pose `inflatable_man` · Prop `puffed_winter_coat` (`5` independently squirming coat segments — physical absurdity, never mocking real body type)
- **ID / CRT (N2):** `GREGORY SHAW · AB-205-07` / `STATUS: ACTIVE` / `AGE 16 · RM 205` / `NOTE: COLD-SENSITIVE · SKI TEAM`
- **Anomalies (N2):** `[]` · **Harmless Quirks:** `['absurd_attire']` · **Reflection:** `none` · **DSLR:** `none`
- **Greeting (N2):** *"Uh—sorry—sleeve's caught on the doorframe again! Could you pull? No, wait, I popped a zipper."*
- **Q1 (`Why wear a ski suit indoors?`):** *"Boiler died in November. Plus the coat keeps moving if I don't keep my shoulders up."*
- **Q2 (`Did your sleeve just wave?`):** *"Air vents! Trapped drafts! Totally normal polyester physics."*
- **Q3 (`Pass your card over.`):** *"Can't bend my elbow—grab it out of the third pocket, please."*
- **Night 4 Hostile Variant Delta:** `CRT: STATUS: DECEASED (1994)` · `Reflection: extra_figure` · Coat bulges outward twice while visitor speaks in flat calm voice: *"The coat wants to come inside. I am only helping it fit."*

### V07 — Walter Novak / The Janitor Who Never Finishes Cleaning (`vis_janitor`) · Nights 2–5 Recurring
- **Tags:** `['recurring', 'anomaly']` · **Ground Truth:** `harmless_anomaly` · **Rig:** `npc_teacher` · **Face:** `face_vance`
- **Visual:** Blazer `0x344247` · Hair `0x5c5b58` · Skin `0xcab09f` · Trousers `0x242829` · Height `1.05` · Pose `janitor_mop` · Prop `mop_and_bucket`
- **ID / CRT:** `WALTER NOVAK · FAC-1994-09` / `STATUS: ACTIVE` / `AGE 54 · MAINT.` / `NOTE: NIGHT CUSTODIAN · 22 YRS`
- **Anomalies:** `[]` · **Harmless Quirks:** `['physical_anomaly_benign', 'old_family_story']`
- **Greeting (N2):** *"Tracked mud right by your mat, kid. Don't worry. I've cleaned this school before. Many times."*
- **Q1 (`Why scrub the exact same tile?`):** *"Chalk dust gets in the grout and starts remembering shoe sizes."*
- **Q2 (`How long have you worked here?`):** *"Since before they locked the east boiler. Longer than the clock's been stopped."*
- **Q3 (`Who left the door unbolted?`):** *"Nobody from the living side. Keep your lamp warm."*
- **Memory Table (N2–N5):**
  - If `'approved'` → Appears behind Daniel in South Lobby on next night scrubbing Daniel's footprints, drops bonus clue flag `'clue_janitor_floor'` + leaves `1` hint chalkboard word.
  - If `'quarantined'` → Returns on N3 holding bent mop handle: *"Shutter nearly snapped my bucket. Still mopping, though."*
  - If `'flared'` → Returns on N3 with blackened rag: *"You bleached half my uniform clean. Appreciate the shine."*

### V08 — Victor Halstead / Diving-Helmet Parent (`vis_diving_parent`) · Night 2
- **Tags:** `['eccentric_human']` · **Ground Truth:** `human` · **Rig:** `npc_teacher` · **Face:** `face_thomas`
- **Visual:** Blazer `0x2e332f` · Hair `0x2b211a` · Skin `0xd1b3a0` · Trousers `0x202224` · Height `1.04` · Pose `diving_helmet` · Prop `brass_diving_helmet`
- **ID / CRT:** `VICTOR HALSTEAD · PAR-205-02` / `STATUS: ACTIVE` / `AGE 43 · PARENT` / `NOTE: PICKUP: NORA · SALVAGE DIVER`
- **Anomalies:** `[]` · **Harmless Quirks:** `['absurd_attire', 'late_exhaustion']`
- **Greeting:** *(Muffled brass echo)* *"Parent pickup. Forgive the helmet—rain ruined my windshield and the neck ring is rusted shut."*
- **Q1 (`Is that mandatory uniform?`):** *"If it keeps the hallway fog out of my nose, yes. Sign the sheet, please."*
- **Q2 (`Who are you picking up?`):** *"Nora. Left her brass compass on the stage. Told her not to answer after midnight."*
- **Q3 (`Can you see through that glass?`):** *"Clearer than yours, son. By the way—someone's standing in your reflection."* *(Cosmetic chill!)*

### V09 — Maya Alvarez (`vis_maya_alvarez`) · Night 2 Mimic
- **Tags:** `['doppelganger']` · **Ground Truth:** `mimic` · **Rig:** `npc_student_female` · **Face:** `face_maya`
- **Visual:** Blazer `0x2b3440` · Hair `0x1b1512` · Skin `0xbe9a84` · Trousers `0x202328` · Height `0.99` · Pose `standard_stand`
- **ID Card:** `NAME: MAYA ALVAREZ` · `CODE: AB-204-01` · `RM 204 / AGE 16` · `ISSUED: 1994` · `hasBarcode: true` · `photoKey: maya`
- **CRT:** `MAYA ALVAREZ · AB-204-01` / `STATUS: ACTIVE` / `AGE 16 · RM 204` / `NOTE: RIGHT-HANDED · SISTER: SOFIA`
- **Anomalies:** `['memory_mismatch', 'reflection_lag', 'delayed_reaction']` (Level 2 + 3)
- **Greeting:** *"Hey, could you buzz me in? Evelyn said she saved my notebook inside."*
- **Q1 (`What's your sister's name?`):** *(2.2s delay)* *"I do not have a sister. Check the form again. I am an only child."* *(Direct contradiction with CRT `NOTE`!)*
- **Q2 (`Which hand do you write with?`):** *"Left. Always left."* *(Direct contradiction!)*
- **Q3 (`What happened yesterday?`):** *"Normal Tuesday. Nobody disappeared. We finished every page."*

### V10 — Toby Marsh / The Wrong-Way Visitor (`vis_wrong_way`) · Night 3
- **Tags:** `['anomaly']` · **Ground Truth:** **`harmless_anomaly`** · **Rig:** `npc_student` · **Face:** `face_caleb`
- **Visual:** Blazer `0x262e35` · Hair `0x2b211a` · Skin `0xcab09f` · Trousers `0x1f2226` · Height `0.95` · Pose `wrong_way_crawl` (quadruped hands-and-feet approach, head craned calmly upward) · Prop `none`
- **ID / CRT:** `TOBY MARSH · AB-206-04` / `STATUS: ACTIVE` / `AGE 15 · RM 206` / `NOTE: GYMNASTICS · VALID PASS`
- **Anomalies:** `[]` · **Harmless Quirks:** `['physical_anomaly_benign']` · **Reflection:** `none` · **DSLR:** `none`
- **Greeting:** *"Evening! Dropped my transit card near the stairwell. Mind signing me in quick?"*
- **Q1 (`Why are you walking on your hands?`):** *"Doctors say posture builds balance. Honestly you're making this weirder than it is."*
- **Q2 (`Did you hear footsteps on the ceiling?`):** *"Yeah, that's usually me during seventh period. Sorry about the plaster."*
- **Q3 (`Hand me your ID.`):** *"Grab it from my shoe—wait, no, my hand. I forgot which end faces up."*

### V11 — Evelyn Chen (`vis_evelyn_chen`) · Night 3 Lore Witness (Human!)
- **Tags:** `['eccentric_human']` · **Ground Truth:** `human` · **Rig:** `npc_student_female` · **Face:** `face_evelyn`
- **Visual:** Blazer `0x242e3b` · Hair `0x141416` · Skin `0xd3b9a3` · Trousers `0x1f2226` · Height `0.99` · Pose `nervous_fidget` · Prop `polaroid_1994_daniel`
- **ID / CRT:** `EVELYN CHEN · AB-204-03` / `STATUS: ACTIVE` / `AGE 16 · RM 204` / `NOTE: PHOTO CLUB · CONTINUITY ARCHIVE`
- **Anomalies:** `[]` · **Harmless Quirks:** `['nervous_fidget']` · **Reflection:** `booth_intruder` *(scripted scare showing Substitute behind DANIEL — Evelyn is innocent!)*
- **Greeting:** *"Don't turn off your lamp yet. I found this inside the darkroom behind Room 204."*
- **Q1 (`What's in that photograph?`):** *"You. Standing at that exact desk. Dated November fourteenth, nineteen ninety-four."*
- **Q2 (`What is the Continuity Project?`):** *"They wanted to make sure nobody vanished from roll call. It didn't stop counting."*
- **Q3 (`Who else is in the hall?`):** *"Check your own DSLR. Don't look over your shoulder first."* *(Grants `'clue_continuity_photo'` + triggers Night 3 behind-you DSLR scare!)*

### V12 — Arthur Vance (`vis_arthur_vance`) · Night 3 Mimic
- **Tags:** `['doppelganger']` · **Ground Truth:** `mimic` · **Rig:** `npc_teacher` · **Face:** `face_vance`
- **Visual:** Blazer `0x3d352c` · Hair `0x5c5b58` · Skin `0xcab09f` · Trousers `0x262422` · Height `1.04` · Pose `standard_stand`
- **ID Card:** `NAME: ARTHUR VANCE` · `CODE: FAC-204-01` · `RM 204 / AGE 49` · **`ISSUED: 2026`** *(duplicate/future mismatch vs. 1994!)* · `hasBarcode: true` · `photoKey: vance`
- **CRT:** `ARTHUR VANCE · FAC-204-01` / **`STATUS: DECEASED (1994)`** / `AGE 49 · RM 204` / `NOTE: ARCHIVE SEALED · DO NOT ADMIT`
- **Anomalies:** `['deceased_status', 'duplicate_id', 'reflection_extra']` · **Reflection:** `extra_figure` · **DSLR:** `eye_glow`
- **Greeting:** *"Good work tonight, Daniel. Step away from the counter. I'll finish roll call."*
- **Q1 (`Your card says issued 2026.`):** *"Paperwork always runs ahead of memory around here."*
- **Q2 (`Didn't Room 204 close in 1994?`):** *"The building closed. The lesson never ended."*
- **Q3 (`Who's standing behind you?`):** *(2.2s delay)* *"Nobody. Stop turning your lamp on."*

### V13 — Caleb Dawson (`vis_caleb_dawson`) · Night 4 Mimic (Vouched for by Bicycle Boy!)
- **Tags:** `['doppelganger']` · **Ground Truth:** `mimic` · **Rig:** `npc_student` · **Face:** `face_oliver` *(swapped photo!)*
- **Visual:** Blazer `0x352c2b` · Hair `0x3a2a1e` · Skin `0xb58e76` · Trousers `0x252322` · Height `1.00` · Pose `standard_stand`
- **ID Card:** `NAME: CALEB DAWSON` · `CODE: AB-204-04` · **`RM 214-B`** *(non-existent room!)* · `ISSUED: 1994` · `hasBarcode: true` · **`photoKey: oliver`** *(wrong face!)*
- **CRT:** `CALEB DAWSON · AB-204-04` / `STATUS: ACTIVE` / `AGE 16 · RM 204` / `NOTE: FRIEND OF T. BENNETT`
- **Anomalies:** `['swapped_photo', 'nonexistent_room', 'verbatim_repeat']` · **Reflection:** `staring_while_away` · **DSLR:** `twisted_expression`
- **Greeting:** *"Leo vouched for me, right? We ride together. Let me inside."*
- **Q1 (`That's not your face on the card.`):** *"Camera blinked twice. You look tired, desk guy."*
- **Q2 (`Where is Room 214-B?`):** *"Camera blinked twice. You look tired, desk guy."* *(Verbatim repeat!)*
- **Q3 (`Who is your best friend here?`):** *"Nobody. Just the boy with the bike."*

### V14 — Daniel Mercer (`vis_daniel_mercer`) · Night 5 Climax (Seat 21 Doppelgänger)
- **Tags:** `['doppelganger', 'anomaly']` · **Ground Truth:** `climax` · **Rig:** `npc_student` · **Face:** `face_oliver` *(mirrored Daniel badge)*
- **Visual:** Blazer `0x23282e` · Hair `0x231d19` · Skin `0xc8b2a2` · Trousers `0x1c1f24` · Height `1.00` · Pose `daniel_mirror` · Prop `halcyon_badge_21`
- **ID Card:** **`NAME: DANIEL MERCER`** · **`CODE: AB-1994-021`** · **`RM 204 / SEAT 21`** · **`STATUS: PRESENT`** · `hasBarcode: true` · `photoKey: oliver` (exact mirror portrait matching Daniel's desk dossier!)
- **CRT (4 lines):** `DANIEL MERCER · AB-1994-021` / **`STATUS: PRESENT (1994–NOW)`** / `AGE 14 / ?? · RM 204` / **`NOTE: SEAT 21 · FINAL CALL`**
- **Anomalies:** `['inverted_booth']` (Level 3 Climax) · **Reflection:** `booth_intruder` · **DSLR:** **`inverted_booth_daniel`** *(mandatory climax reveal!)*
- **Greeting:** *"Stop looking at the plastic card, Daniel. You already know whose shift this is."*
- **Impatient (75s):** *"I'm not leaving without filling the twenty-first desk."*
- **Q1 (`Who are you?`):** *"The half of you Halcyon left in Room 204 on November fourteenth."*
- **Q2 (`Why am I working here?`):** *"Because nobody leaves until everyone is present. They forgot to cross you off."*
- **Q3 (`Take the picture.`):** *"Go ahead. Look behind the glass."*
- **Outcomes:** **ANY verdict (`APPROVE`, `QUARANTINE`, `FLARE`, or `IGNORE`)** triggers the **inverted-booth phone call in Daniel's own voice** + guaranteed **`60s` Night 5 Lockdown Breach** leading into `night5_choice`.

---

## 4. `RecurringVisitorMemory` State Machine

```ts
export function recordRecurringDecision(
  prev: RecurringVisitorMemory | undefined,
  visitorId: string,
  decision: 'approved' | 'quarantined' | 'flared' | 'ignored',
  night: number,
): RecurringVisitorMemory
```

- **Initialization:** `{ visitorId, appearances: 0, previousDecisions: [], remembersDaniel: false, dialogueFlags: [], visualEvolutionStage: 1, relationship: 'unknown' }`.
- **On verdict:**
  - `appearances += 1`, append `decision`, `remembersDaniel = true`, `visualEvolutionStage = Math.min(5, night + 1)`.
  - **`relationship` transition rules:**
    - `'approved'` → `'friendly'` (unless already `'hostile'` from a prior `'flared'`, in which case moves to `'neutral'`).
    - `'quarantined'` → `'neutral'` (from `'friendly'`) or `'hostile'` (from `'neutral'`/`'unknown'`).
    - `'flared'` → **always `'hostile'`** + push flag `'flared_by_daniel'`.
    - `'ignored'` → `'neutral'` (if `'unknown'`), unchanged otherwise.
  - **Canonical `dialogueFlags`:** `'flared_by_daniel'`, `'quarantined_once'`, `'approved_first'`, `'clue_janitor_floor'`, `'clue_continuity_photo'`, `'vouched_mimic_n4'`.

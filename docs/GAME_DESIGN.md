# THE LAST ATTENDANCE — Game Design Document

> **Genre:** First-Person Cinematic Psychological Survival Horror  
> **Platform Priority:** Desktop & Laptop Browsers (WebGL 2) first; mobile touch layer deferred to Phase 3 while keeping `InputController` decoupled  
> **Core Fantasy:** An ordinary pre-demolition architectural survey that quietly reveals the building is keeping attendance—and has already penciled your name in.

---

## 1. Design Pillars

1. **Mundane-First Immersion:** No dark cold-open, no monster silhouette on the title screen, no warning disclaimers. Act I begins in a warm, rain-streaked apartment on a routine evening shift.
2. **Photographic Doubt:** The player's actual work tool—a DSLR inspection camera—is the lens through which reality first fractures. Photos show discrepancies the eyes miss, and stored images mutate after the player leaves the room.
3. **Architectural Gaslighting:** The school is never random chaos. It is an institutional concrete-and-terrazzo building whose rooms obey an internal progression graph while its doors, desk counts, clock hands, and corridors quietly contradict spatial memory.
4. **Silence as a Mechanic:** Sound is sparse and earned. A 60Hz fluorescent ballast hum, wet terrazzo footsteps, and long stretches of near-silence make a single distant chair scrape or PA chime unbearable.
5. **Restraint Over Jumpscares:** Zero unmotivated audio stingers or chase loops. **The Substitute** never runs and never lunges at the camera; it waits for the player to acknowledge their name.

---

## 2. Core Gameplay Loop & Verbs (Desktop-First)

| Input | Action | Notes |
| :--- | :--- | :--- |
| `W A S D` | Move | Smooth grounded pace (`2.7 m/s`) |
| `Shift` | Slow / Quiet Step | Dampens footstep volume (`1.45 m/s`) for careful inspection & PA stealth |
| `Mouse` (PointerLock) | Look | Raw mouse sensitivity with gentle head-bob synced to stride |
| `E` | Interact / Pick Up / Inspect | Keys, DSLR, doors, Attendance Register, archived photos, switches |
| `F` | Toggle Flashlight | Soft shadow-casting narrow beam; useful in dark wings or during blackouts |
| `Right-Click` or `C` | Raise / Lower DSLR Viewfinder | Switches to 16:9 optical frame with subtle analog grain, ISO/shutter telemetry |
| `Left-Click` (in viewfinder) | Capture Photograph | Fires shutter + optional flash (`Q`), checks Shot List target, records reality-vs-photo diff |
| `Tab` | Open Field Clipboard | View Shot List, inspect Photo Roll gallery, or review collected documents |
| `Esc` | Unlock Cursor / Pause | Clean pause overlay without breaking atmosphere |

---

## 3. The Active Inspection Camera Mechanic

- **Diegetic Objective Tracking (Shot List):** Instead of quest markers or HUD arrows, Daniel Mercer's contractor SMS and Field Clipboard list rooms to photograph before the 06:00 demolition crew arrives (Chapter I: *Entrance Hall*, *Main Corridor*, *Classroom 204*, *Second-Floor Archive Door*).
- **Dual-Capture Reality Diffs:** On key beats, the camera shutter captures an anomalous detail that does not exist in live geometry (e.g., an extra wooden chair beside the teacher's desk in Classroom 204). Lowering the camera shows an empty floor; re-opening the saved photo in the Gallery shows the chair has vanished from the photograph as well.
- **Gallery Memory Mutation (Acts II–V):** Previously saved photos in `IndexedDB` silently update after specific `MemoryDirector` thresholds (e.g., a distant blurred figure moves two rows closer in an earlier Classroom 204 photo).

---

## 4. Diegetic Attendance Mechanics (Acts II–V)

The player is never given a dialogue wheel when the PA system calls attendance. Response is physical and recorded by `MemoryDirector`:
- **Remain Silent & Dark:** Kill flashlight (`F`), crouch/stand still (`Shift`), and leave the room or turn away before the bell ends.
- **Occupy Seat 21:** Physically walk to and interact with the 21st desk when it manifests in Classroom 204 or the Attendance Hall.
- **Alter the Register:** Locate the 1994 red grading pencil and cross out or overwrite line 21 in the Master Register.

---

## 5. Five-Act Tension & Silence Curve

| Act | Title | Target Rhythm | Primary Tension Tool | Safety / Breathing Room |
| :--- | :--- | :--- | :--- | :--- |
| **I** | Normality — *The Assignment* | 10–15 min (Vertical Slice) | Mundane setup + first camera anomaly + corridor shift + distant sighting + register reveal | Full apartment, drive, gate, and early reception |
| **II** | Something Is Wrong — *The Empty Classroom* | 15–20 min | Contradictory 1968–1994 class photos, unanswered PA announcements, looping classrooms | Lit reception office & security desk |
| **III** | No Way Out — *The School That Remembers* | 15–20 min | Exits loop back inside, Daniel's name appears in older ledgers, cassette recordings | Brief sunlit-window paradox rooms (Layer 3/4) |
| **IV** | The Final Lesson — *Attendance* | 15–20 min | Layer 5 Attendance Hall, direct proximity to The Substitute, fragmented apartment echoes | Silent corridor alcoves between PA bells |
| **V** | Dismissal — *The Last Attendance* | 5–10 min | Final roll-call decision, earned ending cinematic sequence | Ambiguous aftermath |

---

## 6. Three Earned Endings (`MemoryDirector` Resolution Matrix)

| Ending | Condition | Final Sequence |
| :--- | :--- | :--- |
| **A — Dismissed** | Complete documentation & reach the exit gate without answering a roll-call or altering the Master Register. | Daniel steps out into the rain and locks the gate. Final shot pans to a fresh 2026 Attendance Register inside Reception: line 21 reads *Mercer, Daniel — Present*. |
| **B — Present** | Answer the PA attendance call or take Seat 21 in the Attendance Hall. | Smash cut from the exit hallway to Seat 21. Daniel sits motionless among empty desks while The Substitute stands at the blackboard, chalk poised over line 22. |
| **C — The New Teacher** | Uncover all 4 decade contradictions (1968, 1979, 1988, 1994), retrieve the red grading pencil, strike/rewrite line 21 in the Master Register, and exit. | Daniel walks back to his apartment before dawn. As his desk lamp flickers on, the frosted window reflection holds a slightly-too-tall figure behind him, and the hallway outside sounds like terrazzo. |

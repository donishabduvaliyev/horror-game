# THE LAST ATTENDANCE — Room Graph & Three Directors Architecture

> **Core Principle:** Never generate random disconnected corridors. Separate **Logical Progression Topology** (`RoomGraph`) from physical Three.js coordinates, and mutate spaces strictly under guaranteed player occlusion.

---

## 1. Logical Room Graph (`RoomGraph`)

In Chapter I (expanding to Acts II–V in Phase 3), every room is a logical node with explicit exit slots and Layer state:

```mermaid
flowchart LR
    APT["apartment (Layer 1)"] -->|"front_door (Night Drive)"| GATE["gate_entrance (Layer 1)"]
    GATE -->|"main_doors"| REC["reception (Layer 1)"]
    REC -->|"north_hall"| CORR["main_corridor (Layer 1 -> 2)"]
    CORR -->|"door_204"| R204["classroom_204 (Layer 1 -> 2)"]
    CORR -->|"stair_door"| ARCH["archive_door (Locked / Shifted)"]
    R204 -.->|"Occlusion Loop (Act II+)"| CORR
```

### Non-Softlock Invariants
1. Every story-critical node (`reception`, `main_corridor`, `classroom_204`, `archive_door`) remains reachable from the player's current node via at most 2 door transitions.
2. Doorway exit remapping (`exitRedirects`) cannot overwrite a critical-path door until `MemoryDirector` confirms its prerequisite beat has been observed or documented.

---

## 2. Occlusion-Safe Spatial Mutations

Instead of WebGL stencil portals (which fight shadows, fog, and post-processing), **THE LAST ATTENDANCE** performs seamless geometry & state swaps under two deterministic guarantees:

1. **Doorway Threshold Swap:** Whenever the player transitions through a doorway or closes a room behind them, `SpatialDirector` builds the target room using the latest delta from `MemoryDirector`.
2. **Occlusion-Turn Swap (In-Room Mutation):** When a mutation is armed (e.g., Main Corridor shifting after Classroom 204, or the Register changing after the 0.4s blackout), `SpatialDirector` only executes it when:
   - The player's camera forward vector dot-product against the target zone direction is `< -0.35` (facing > 110° away), **OR**
   - A scripted `0.4s` fluorescent blackout hides the swap completely.

---

## 3. Room Variant Delta Schema

```typescript
export interface RoomVariantDelta {
  roomId: string;
  layer: 1 | 2 | 3 | 4 | 5;
  deskCount: number;               // e.g. 20 -> 21 -> 20 with player name
  chairAnomalyVisible: boolean;    // camera-only vs physical world
  clockTime: string;               // "16:15" -> "16:50" -> "14:11"
  blackboardText: string;
  lightingPreset: 'warm_apartment' | 'normal_4100k' | 'flicker_dim' | 'blackout';
  extraLockerBank: boolean;
  registerState: 'blank_line_21' | 'mercer_present';
  exitRedirects: Record<string, string>;
}
```

---

## 4. Three Communicating Directors

| Director | Responsibility | Communicates With |
| :--- | :--- | :--- |
| **`SpatialDirector`** | Owns active `RoomGraph`, evaluates occlusion dot-product, swaps room geometry/variants, tracks corridor loop counts | Reads `MemoryDirector` deltas; notifies `HorrorDirector` on room entry |
| **`MemoryDirector`** | Immutable ledger of player actions (`pickedUpKeys`, `pickedUpCamera`, `photographedTargets`, `inspectedPhotoIds`, `registerReadCount`, `substituteSightings`, `paResponses`); computes `RoomVariantDelta` & Ending A/B/C score | Emits ledger updates via `EventBus`; queried by `SpatialDirector` & `HorrorDirector` |
| **`HorrorDirector`** | Deterministic Chapter I–V beat state machine; manages tension curve (`0..100`), enforces minimum silence/cooldown intervals (`>= 12s` between minor events), triggers PA announcement, Substitute placement, and 0.4s blackout | Subscribes to `EventBus` player actions; commands audio/light/entity cues |

---

## 5. Persistence Schema (`SaveStore`)

- **`LocalStorage` (`tla_save_v1`):** Serialized JSON snapshot of `GameState` (current beat, current room ID, `MemoryDirector` immutable ledger, Shot List status, timestamp).
- **`IndexedDB` (`tla_photos_v1`):** Object store `photos` keyed by `photoId`, storing `{ id, roomId, capturedAt, primaryDataUrl, mutatedDataUrl, isMutated, anomalyRevealed }` so captured DSLR photos survive reloads and can silently mutate across acts.

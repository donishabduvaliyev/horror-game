# Graph Report - horror-game  (2026-12-14)

## Corpus Check
- Corpus is ~25,576 words - fits in a single context window. You may not need a graph.

## Summary
- 397 nodes · 1009 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 63 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Module Cluster 0
- Module Cluster 1
- Module Cluster 2
- Module Cluster 3
- Module Cluster 4
- Module Cluster 5
- Module Cluster 6
- Module Cluster 7
- Module Cluster 8
- Module Cluster 9
- Module Cluster 10
- Module Cluster 11
- Module Cluster 12
- Module Cluster 13

## God Nodes (most connected - your core abstractions)
1. `bootstrap()` - 37 edges
2. `create_box()` - 33 edges
3. `join_objects()` - 32 edges
4. `RoomId` - 24 edges
5. `create_cylinder()` - 23 edges
6. `GameStateSnapshot` - 23 edges
7. `HorrorDirector` - 23 edges
8. `set_origin_bottom_center()` - 22 edges
9. `build_all_props()` - 21 edges
10. `create_tapered_cylinder()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Desktop WebGL 2 Performance Budget` --avoids_wasm_overhead_via--> `CollisionSystem`  [INFERRED]
  docs/ART_DIRECTION.md → src/world/CollisionSystem.ts
- `ElevenLabs + ffmpeg PA Audio Pipeline` --supplies_audio_to--> `SpatialAudioEngine`  [EXTRACTED]
  docs/ASSET_PIPELINE.md → src/audio/SpatialAudioEngine.ts
- `Active Inspection Camera & Shot List` --implemented_by--> `PhotoAnomalySystem`  [EXTRACTED]
  docs/GAME_DESIGN.md → src/camera-tool/PhotoAnomalySystem.ts
- `Endings A/B/C Resolution Matrix` --evaluated_by--> `MemoryDirector`  [EXTRACTED]
  docs/GAME_DESIGN.md → src/directors/MemoryDirector.ts
- `1994 Attendance Register (Line 21 Anomaly)` --mutated_by--> `MemoryDirector`  [EXTRACTED]
  docs/STORY_BIBLE.md → src/directors/MemoryDirector.ts

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "Module Cluster 0"
Cohesion: 0.09
Nodes (17): Endings A/B/C Resolution Matrix, Three Communicating Directors, 1994 Attendance Register (Line 21 Anomaly), EventBus, GameStateSnapshot, PlayerActionLedger, RoomId, HorrorDirector (+9 more)

### Community 1 - "Module Cluster 1"
Cohesion: 0.11
Nodes (16): three, AssetLoader, LoadedModelAsset, ModelId, InputCallbacks, InputSnapshot, BoxCollider, createCanvas() (+8 more)

### Community 2 - "Module Cluster 2"
Cohesion: 0.07
Nodes (13): Desktop WebGL 2 Performance Budget, Active Inspection Camera & Shot List, The Substitute (Entity), PhotoAnomalySystem, bootstrap(), emitInventory(), enterRoom(), handleInteract() (+5 more)

### Community 3 - "Module Cluster 3"
Cohesion: 0.05
Nodes (37): audio, images, models, project, protagonist, school, version, dependencies (+29 more)

### Community 4 - "Module Cluster 4"
Cohesion: 0.06
Nodes (30): BLENDER_CANDIDATES, blenderBin, res, ROOT, box(), buildModels(), cyl(), exporter (+22 more)

### Community 5 - "Module Cluster 5"
Cohesion: 0.14
Nodes (9): CapturedPhoto, GameEventMap, Listener, Chapter1Beat, createInitialGameState(), INITIAL_SHOT_LIST, ShotTargetId, SaveStore (+1 more)

### Community 6 - "Module Cluster 6"
Cohesion: 0.17
Nodes (12): add_bevel_and_normals(), _apply_smooth_shading(), apply_transforms(), count_triangles(), create_curved_panel(), create_hollow_cone(), create_tapered_cylinder(), create_uv_sphere() (+4 more)

### Community 7 - "Module Cluster 7"
Cohesion: 0.26
Nodes (19): build_all_props(), build_apartment_desk(), build_attendance_register(), build_chalkboard(), build_classroom_chair(), build_desk_lamp(), build_dslr_camera(), build_fluorescent_troffer() (+11 more)

### Community 8 - "Module Cluster 8"
Cohesion: 0.18
Nodes (15): _arch_materials(), build_all_architecture(), build_bulletin_board(), build_corridor_window(), build_door_frame(), build_exit_sign(), build_key_ring(), build_school_gate() (+7 more)

### Community 9 - "Module Cluster 9"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 10 - "Module Cluster 10"
Cohesion: 0.17
Nodes (4): make_pbr_material(), set_origin_hinge_edge(), _shift_origin_to_world_point(), smart_uv_unwrap()

## Knowledge Gaps
- **9 isolated node(s):** `Alderbrook Municipal School No. 14`, `Daniel Mercer (Protagonist)`, `The Substitute (Entity)`, `1994 Attendance Register (Line 21 Anomaly)`, `Active Inspection Camera & Shot List` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 138 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `Module Cluster 1` to `Module Cluster 0`, `Module Cluster 3`, `Module Cluster 4`, `Module Cluster 5`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Are the 17 inferred relationships involving `bootstrap()` (e.g. with `.unlock()` and `.getPhotos()`) actually correct?**
  _`bootstrap()` has 17 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Alderbrook Municipal School No. 14`, `Daniel Mercer (Protagonist)`, `The Substitute (Entity)` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Module Cluster 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08825248392752776 - nodes in this community are weakly interconnected._
- **Why does `bootstrap()` connect `Module Cluster 2` to `Module Cluster 0`, `Module Cluster 1`, `Module Cluster 11`, `Module Cluster 5`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `Module Cluster 1` be split into smaller, more focused modules?**
  _Cohesion score 0.11008325624421832 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `Module Cluster 3` to `Module Cluster 0`, `Module Cluster 1`, `Module Cluster 5`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
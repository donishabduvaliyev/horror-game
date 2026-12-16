/** Coordinates RoomGraph topology, occlusion-turn checks, and doorway threshold swaps. */
import * as THREE from 'three';
import type { GameStateSnapshot, RoomId } from '../core/GameState.ts';
import type { Language } from '../i18n/types.ts';
import { MemoryDirector, type RoomVariantDelta } from './MemoryDirector.ts';
import { RoomGraph } from './RoomGraph.ts';

export class SpatialDirector {
  private graph: RoomGraph;

  constructor(graph = new RoomGraph()) {
    this.graph = graph;
  }

  getGraph(): RoomGraph {
    return this.graph;
  }

  resolveDoor(roomId: RoomId, doorId: string, state?: GameStateSnapshot): RoomId | null {
    // "No Way Out": Reception's front exit loops back into the shifted Main Corridor once trapped
    if (roomId === 'reception' && doorId === 'reception_exit_door' && state && state.layer >= 2) {
      return 'main_corridor';
    }
    // Infinite North Wing unlocks the Attendance Hall once loopProgress reaches 3/3
    if (
      roomId === 'infinite_corridor' &&
      doorId === 'inf_north_door' &&
      state &&
      state.ledger.loopProgress >= 3
    ) {
      return 'attendance_hall';
    }
    return this.graph.resolveExit(roomId, doorId);
  }

  /**
   * True when the player's gaze dot-product relative to target direction is < -0.35
   * (facing > ~110 degrees away), guaranteeing swaps never pop in view.
   */
  isZoneOccluded(cameraForwardXZ: THREE.Vector2, toTargetXZ: THREE.Vector2): boolean {
    if (toTargetXZ.lengthSq() < 1e-6 || cameraForwardXZ.lengthSq() < 1e-6) return false;
    const fwd = cameraForwardXZ.clone().normalize();
    const tgt = toTargetXZ.clone().normalize();
    return fwd.dot(tgt) < -0.35;
  }

  shouldShiftCorridor(state: GameStateSnapshot): boolean {
    return (
      state.ledger.photographedTargets.includes('classroom_204') &&
      state.layer < 2
    );
  }

  computeActiveDelta(
    roomId: RoomId,
    state: GameStateSnapshot,
    inBlackout = false,
    lang: Language = 'en',
  ): RoomVariantDelta {
    const corridorShifted =
      state.layer >= 2 ||
      state.beat === 'CORRIDOR_SHIFTED' ||
      state.beat === 'REGISTER_READ_FIRST' ||
      state.beat === 'PA_ANNOUNCEMENT' ||
      state.beat === 'SUBSTITUTE_SIGHTED' ||
      state.beat === 'BLACKOUT_VANISH' ||
      state.beat === 'REGISTER_REVEAL' ||
      state.beat === 'CHAPTER_1_END';

    const blackoutOccurred =
      state.beat === 'BLACKOUT_VANISH' ||
      state.beat === 'REGISTER_REVEAL' ||
      state.beat === 'CHAPTER_1_END';

    return MemoryDirector.getRoomDelta(roomId, state.ledger, {
      corridorShifted,
      blackoutOccurred,
      inBlackout,
      lang,
    });
  }
}

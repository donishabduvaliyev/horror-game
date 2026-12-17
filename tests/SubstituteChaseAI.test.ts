import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  isBlockedByColliders,
  SubstituteChaseAI,
  type ChaseMode,
} from '../src/survival/SubstituteChaseAI.ts';
import { CollisionSystem, type BoxCollider } from '../src/world/CollisionSystem.ts';

function buildClassroom204Colliders(): BoxCollider[] {
  const colliders: BoxCollider[] = [
    // Outer walls from createBoxShell(9.0, 3.2, 8.6)
    { minX: -4.5, maxX: 4.5, minZ: -4.4, maxZ: -4.2 },
    { minX: -4.5, maxX: 4.5, minZ: 4.2, maxZ: 4.4 },
    { minX: -4.6, maxX: -4.4, minZ: -4.3, maxZ: 4.3 },
    { minX: 4.4, maxX: 4.6, minZ: -4.3, maxZ: 4.3 },
    // Teacher desk & CRT table
    { minX: -0.38, maxX: 1.18, minZ: -3.52, maxZ: -2.68 },
    { minX: -3.95, maxX: -2.95, minZ: -3.32, maxZ: -2.58 },
  ];

  // Exact 4x5 student desk grid from RoomFactory.placeClassroomDeskGrid
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const x = -2.0 + c * 1.35;
      const z = -1.55 + r * 1.42;
      colliders.push({
        minX: x - 0.36,
        maxX: x + 0.36,
        minZ: z - 0.36,
        maxZ: z + 0.46,
      });
    }
  }

  return colliders;
}

describe('SubstituteChaseAI A* pathfinding and burst chase kinematics', () => {
  it('computes collision-free A* paths across Classroom 204 desks and center aisles', () => {
    const colliders = buildClassroom204Colliders();
    const ai = new SubstituteChaseAI(42);
    ai.buildNavGrid(colliders);

    const cornerToCorner = ai.findPath(3.3, -3.1, -3.35, 2.6);
    expect(cornerToCorner.length).toBeGreaterThan(0);
    for (const wp of cornerToCorner) {
      expect(isBlockedByColliders(wp.x, wp.z, colliders, 0.16)).toBe(false);
    }

    const toCenterDeskAisle = ai.findPath(3.3, -3.1, -0.02, -0.78);
    expect(toCenterDeskAisle.length).toBeGreaterThan(0);
    const last = toCenterDeskAisle[toCenterDeskAisle.length - 1]!;
    expect(Math.hypot(last.x - -0.02, last.z - -0.78)).toBeLessThan(0.35);
  });

  it('navigates around Classroom 204 desks to catch a stationary target without getting stuck', () => {
    const colliders = buildClassroom204Colliders();
    const collision = new CollisionSystem();
    collision.setColliders(colliders);

    const ai = new SubstituteChaseAI(1994);
    ai.buildNavGrid(colliders);

    const pos = new THREE.Vector3(3.3, 0, -3.1);
    const targetX = -3.35;
    const targetZ = 2.6;

    const seenModes = new Set<ChaseMode>();
    let peakSpeed = 0;
    let stuckFrames = 0;
    let caught = false;

    const dt = 1 / 60;
    for (let frame = 0; frame < 600; frame++) {
      const step = ai.update(dt, pos.x, pos.z, targetX, targetZ);
      seenModes.add(step.mode);
      if (step.speed > peakSpeed) peakSpeed = step.speed;

      const prevX = pos.x;
      const prevZ = pos.z;

      if (step.didTeleportBlink) {
        pos.x = step.nextX;
        pos.z = step.nextZ;
      } else {
        const resolved = collision.resolveMovement(
          pos,
          step.nextX - pos.x,
          step.nextZ - pos.z,
          0.18,
        );
        pos.x = resolved.x;
        pos.z = resolved.z;
      }

      if (step.speed > 0 && Math.hypot(pos.x - prevX, pos.z - prevZ) < 0.004) {
        stuckFrames++;
      } else {
        stuckFrames = 0;
      }
      expect(stuckFrames).toBeLessThan(12);

      if (Math.hypot(targetX - pos.x, targetZ - pos.z) < 1.05) {
        caught = true;
        break;
      }
    }

    expect(caught).toBe(true);
    expect(peakSpeed).toBeGreaterThanOrEqual(3.2);
    expect(seenModes.has('explosive_sprint')).toBe(true);
    expect(seenModes.has('freeze_twitch')).toBe(true);
  });

  it('never shadow-blinks inside colliders or directly on top of player', () => {
    const colliders = buildClassroom204Colliders();
    const ai = new SubstituteChaseAI(777);
    ai.buildNavGrid(colliders);

    let posX = 3.3;
    let posZ = -3.1;
    let observedBlink = false;

    // Keep target across the room so distance remains > 3.6m until shadow_blink fires
    for (let i = 0; i < 400; i++) {
      const playerX = i % 240 < 120 ? -3.35 : 3.3;
      const playerZ = 2.9;
      const step = ai.update(1 / 60, posX, posZ, playerX, playerZ);
      posX = step.nextX;
      posZ = step.nextZ;
      if (step.didTeleportBlink) {
        observedBlink = true;
        expect(isBlockedByColliders(posX, posZ, colliders, 0.16)).toBe(false);
        expect(Math.hypot(playerX - posX, playerZ - posZ)).toBeGreaterThanOrEqual(1.5);
      }
    }

    expect(observedBlink).toBe(true);
  });
});

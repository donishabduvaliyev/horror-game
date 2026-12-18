import { describe, expect, it } from 'vitest';
import { PerceptionSystem } from '../src/survival/PerceptionSystem.ts';
import { StealthSystem } from '../src/survival/StealthSystem.ts';
import type { BoxCollider } from '../src/world/CollisionSystem.ts';

const DESK_OCCLUDERS: readonly BoxCollider[] = [
  { minX: -0.6, maxX: 0.6, minZ: -0.4, maxZ: 0.4 },
];

describe('PerceptionSystem', () => {
  it('blocks line-of-sight across a desk when player crouches but not across low desks when standing', () => {
    expect(PerceptionSystem.hasLineOfSight(0, -2.5, 0, 1.5, DESK_OCCLUDERS, true)).toBe(false);
    expect(PerceptionSystem.hasLineOfSight(0, -2.5, 0, 1.5, DESK_OCCLUDERS, false)).toBe(true);

    // Clear sightline beside desk
    expect(PerceptionSystem.hasLineOfSight(1.5, -2.5, 1.5, 1.5, DESK_OCCLUDERS, true)).toBe(true);
  });

  it('tracks awareness, noise events, and search memory decay without omniscience', () => {
    const perc = new PerceptionSystem();
    const hiddenBehindDesk = StealthSystem.computeProfile({
      playerX: 0,
      playerZ: 0.85,
      isMoving: false,
      slowWalk: false,
      crouching: true,
      flashlightOn: false,
      colliders: DESK_OCCLUDERS,
    });

    // Facing south (+Z -> subYaw = Math.PI) at Z = -3.0 across desk -> occluded and silent
    const unseen = perc.evaluate({
      dt: 0.2,
      nowMs: 1000,
      subX: 0,
      subZ: -3.0,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 0.85,
      stealth: hiddenBehindDesk,
      colliders: DESK_OCCLUDERS,
      searchMemoryMs: 5000,
    });
    expect(unseen.seesPlayer).toBe(false);
    expect(unseen.hearsPlayer).toBe(false);
    expect(unseen.awareness).toBe(0);
    expect(unseen.lastKnownPos).toBeNull();

    // Shutter noise event within radius triggers sound detection & lastKnownPos memory
    const heard = perc.evaluate({
      dt: 0.2,
      nowMs: 1200,
      subX: 0,
      subZ: -3.0,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 0.85,
      stealth: hiddenBehindDesk,
      colliders: DESK_OCCLUDERS,
      noiseEvents: [{ x: 0, z: 0.85, radius: 6.0 }],
      searchMemoryMs: 5000,
    });
    expect(heard.hearsPlayer).toBe(true);
    expect(heard.senseSource).toBe('sound');
    expect(heard.lastKnownPos).toEqual({ x: 0, z: 0.85 });

    // After searchMemoryMs expires with no sight/sound, lastKnownPos is cleared
    const forgotten = perc.evaluate({
      dt: 0.2,
      nowMs: 7000,
      subX: 0,
      subZ: -3.0,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 0.85,
      stealth: hiddenBehindDesk,
      colliders: DESK_OCCLUDERS,
      searchMemoryMs: 5000,
    });
    expect(forgotten.lastKnownPos).toBeNull();
    expect(forgotten.senseSource).toBe('none');
  });
});

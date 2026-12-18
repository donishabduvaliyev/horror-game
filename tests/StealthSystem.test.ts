import { describe, expect, it } from 'vitest';
import { StealthSystem } from '../src/survival/StealthSystem.ts';
import type { BoxCollider } from '../src/world/CollisionSystem.ts';

const ROOM_AND_DESK: readonly BoxCollider[] = [
  // Outer room wall (width 9m > 3.6m, excluded from cover)
  { minX: -4.5, maxX: 4.5, minZ: -4.5, maxZ: -4.3 },
  // Interior student desk (width 1.1m, depth 0.7m)
  { minX: -0.55, maxX: 0.55, minZ: -0.35, maxZ: 0.35 },
];

describe('StealthSystem', () => {
  it('detects desk cover only when crouching near interior furniture', () => {
    const crouchedBehindDesk = StealthSystem.computeProfile({
      playerX: 0.0,
      playerZ: 0.75,
      isMoving: false,
      slowWalk: false,
      crouching: true,
      flashlightOn: false,
      colliders: ROOM_AND_DESK,
      tension: 40,
    });
    expect(crouchedBehindDesk.inCover).toBe(true);
    expect(crouchedBehindDesk.posture).toBe('hidden');
    expect(crouchedBehindDesk.visibilityFactor).toBeLessThan(0.35);

    // Standing next to the same desk does NOT grant cover
    const standingByDesk = StealthSystem.computeProfile({
      playerX: 0.0,
      playerZ: 0.75,
      isMoving: true,
      slowWalk: false,
      crouching: false,
      flashlightOn: false,
      colliders: ROOM_AND_DESK,
      tension: 40,
    });
    expect(standingByDesk.inCover).toBe(false);
    expect(standingByDesk.posture).toBe('exposed');
    expect(standingByDesk.noiseRadius).toBe(7.5);
  });

  it('penalizes visibility and posture when flashlight is active while crouching', () => {
    const crouchedWithLight = StealthSystem.computeProfile({
      playerX: 0.0,
      playerZ: 0.75,
      isMoving: true,
      slowWalk: false,
      crouching: true,
      flashlightOn: true,
      colliders: ROOM_AND_DESK,
    });
    expect(crouchedWithLight.inCover).toBe(true);
    expect(crouchedWithLight.posture).toBe('exposed');
    expect(crouchedWithLight.visibilityFactor).toBeGreaterThan(0.5);
    expect(crouchedWithLight.noiseRadius).toBe(1.9);
  });
});

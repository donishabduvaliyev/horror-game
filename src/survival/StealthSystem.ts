/** Deterministic Stealth, Desk-Cover & Noise-Radius Calculator for Milestone 4. */
import type { BoxCollider } from '../world/CollisionSystem.ts';

export type StealthPosture = 'exposed' | 'quiet' | 'hidden';

export interface StealthProfile {
  readonly crouching: boolean;
  readonly inCover: boolean;
  readonly noiseRadius: number;
  readonly visibilityFactor: number;
  readonly posture: StealthPosture;
}

export interface StealthInput {
  readonly playerX: number;
  readonly playerZ: number;
  readonly isMoving: boolean;
  readonly slowWalk: boolean;
  readonly crouching: boolean;
  readonly flashlightOn: boolean;
  readonly colliders: readonly BoxCollider[];
  readonly tension?: number;
  readonly sprinting?: boolean;
  readonly inLocker?: boolean;
}

export class StealthSystem {
  /** Exclude outer room walls so crouching against furniture (desks/tables/lockers) defines cover. */
  static isInteriorCoverBox(box: BoxCollider): boolean {
    const width = box.maxX - box.minX;
    const depth = box.maxZ - box.minZ;
    return width <= 3.6 && depth <= 3.6 && width > 0.08 && depth > 0.08;
  }

  static isNearCover(
    x: number,
    z: number,
    colliders: readonly BoxCollider[],
    coverRadius = 0.82,
  ): boolean {
    const rSq = coverRadius * coverRadius;
    for (const box of colliders) {
      if (!StealthSystem.isInteriorCoverBox(box)) continue;
      const cx = Math.max(box.minX, Math.min(x, box.maxX));
      const cz = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - cx;
      const dz = z - cz;
      if (dx * dx + dz * dz <= rSq) {
        return true;
      }
    }
    return false;
  }

  static computeProfile(input: StealthInput): StealthProfile {
    const inCover =
      input.crouching && StealthSystem.isNearCover(input.playerX, input.playerZ, input.colliders);

    let noiseRadius: number;
    if (input.inLocker) {
      noiseRadius = 0.25;
    } else if (!input.isMoving) {
      noiseRadius = (input.tension ?? 0) >= 85 ? 1.1 : 0.4;
    } else if (input.crouching) {
      noiseRadius = 1.9;
    } else if (input.slowWalk) {
      noiseRadius = 3.2;
    } else if (input.sprinting) {
      noiseRadius = 10.5;
    } else {
      noiseRadius = 7.5;
    }

    if (input.inLocker && !input.flashlightOn) {
      return {
        crouching: true,
        inCover: true,
        noiseRadius,
        visibilityFactor: 0,
        posture: 'hidden',
      };
    }

    let visibility = 1.0;
    if (input.crouching) visibility *= 0.55;
    if (inCover) visibility *= 0.48;
    if (input.flashlightOn) visibility += 0.35;
    const visibilityFactor = Math.round(Math.max(0.18, Math.min(1.35, visibility)) * 100) / 100;

    let posture: StealthPosture;
    if (inCover && !input.flashlightOn) {
      posture = 'hidden';
    } else if ((input.crouching || input.slowWalk || !input.isMoving) && !input.flashlightOn) {
      posture = 'quiet';
    } else {
      posture = 'exposed';
    }

    return {
      crouching: input.crouching,
      inCover,
      noiseRadius,
      visibilityFactor,
      posture,
    };
  }
}

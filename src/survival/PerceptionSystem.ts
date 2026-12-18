/** Non-omniscient 2D vision-cone, obstacle LOS occlusion, noise detection & search memory. */
import type { BoxCollider } from '../world/CollisionSystem.ts';
import { StealthSystem, type StealthProfile } from './StealthSystem.ts';

export interface NoiseEvent {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}

export interface PerceptionSnapshot {
  readonly seesPlayer: boolean;
  readonly hearsPlayer: boolean;
  readonly awareness: number;
  readonly lastKnownPos: { readonly x: number; readonly z: number } | null;
  readonly lastSensedAtMs: number;
  readonly senseSource: 'none' | 'sight' | 'sound';
}

export interface PerceptionEvalInput {
  readonly dt: number;
  readonly nowMs: number;
  readonly subX: number;
  readonly subZ: number;
  readonly subYaw: number;
  readonly playerX: number;
  readonly playerZ: number;
  readonly stealth: StealthProfile;
  readonly colliders: readonly BoxCollider[];
  readonly noiseEvents?: readonly NoiseEvent[];
  readonly searchMemoryMs?: number;
}

export class PerceptionSystem {
  private awareness = 0;
  private lastKnownPos: { readonly x: number; readonly z: number } | null = null;
  private lastSensedAtMs = 0;
  private senseSource: 'none' | 'sight' | 'sound' = 'none';

  reset(): void {
    this.awareness = 0;
    this.lastKnownPos = null;
    this.lastSensedAtMs = 0;
    this.senseSource = 'none';
  }

  /** Standard 2D Liang-Barsky slab segment-vs-AABB test excluding immediate endpoint grazing. */
  static segmentIntersectsBox(
    ax: number,
    az: number,
    bx: number,
    bz: number,
    box: BoxCollider,
  ): boolean {
    const dx = bx - ax;
    const dz = bz - az;
    let tMin = 0.02;
    let tMax = 0.98;

    const checkAxis = (p: number, qMin: number, qMax: number): boolean => {
      if (Math.abs(p) < 1e-8) {
        return true;
      }
      const inv = 1 / p;
      let t1 = (qMin - (p === dx ? ax : az)) * inv;
      let t2 = (qMax - (p === dx ? ax : az)) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      return tMin <= tMax;
    };

    if (Math.abs(dx) < 1e-8) {
      if (ax < box.minX || ax > box.maxX) return false;
    } else if (!checkAxis(dx, box.minX, box.maxX)) {
      return false;
    }

    if (Math.abs(dz) < 1e-8) {
      if (az < box.minZ || az > box.maxZ) return false;
    } else if (!checkAxis(dz, box.minZ, box.maxZ)) {
      return false;
    }

    return tMin <= tMax;
  }

  static hasLineOfSight(
    fromX: number,
    fromZ: number,
    toX: number,
    toZ: number,
    colliders: readonly BoxCollider[],
    playerCrouching: boolean,
  ): boolean {
    for (const box of colliders) {
      const w = box.maxX - box.minX;
      const d = box.maxZ - box.minZ;
      if (w <= 0.08 || d <= 0.08) continue;

      const isInteriorFurniture = StealthSystem.isInteriorCoverBox(box);
      const isDividerWall = Math.min(w, d) < 1.2 && Math.max(w, d) >= 2.2;
      const blocksWhileStanding = (isInteriorFurniture && (w >= 2.2 || d >= 2.2)) || isDividerWall;

      const blocks = playerCrouching
        ? isInteriorFurniture || isDividerWall
        : blocksWhileStanding;

      if (!blocks) continue;
      if (PerceptionSystem.segmentIntersectsBox(fromX, fromZ, toX, toZ, box)) {
        return false;
      }
    }
    return true;
  }

  evaluate(input: PerceptionEvalInput): PerceptionSnapshot {
    const dt = Math.max(0, Math.min(0.2, input.dt));
    const searchMemoryMs = input.searchMemoryMs ?? 7500;

    const dx = input.playerX - input.subX;
    const dz = input.playerZ - input.subZ;
    const dist = Math.hypot(dx, dz);

    const fwdX = -Math.sin(input.subYaw);
    const fwdZ = -Math.cos(input.subYaw);
    const dot = dist > 1e-4 ? (fwdX * dx + fwdZ * dz) / dist : 1.0;

    const visionRange = Math.max(1.85, 10.5 * input.stealth.visibilityFactor);
    const inCone = dist <= 1.85 || (dist <= visionRange && dot >= 0.5);
    const seesPlayer =
      inCone &&
      PerceptionSystem.hasLineOfSight(
        input.subX,
        input.subZ,
        input.playerX,
        input.playerZ,
        input.colliders,
        input.stealth.crouching,
      );

    let heardPos: { readonly x: number; readonly z: number } | null = null;
    if (dist <= input.stealth.noiseRadius) {
      heardPos = { x: input.playerX, z: input.playerZ };
    } else if (input.noiseEvents && input.noiseEvents.length > 0) {
      for (const ev of input.noiseEvents) {
        if (Math.hypot(ev.x - input.subX, ev.z - input.subZ) <= ev.radius) {
          heardPos = { x: ev.x, z: ev.z };
          break;
        }
      }
    }
    const hearsPlayer = heardPos !== null;

    if (seesPlayer) {
      this.awareness = dist < 2.6 ? 100 : Math.min(100, this.awareness + 74 * dt);
      this.lastKnownPos = { x: input.playerX, z: input.playerZ };
      this.lastSensedAtMs = input.nowMs;
      this.senseSource = 'sight';
    } else if (hearsPlayer && heardPos) {
      this.awareness = Math.min(100, this.awareness + 46 * dt);
      this.lastKnownPos = heardPos;
      this.lastSensedAtMs = input.nowMs;
      this.senseSource = 'sound';
    } else {
      this.awareness = Math.max(0, this.awareness - 19 * dt);
      if (this.lastKnownPos && input.nowMs - this.lastSensedAtMs > searchMemoryMs) {
        this.lastKnownPos = null;
        this.senseSource = 'none';
      }
    }

    return {
      seesPlayer,
      hearsPlayer,
      awareness: Math.round(this.awareness * 10) / 10,
      lastKnownPos: this.lastKnownPos,
      lastSensedAtMs: this.lastSensedAtMs,
      senseSource: this.senseSource,
    };
  }
}

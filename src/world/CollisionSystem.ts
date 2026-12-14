/** Lightweight sub-stepped sliding-capsule vs AABB collision solver (prevents tunneling on thin walls). */
import * as THREE from 'three';

export interface BoxCollider {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export class CollisionSystem {
  private colliders: BoxCollider[] = [];

  setColliders(boxes: readonly BoxCollider[]): void {
    this.colliders = [...boxes];
  }

  getColliders(): readonly BoxCollider[] {
    return this.colliders;
  }

  /** Push a horizontal circle (player capsule) smoothly out of all blocking AABBs using sub-steps. */
  resolveMovement(
    current: THREE.Vector3,
    deltaX: number,
    deltaZ: number,
    radius = 0.34,
  ): THREE.Vector3 {
    const distTotal = Math.hypot(deltaX, deltaZ);
    const steps = Math.max(1, Math.ceil(distTotal / 0.08));
    const stepX = deltaX / steps;
    const stepZ = deltaZ / steps;

    let x = current.x;
    let z = current.z;

    for (let s = 0; s < steps; s++) {
      x += stepX;
      z += stepZ;

      // Two resolution passes prevent corner snagging when sliding along angled walls
      for (let pass = 0; pass < 2; pass++) {
        for (const box of this.colliders) {
          const closestX = Math.max(box.minX, Math.min(x, box.maxX));
          const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
          const dx = x - closestX;
          const dz = z - closestZ;
          const distSq = dx * dx + dz * dz;

          if (distSq < radius * radius) {
            if (distSq > 1e-8) {
              const dist = Math.sqrt(distSq);
              const push = radius - dist;
              x += (dx / dist) * push;
              z += (dz / dist) * push;
            } else {
              const penLeft = Math.abs(x - box.minX);
              const penRight = Math.abs(box.maxX - x);
              const penTop = Math.abs(z - box.minZ);
              const penBot = Math.abs(box.maxZ - z);
              const minPen = Math.min(penLeft, penRight, penTop, penBot);
              if (minPen === penLeft) x = box.minX - radius;
              else if (minPen === penRight) x = box.maxX + radius;
              else if (minPen === penTop) z = box.minZ - radius;
              else z = box.maxZ + radius;
            }
          }
        }
      }
    }

    return new THREE.Vector3(
      Number.isFinite(x) ? x : current.x,
      current.y,
      Number.isFinite(z) ? z : current.z,
    );
  }
}

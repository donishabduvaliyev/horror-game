/**
 * Obstacle-aware 2D A* navgrid + deterministic predatory burst chase AI for The Substitute.
 * Replaces straight-line desk-snagging pursuit with aisle navigation, sudden freeze-twitches,
 * explosive sprint surges, and shadow-blink advances along verified walkable paths.
 */
import { createRng } from '../core/SeededRng.ts';
import type { BoxCollider } from '../world/CollisionSystem.ts';

export type ChaseMode =
  | 'stalk_burst'
  | 'freeze_twitch'
  | 'explosive_sprint'
  | 'shadow_blink';

export type ChaseClip = 'stare' | 'stalk' | 'lunge';

export type ChaseAudioCue =
  | 'footstep'
  | 'substitute_rasp'
  | 'substitute_breath'
  | 'stinger'
  | 'chair_scrape';

export interface Vec2XZ {
  readonly x: number;
  readonly z: number;
}

export interface ChaseStepOutput {
  readonly nextX: number;
  readonly nextZ: number;
  readonly lookX: number;
  readonly lookZ: number;
  readonly mode: ChaseMode;
  readonly modeChanged: boolean;
  readonly speed: number;
  readonly clip: ChaseClip;
  readonly clipTimeScale: number;
  readonly opacity: number;
  readonly lampDimMultiplier: number;
  readonly audioCues: readonly ChaseAudioCue[];
  readonly triggerHallucinationPulse: boolean;
  readonly didTeleportBlink: boolean;
  readonly pathLength: number;
}

interface NavGrid {
  readonly minX: number;
  readonly minZ: number;
  readonly cellSize: number;
  readonly cols: number;
  readonly rows: number;
  readonly walkable: Uint8Array;
  readonly colliders: readonly BoxCollider[];
  readonly agentRadius: number;
}

const DEFAULT_CELL_SIZE = 0.14;
const DEFAULT_AGENT_RADIUS = 0.18;

const DIRS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class SubstituteChaseAI {
  private rng: () => number;
  private grid: NavGrid | null = null;
  private mode: ChaseMode = 'stalk_burst';
  private modeTimer = 0;
  private modeDuration = 0.8;
  private cachedPath: Vec2XZ[] = [];
  private pathRecalcTimer = 0;
  private footstepTimer = 0;
  private blinkCooldown = 2.6;
  private blinkTeleported = false;
  private blinkStartX = 0;
  private blinkStartZ = 0;
  private feintSign = 1;

  // Stuck detection watchdog
  private watchdogTimer = 0;
  private watchdogAnchorX = 0;
  private watchdogAnchorZ = 0;
  private watchdogInitialized = false;

  constructor(seed = 19941114) {
    this.rng = createRng(seed);
  }

  reset(seed = 19941114): void {
    this.rng = createRng(seed);
    this.mode = 'stalk_burst';
    this.modeTimer = 0;
    this.modeDuration = 0.72 + this.rng() * 0.35;
    this.cachedPath = [];
    this.pathRecalcTimer = 0;
    this.footstepTimer = 0;
    this.blinkCooldown = 1.5 + this.rng() * 0.4;
    this.blinkTeleported = false;
    this.feintSign = this.rng() < 0.5 ? 1 : -1;
    this.watchdogTimer = 0;
    this.watchdogInitialized = false;
  }

  getMode(): ChaseMode {
    return this.mode;
  }

  buildNavGrid(
    colliders: readonly BoxCollider[],
    agentRadius = DEFAULT_AGENT_RADIUS,
    cellSize = DEFAULT_CELL_SIZE,
  ): void {
    let minX = -4.5;
    let maxX = 4.5;
    let minZ = -4.3;
    let maxZ = 4.3;

    if (colliders.length > 0) {
      minX = Infinity;
      maxX = -Infinity;
      minZ = Infinity;
      maxZ = -Infinity;
      for (const box of colliders) {
        if (box.minX < minX) minX = box.minX;
        if (box.maxX > maxX) maxX = box.maxX;
        if (box.minZ < minZ) minZ = box.minZ;
        if (box.maxZ > maxZ) maxZ = box.maxZ;
      }
    }

    const cols = Math.max(4, Math.ceil((maxX - minX) / cellSize));
    const rows = Math.max(4, Math.ceil((maxZ - minZ) / cellSize));
    const walkable = new Uint8Array(cols * rows);

    for (let r = 0; r < rows; r++) {
      const cz = minZ + (r + 0.5) * cellSize;
      for (let c = 0; c < cols; c++) {
        const cx = minX + (c + 0.5) * cellSize;
        walkable[r * cols + c] = isBlockedByColliders(cx, cz, colliders, agentRadius) ? 0 : 1;
      }
    }

    this.grid = {
      minX,
      minZ,
      cellSize,
      cols,
      rows,
      walkable,
      colliders: [...colliders],
      agentRadius,
    };
    this.cachedPath = [];
    this.pathRecalcTimer = 0;
  }

  findPath(startX: number, startZ: number, goalX: number, goalZ: number): Vec2XZ[] {
    if (!this.grid) {
      return [{ x: goalX, z: goalZ }];
    }

    const g = this.grid;
    const rawStartC = clamp(Math.floor((startX - g.minX) / g.cellSize), 0, g.cols - 1);
    const rawStartR = clamp(Math.floor((startZ - g.minZ) / g.cellSize), 0, g.rows - 1);
    const rawGoalC = clamp(Math.floor((goalX - g.minX) / g.cellSize), 0, g.cols - 1);
    const rawGoalR = clamp(Math.floor((goalZ - g.minZ) / g.cellSize), 0, g.rows - 1);

    const startCell = this.findNearestWalkableCell(rawStartC, rawStartR);
    const goalCell = this.findNearestWalkableCell(rawGoalC, rawGoalR);
    if (!startCell || !goalCell) {
      return [{ x: goalX, z: goalZ }];
    }

    const startIdx = startCell[1] * g.cols + startCell[0];
    const goalIdx = goalCell[1] * g.cols + goalCell[0];
    if (startIdx === goalIdx) {
      return [this.cellToWorld(goalCell[0], goalCell[1])];
    }

    const total = g.cols * g.rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const parent = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    const openHeap: number[] = [startIdx];

    gScore[startIdx] = 0;
    fScore[startIdx] = octileDist(startCell[0], startCell[1], goalCell[0], goalCell[1]);
    inOpen[startIdx] = 1;

    const pushHeap = (idx: number): void => {
      openHeap.push(idx);
      let i = openHeap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        const currF = fScore[openHeap[i]!]!;
        const parentF = fScore[openHeap[p]!]!;
        if (currF >= parentF) break;
        const tmp = openHeap[i]!;
        openHeap[i] = openHeap[p]!;
        openHeap[p] = tmp;
        i = p;
      }
    };

    const popHeap = (): number => {
      const top = openHeap[0]!;
      const last = openHeap.pop()!;
      if (openHeap.length > 0) {
        openHeap[0] = last;
        let i = 0;
        const len = openHeap.length;
        while (true) {
          const left = i * 2 + 1;
          const right = left + 1;
          let smallest = i;
          if (left < len && fScore[openHeap[left]!]! < fScore[openHeap[smallest]!]!) {
            smallest = left;
          }
          if (right < len && fScore[openHeap[right]!]! < fScore[openHeap[smallest]!]!) {
            smallest = right;
          }
          if (smallest === i) break;
          const tmp = openHeap[i]!;
          openHeap[i] = openHeap[smallest]!;
          openHeap[smallest] = tmp;
          i = smallest;
        }
      }
      return top;
    };

    let found = false;
    while (openHeap.length > 0) {
      const current = popHeap();
      inOpen[current] = 0;
      if (current === goalIdx) {
        found = true;
        break;
      }
      closed[current] = 1;

      const cr = Math.floor(current / g.cols);
      const cc = current - cr * g.cols;
      const curG = gScore[current]!;

      for (const [dc, dr, cost] of DIRS) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (nc < 0 || nc >= g.cols || nr < 0 || nr >= g.rows) continue;
        const nIdx = nr * g.cols + nc;
        if (closed[nIdx] === 1 || g.walkable[nIdx] === 0) continue;

        // Prevent cutting corners through diagonally adjacent colliders
        if (dc !== 0 && dr !== 0) {
          if (g.walkable[cr * g.cols + nc] === 0 || g.walkable[nr * g.cols + cc] === 0) {
            continue;
          }
        }

        const tentativeG = curG + cost;
        if (tentativeG < gScore[nIdx]!) {
          parent[nIdx] = current;
          gScore[nIdx] = tentativeG;
          const h = octileDist(nc, nr, goalCell[0], goalCell[1]) * 1.001;
          fScore[nIdx] = tentativeG + h;
          if (inOpen[nIdx] === 0) {
            inOpen[nIdx] = 1;
            pushHeap(nIdx);
          } else {
            // Re-heapify existing entry simply by pushing duplicate & ignoring stale closed pops
            pushHeap(nIdx);
          }
        }
      }
    }

    if (!found) {
      const fallback = this.cellToWorld(startCell[0], startCell[1]);
      return [fallback];
    }

    const rawWaypoints: Vec2XZ[] = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      const r = Math.floor(cur / g.cols);
      const c = cur - r * g.cols;
      rawWaypoints.push(this.cellToWorld(c, r));
      cur = parent[cur]!;
    }
    rawWaypoints.reverse();

    if (rawWaypoints.length === 0) {
      return [this.cellToWorld(goalCell[0], goalCell[1])];
    }

    return this.smoothPath(startX, startZ, rawWaypoints);
  }

  update(
    dtRaw: number,
    curX: number,
    curZ: number,
    playerX: number,
    playerZ: number,
  ): ChaseStepOutput {
    const dt = Math.max(0.001, Math.min(0.05, dtRaw));
    const audioCues: ChaseAudioCue[] = [];
    const prevMode = this.mode;
    let triggerHallucinationPulse = false;
    let didTeleportBlink = false;

    const directDist = Math.hypot(playerX - curX, playerZ - curZ);

    this.modeTimer += dt;
    this.pathRecalcTimer -= dt;
    this.blinkCooldown = Math.max(0, this.blinkCooldown - dt);

    // Watchdog prevents wedging if a corner friction slows velocity
    if (!this.watchdogInitialized) {
      this.watchdogInitialized = true;
      this.watchdogAnchorX = curX;
      this.watchdogAnchorZ = curZ;
      this.watchdogTimer = 0;
    } else if (this.mode === 'stalk_burst' || this.mode === 'explosive_sprint') {
      this.watchdogTimer += dt;
      if (this.watchdogTimer >= 0.24) {
        const progressed = Math.hypot(curX - this.watchdogAnchorX, curZ - this.watchdogAnchorZ);
        if (progressed < 0.05) {
          this.pathRecalcTimer = 0;
          this.feintSign *= -1;
        }
        this.watchdogAnchorX = curX;
        this.watchdogAnchorZ = curZ;
        this.watchdogTimer = 0;
      }
    } else {
      this.watchdogAnchorX = curX;
      this.watchdogAnchorZ = curZ;
      this.watchdogTimer = 0;
    }

    // State machine transitions
    if (this.modeTimer >= this.modeDuration) {
      if (this.mode === 'stalk_burst') {
        if (this.blinkCooldown <= 0 && directDist > 3.6 && this.cachedPath.length >= 2) {
          this.enterMode('shadow_blink');
          this.blinkTeleported = false;
          this.blinkStartX = curX;
          this.blinkStartZ = curZ;
        } else {
          this.enterMode('freeze_twitch');
          audioCues.push('substitute_rasp');
        }
      } else if (this.mode === 'freeze_twitch') {
        this.enterMode('explosive_sprint');
        audioCues.push(this.rng() < 0.5 ? 'stinger' : 'substitute_breath');
      } else if (this.mode === 'shadow_blink') {
        this.enterMode('explosive_sprint');
        audioCues.push('stinger');
      } else {
        // explosive_sprint -> brief freeze twitch or fast stalk burst
        if (directDist > 2.2 && this.rng() < 0.48) {
          this.enterMode('freeze_twitch');
          audioCues.push('substitute_rasp');
        } else {
          this.enterMode('stalk_burst');
        }
      }
    }

    const modeChanged = this.mode !== prevMode;

    // Refresh A* route at ~7 Hz or whenever empty/mode transitions
    if (this.pathRecalcTimer <= 0 || this.cachedPath.length === 0 || modeChanged) {
      this.cachedPath = this.findPath(curX, curZ, playerX, playerZ);
      this.pathRecalcTimer = 0.14;
    }

    // Prune reached waypoints
    while (this.cachedPath.length > 1) {
      const wp = this.cachedPath[0]!;
      if (Math.hypot(wp.x - curX, wp.z - curZ) < 0.24) {
        this.cachedPath.shift();
      } else {
        break;
      }
    }

    const targetWp = this.cachedPath[0] ?? { x: playerX, z: playerZ };

    let nextX = curX;
    let nextZ = curZ;
    let lookX = directDist < 2.2 ? playerX : targetWp.x;
    let lookZ = directDist < 2.2 ? playerZ : targetWp.z;
    let speed = 0;
    let clip: ChaseClip = 'stalk';
    let clipTimeScale = 1.4;
    let opacity = 1.0;
    let lampDimMultiplier = 1.0;

    if (this.mode === 'freeze_twitch') {
      speed = 0;
      clip = 'stare';
      clipTimeScale = 2.2;
      lookX = playerX;
      lookZ = playerZ;
      this.footstepTimer = 0;
    } else if (this.mode === 'shadow_blink') {
      clip = 'lunge';
      clipTimeScale = 2.0;
      lookX = playerX;
      lookZ = playerZ;
      opacity = 0.14;
      lampDimMultiplier = 0.2;

      if (!this.blinkTeleported && this.modeTimer >= 0.085) {
        this.blinkTeleported = true;
        didTeleportBlink = true;
        triggerHallucinationPulse = true;
        audioCues.push('chair_scrape');
        const advanced = this.advanceAlongPath(this.blinkStartX, this.blinkStartZ, playerX, playerZ, 2.15, 1.85);
        nextX = advanced.x;
        nextZ = advanced.z;
        this.blinkCooldown = 4.6 + this.rng() * 1.4;
        this.cachedPath = this.findPath(nextX, nextZ, playerX, playerZ);
      }
    } else {
      const isSprint = this.mode === 'explosive_sprint';
      speed = isSprint ? 3.55 : 2.3;
      clip = isSprint ? 'lunge' : 'stalk';
      clipTimeScale = isSprint ? 1.88 : 1.48;

      const toWpX = targetWp.x - curX;
      const toWpZ = targetWp.z - curZ;
      const wpDist = Math.hypot(toWpX, toWpZ);
      if (wpDist > 0.005) {
        const dirX = toWpX / wpDist;
        const dirZ = toWpZ / wpDist;
        const step = Math.min(speed * dt, Math.max(wpDist, speed * dt * 0.5));

        let moveX = dirX * step;
        let moveZ = dirZ * step;

        // Sharp erratic lateral feint in open space during sprints (never clipping desks)
        if (isSprint && directDist > 2.0 && wpDist > 0.65 && this.grid) {
          const lateral = Math.sin(this.modeTimer * 18) * 0.24 * this.feintSign;
          const feintX = moveX + -dirZ * lateral * step;
          const feintZ = moveZ + dirX * lateral * step;
          if (!isBlockedByColliders(curX + feintX, curZ + feintZ, this.grid.colliders, this.grid.agentRadius)) {
            moveX = feintX;
            moveZ = feintZ;
          }
        }

        nextX = curX + moveX;
        nextZ = curZ + moveZ;
      }

      this.footstepTimer += dt;
      const stepPeriod = isSprint ? 0.21 : 0.36;
      if (this.footstepTimer >= stepPeriod) {
        this.footstepTimer -= stepPeriod;
        audioCues.push('footstep');
      }
    }

    return {
      nextX,
      nextZ,
      lookX,
      lookZ,
      mode: this.mode,
      modeChanged,
      speed,
      clip,
      clipTimeScale,
      opacity,
      lampDimMultiplier,
      audioCues,
      triggerHallucinationPulse,
      didTeleportBlink,
      pathLength: this.cachedPath.length,
    };
  }

  private enterMode(next: ChaseMode): void {
    this.mode = next;
    this.modeTimer = 0;
    this.feintSign = this.rng() < 0.5 ? 1 : -1;
    switch (next) {
      case 'stalk_burst':
        this.modeDuration = 0.62 + this.rng() * 0.45;
        break;
      case 'freeze_twitch':
        this.modeDuration = 0.16 + this.rng() * 0.14;
        break;
      case 'explosive_sprint':
        this.modeDuration = 0.72 + this.rng() * 0.45;
        break;
      case 'shadow_blink':
        this.modeDuration = 0.18;
        break;
    }
  }

  private cellToWorld(col: number, row: number): Vec2XZ {
    const g = this.grid!;
    return {
      x: g.minX + (col + 0.5) * g.cellSize,
      z: g.minZ + (row + 0.5) * g.cellSize,
    };
  }

  private findNearestWalkableCell(col: number, row: number): [number, number] | null {
    const g = this.grid!;
    if (g.walkable[row * g.cols + col] === 1) {
      return [col, row];
    }

    let bestDistSq = Infinity;
    let best: [number, number] | null = null;
    for (let rad = 1; rad <= 10; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = col + dc;
          const nr = row + dr;
          if (nc < 0 || nc >= g.cols || nr < 0 || nr >= g.rows) continue;
          if (g.walkable[nr * g.cols + nc] !== 1) continue;
          const dSq = dc * dc + dr * dr;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            best = [nc, nr];
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  private smoothPath(startX: number, startZ: number, raw: readonly Vec2XZ[]): Vec2XZ[] {
    if (raw.length <= 1 || !this.grid) return [...raw];
    const points: Vec2XZ[] = [{ x: startX, z: startZ }, ...raw];
    const smoothed: Vec2XZ[] = [];
    let anchorIdx = 0;

    while (anchorIdx < points.length - 1) {
      const anchor = points[anchorIdx]!;
      let furthest = anchorIdx + 1;
      for (let cand = points.length - 1; cand > anchorIdx + 1; cand--) {
        const target = points[cand]!;
        if (this.hasLineOfSight(anchor.x, anchor.z, target.x, target.z)) {
          furthest = cand;
          break;
        }
      }
      smoothed.push(points[furthest]!);
      anchorIdx = furthest;
    }

    return smoothed;
  }

  private hasLineOfSight(ax: number, az: number, bx: number, bz: number): boolean {
    const g = this.grid;
    if (!g) return true;
    const dist = Math.hypot(bx - ax, bz - az);
    const stepSize = Math.min(0.06, g.cellSize * 0.45);
    const steps = Math.max(1, Math.ceil(dist / stepSize));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = ax + (bx - ax) * t;
      const pz = az + (bz - az) * t;
      if (isBlockedByColliders(px, pz, g.colliders, g.agentRadius)) {
        return false;
      }
    }
    return true;
  }

  private advanceAlongPath(
    startX: number,
    startZ: number,
    playerX: number,
    playerZ: number,
    advanceDist: number,
    minPlayerDist: number,
  ): Vec2XZ {
    let curX = startX;
    let curZ = startZ;
    let remaining = advanceDist;

    for (const wp of this.cachedPath) {
      if (remaining <= 0) break;
      const dx = wp.x - curX;
      const dz = wp.z - curZ;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 0.001) continue;

      const take = Math.min(remaining, segLen);
      const steps = Math.max(1, Math.ceil(take / 0.1));
      let stoppedEarly = false;
      for (let s = 1; s <= steps; s++) {
        const frac = (s / steps) * (take / segLen);
        const candX = curX + dx * frac;
        const candZ = curZ + dz * frac;
        if (Math.hypot(playerX - candX, playerZ - candZ) < minPlayerDist) {
          stoppedEarly = true;
          break;
        }
        if (this.grid && isBlockedByColliders(candX, candZ, this.grid.colliders, this.grid.agentRadius)) {
          stoppedEarly = true;
          break;
        }
        curX = candX;
        curZ = candZ;
      }
      if (stoppedEarly) break;
      remaining -= take;
    }

    return { x: curX, z: curZ };
  }
}

export function isBlockedByColliders(
  x: number,
  z: number,
  colliders: readonly BoxCollider[],
  radius: number,
): boolean {
  for (const box of colliders) {
    if (
      x >= box.minX - radius &&
      x <= box.maxX + radius &&
      z >= box.minZ - radius &&
      z <= box.maxZ + radius
    ) {
      return true;
    }
  }
  return false;
}

function octileDist(c1: number, r1: number, c2: number, r2: number): number {
  const dx = Math.abs(c1 - c2);
  const dr = Math.abs(r1 - r2);
  return Math.max(dx, dr) + (Math.SQRT2 - 1) * Math.min(dx, dr);
}

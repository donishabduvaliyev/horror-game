/** Manages live PS2-era classroom NPCs, Mr. Vance chalkboard pacing, interrogation tells, and 3D close-up framing. */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { InterrogationTopic, InvestigationState } from '../core/GameState.ts';
import type { InteractableTarget } from '../world/RoomFactory.ts';
import { getCharacterProfile, getLocalizedRoleLabel } from './CharacterDatabase.ts';
import { NpcEntity, type NpcClipKey } from './NpcEntity.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

export interface RoomNpcPlacement {
  readonly npcId: string;
  readonly position: readonly [number, number, number];
  readonly rotY: number;
}

const VANCE_WAYPOINTS: ReadonlyArray<{ x: number; z: number; pauseYaw: number; clip: NpcClipKey; holdSec: number }> = [
  { x: 1.75, z: -2.95, pauseYaw: Math.PI - 0.22, clip: 'teacher_idle', holdSec: 4.5 },
  { x: 0.45, z: -3.65, pauseYaw: 0.0, clip: 'teacher_chalk', holdSec: 4.2 },
  { x: -1.15, z: -2.95, pauseYaw: Math.PI + 0.26, clip: 'teacher_idle', holdSec: 3.8 },
  { x: 0.55, z: -3.65, pauseYaw: 0.0, clip: 'teacher_chalk', holdSec: 3.6 },
];

const FACULTY_TEACHER_WAYPOINTS: ReadonlyArray<{ x: number; z: number; pauseYaw: number; clip: NpcClipKey; holdSec: number }> = [
  { x: 1.55, z: -2.05, pauseYaw: Math.PI - 0.18, clip: 'teacher_idle', holdSec: 4.5 },
  { x: 0.45, z: -2.35, pauseYaw: Math.PI + 0.12, clip: 'teacher_chalk', holdSec: 3.8 },
  { x: 1.55, z: -2.35, pauseYaw: 0.0, clip: 'teacher_idle', holdSec: 3.6 },
];

export class NpcRoomController {
  private readonly loader: AssetLoader;
  private readonly entities = new Map<string, NpcEntity>();
  private readonly gazeStates = new Map<string, boolean>();

  // Mr. Vance live classroom pacing state
  private vanceWaypointIdx = 0;
  private vancePhase: 'hold' | 'walk' = 'hold';
  private vanceTimer = 4.0;

  constructor(loader: AssetLoader) {
    this.loader = loader;
  }

  clear(parentScene: THREE.Scene): void {
    for (const ent of this.entities.values()) {
      parentScene.remove(ent.group);
      ent.dispose();
    }
    this.entities.clear();
    this.gazeStates.clear();
    this.vanceWaypointIdx = 0;
    this.vancePhase = 'hold';
    this.vanceTimer = 4.0;
  }

  async mountRoomNpcs(
    roomRoot: THREE.Group,
    placements: readonly RoomNpcPlacement[],
    inv: InvestigationState,
    interactablesOut: InteractableTarget[],
    lang: Language,
  ): Promise<void> {
    const t = getTranslations(lang).investigation;
    for (const placement of placements) {
      const npcState = inv.npcStates[placement.npcId];
      if (!npcState || npcState.vanished) continue;
      const profile = getCharacterProfile(placement.npcId);
      if (!profile) continue;

      const entity = new NpcEntity(profile);
      await entity.init(this.loader);
      entity.group.position.set(...placement.position);
      entity.setBaseRotY(placement.rotY);
      entity.group.userData.ownedByRoom = true;
      roomRoot.add(entity.group);
      this.entities.set(placement.npcId, entity);

      interactablesOut.push({
        id: `npc_${placement.npcId}`,
        npcId: placement.npcId,
        prompt: t.prompts.questionNpc(profile.name, getLocalizedRoleLabel(profile.role, lang)),
        object: entity.group,
        kind: 'npc',
      });
    }
  }

  hideNpc(npcId: string): void {
    const ent = this.entities.get(npcId);
    if (ent) {
      ent.group.visible = false;
    }
    this.gazeStates.delete(npcId);
  }

  getEntity(npcId: string): NpcEntity | undefined {
    return this.entities.get(npcId);
  }

  /** Compute eye-level over-the-desk camera framing for live 3D visual interrogation. */
  getNpcCameraTarget(npcId: string): { position: THREE.Vector3; lookAt: THREE.Vector3 } | null {
    const ent = this.entities.get(npcId);
    if (!ent || !ent.group.visible) return null;
    const head = ent.getHeadWorldPosition();
    const baseYaw = ent.getBaseRotY();
    // Forward direction in Three.js (-sin(yaw), -cos(yaw))
    const fwdX = -Math.sin(baseYaw);
    const fwdZ = -Math.cos(baseYaw);

    if (ent.profile.role === 'teacher') {
      // Always place close-up camera on the room side of the teacher so we never clip the north wall
      const isFaculty = ent.profile.homeroom === 'Faculty';
      const camX = Math.max(
        isFaculty ? -2.8 : -3.8,
        Math.min(isFaculty ? 2.8 : 3.8, ent.group.position.x + 0.22),
      );
      const camZ = Math.min(isFaculty ? 2.6 : 3.5, ent.group.position.z + 1.15);
      return {
        position: new THREE.Vector3(camX, head.y + 0.02, camZ),
        lookAt: new THREE.Vector3(head.x, head.y - 0.05, head.z),
      };
    }

    // Frame seated student from front-diagonal over the desk so torso/hands/face are clearly framed
    const sideSign = ent.group.position.x < 0 ? 1 : -1;
    const rightX = Math.cos(baseYaw) * sideSign;
    const rightZ = -Math.sin(baseYaw) * sideSign;
    const camPos = new THREE.Vector3(
      ent.group.position.x + fwdX * 0.96 + rightX * 0.24,
      head.y + 0.05,
      ent.group.position.z + fwdZ * 0.96 + rightZ * 0.24,
    );
    return {
      position: camPos,
      lookAt: new THREE.Vector3(head.x, head.y - 0.05, head.z),
    };
  }

  /** Trigger physical posture/gaze reaction when a topic is asked during live interrogation. */
  triggerInterrogationReaction(
    npcId: string,
    topic: InterrogationTopic,
    trust: number,
    isMimic: boolean,
    hasProlongedStareTell = isMimic,
  ): void {
    const ent = this.entities.get(npcId);
    if (!ent) return;
    if ((isMimic || hasProlongedStareTell) && topic !== 'peers') {
      ent.setInterrogationReaction('mimic_stare', 3.4);
    } else if (trust <= 32) {
      ent.setInterrogationReaction('defensive', 3.0);
    } else if (topic === 'personal' || trust < 55) {
      ent.setInterrogationReaction('fidget', 2.8);
    } else {
      ent.setInterrogationReaction('calm', 2.4);
    }
  }

  private updateTeacherPacing(ent: NpcEntity, dt: number, isInterrogating: boolean): NpcClipKey | undefined {
    if (isInterrogating) return undefined;
    const waypoints =
      ent.profile.homeroom === 'Faculty' ? FACULTY_TEACHER_WAYPOINTS : VANCE_WAYPOINTS;
    const curWp = waypoints[this.vanceWaypointIdx % waypoints.length]!;
    if (this.vancePhase === 'hold') {
      ent.faceYawSmooth(curWp.pauseYaw, dt);
      this.vanceTimer -= dt;
      if (this.vanceTimer <= 0) {
        this.vanceWaypointIdx = (this.vanceWaypointIdx + 1) % waypoints.length;
        this.vancePhase = 'walk';
      }
      return curWp.clip;
    }

    const dx = curWp.x - ent.group.position.x;
    const dz = curWp.z - ent.group.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.06) {
      ent.group.position.x = curWp.x;
      ent.group.position.z = curWp.z;
      this.vancePhase = 'hold';
      this.vanceTimer = curWp.holdSec;
      return curWp.clip;
    }

    const step = Math.min(dist, 0.92 * dt);
    ent.group.position.x += (dx / dist) * step;
    ent.group.position.z += (dz / dist) * step;
    const moveYaw = Math.atan2(dx, dz) + Math.PI;
    ent.faceYawSmooth(moveYaw, dt);
    return 'teacher_walk';
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerFwd: THREE.Vector2,
    tension: number,
    activeInterrogationNpcId: string | null,
    extras?: {
      playerSpeed?: number;
      activeImpersonatorNpcId?: string | null;
      anyVanished?: boolean;
    },
  ): void {
    if (this.entities.size === 0) return;

    let teacherPos: THREE.Vector3 | undefined;
    for (const ent of this.entities.values()) {
      if (ent.profile.role === 'teacher' && ent.group.visible) {
        teacherPos = ent.group.position;
        break;
      }
    }

    for (const [id, ent] of this.entities.entries()) {
      if (!ent.group.visible) continue;
      const isInterrogating = id === activeInterrogationNpcId;
      let looking = isInterrogating;
      if (!looking) {
        const dx = ent.group.position.x - playerPos.x;
        const dz = ent.group.position.z - playerPos.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const dot = (playerFwd.x * dx + playerFwd.y * dz) / dist;
        const wasLooking = this.gazeStates.get(id) ?? false;
        looking = wasLooking
          ? dist <= 3.85 && dot >= 0.68
          : dist < 3.3 && dot > 0.80;
      }
      this.gazeStates.set(id, looking);

      const teacherClip =
        ent.profile.role === 'teacher'
          ? this.updateTeacherPacing(ent, dt, isInterrogating)
          : undefined;

      ent.update(dt, {
        beingLookedAt: looking,
        isInterrogating,
        tension,
        playerPos,
        teacherClipOverride: teacherClip,
        ...(extras?.playerSpeed !== undefined ? { playerSpeed: extras.playerSpeed } : {}),
        ...(teacherPos ? { teacherPos } : {}),
        anyClassmateMissing: Boolean(extras?.anyVanished),
        isImpersonated: id === extras?.activeImpersonatorNpcId,
      });
    }
  }
}

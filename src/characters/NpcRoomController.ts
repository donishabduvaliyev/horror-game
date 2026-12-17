/** Manages all live 3D NPCs mounted in the current room, distance/gaze reactions, and clean disposal. */
import * as THREE from 'three';
import type { AssetLoader } from '../core/AssetLoader.ts';
import type { InvestigationState } from '../core/GameState.ts';
import type { InteractableTarget } from '../world/RoomFactory.ts';
import { getCharacterProfile, getLocalizedRoleLabel } from './CharacterDatabase.ts';
import { NpcEntity } from './NpcEntity.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

export interface RoomNpcPlacement {
  readonly npcId: string;
  readonly position: readonly [number, number, number];
  readonly rotY: number;
}

export class NpcRoomController {
  private readonly loader: AssetLoader;
  private readonly entities = new Map<string, NpcEntity>();
  private updateAccum = 0;

  constructor(loader: AssetLoader) {
    this.loader = loader;
  }

  clear(parentScene: THREE.Scene): void {
    for (const ent of this.entities.values()) {
      parentScene.remove(ent.group);
      ent.dispose();
    }
    this.entities.clear();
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
      if (npcState?.vanished) continue;
      const profile = getCharacterProfile(placement.npcId);
      if (!profile) continue;

      const entity = new NpcEntity(profile);
      await entity.init(this.loader);
      entity.group.position.set(...placement.position);
      entity.group.rotation.y = placement.rotY;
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
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerFwd: THREE.Vector2,
    tension: number,
    activeInterrogationNpcId: string | null,
  ): void {
    if (this.entities.size === 0) return;
    // Run full mixer every frame for smoothness, throttle gaze math at ~15Hz
    this.updateAccum += dt;
    const checkGaze = this.updateAccum >= 0.066;
    if (checkGaze) this.updateAccum = 0;

    for (const [id, ent] of this.entities.entries()) {
      if (!ent.group.visible) continue;
      let looking = id === activeInterrogationNpcId;
      if (!looking && checkGaze) {
        const dx = ent.group.position.x - playerPos.x;
        const dz = ent.group.position.z - playerPos.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const dot = (playerFwd.x * dx + playerFwd.y * dz) / dist;
        looking = dist < 3.4 && dot > 0.78;
      }
      ent.update(dt, {
        beingLookedAt: looking,
        isInterrogating: id === activeInterrogationNpcId,
        tension,
      });
    }
  }
}

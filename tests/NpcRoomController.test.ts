import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { NpcRoomController } from '../src/characters/NpcRoomController.ts';
import type { AssetLoader, LoadedModelAsset } from '../src/core/AssetLoader.ts';
import { createInitialGameState } from '../src/core/GameState.ts';

function makeStudentClips(): THREE.AnimationClip[] {
  const mk = (name: string): THREE.AnimationClip =>
    new THREE.AnimationClip(name, 1.6, [
      new THREE.VectorKeyframeTrack('.position', [0, 1.6], [0, 0, 0, 0, 0.1, 0]),
    ]);
  return [
    mk('SeatedWrite'),
    mk('SeatedWriteLeft'),
    mk('SeatedPageTurn'),
    mk('SeatedLookAround'),
    mk('SeatedFidget'),
    mk('SeatedLookAtPlayer'),
    mk('SeatedMimicStare'),
  ];
}

function createFakeAssetLoader(): AssetLoader {
  return {
    async loadModel(): Promise<LoadedModelAsset> {
      return {
        scene: new THREE.Group(),
        animations: makeStudentClips(),
      };
    },
  } as unknown as AssetLoader;
}

describe('NpcRoomController gaze hysteresis (prevents 15 Hz close-up stuttering)', () => {
  it('holds the look clip without strobing across 60 consecutive 60fps frames when near an NPC', async () => {
    const controller = new NpcRoomController(createFakeAssetLoader());
    const roomRoot = new THREE.Group();
    const initial = createInitialGameState();

    await controller.mountRoomNpcs(
      roomRoot,
      [{ npcId: 'stu_204_maya', position: [0.7, 0, -1.13], rotY: 0 }],
      initial.investigation,
      [],
      'en',
    );

    const maya = controller.getEntity('stu_204_maya')!;
    expect(maya).toBeDefined();

    // Player stands 1.8m in front-right of Maya and faces directly toward her
    const playerPos = new THREE.Vector3(0.7, 1.65, 0.67);
    const toMaya = new THREE.Vector2(
      maya.group.position.x - playerPos.x,
      maya.group.position.z - playerPos.z,
    ).normalize();

    const clipHistory: Array<string | null> = [];
    for (let i = 0; i < 60; i++) {
      controller.update(1 / 60, playerPos, toMaya, 10, null);
      clipHistory.push(maya.getActiveClip());
    }

    // Must settle on 'look' immediately and have 0 clip transitions afterward
    expect(clipHistory.every((c) => c === 'look')).toBe(true);

    // Slight camera jitter oscillating between dot=0.84 and dot=0.72 must NOT oscillate clips
    const baseAngle = Math.atan2(toMaya.y, toMaya.x);
    for (let i = 0; i < 30; i++) {
      const jitterOffset = i % 2 === 0 ? 0.56 : 0.75; // cos(0.56)=0.847, cos(0.75)=0.731 (stays >= 0.68)
      const jitterFwd = new THREE.Vector2(
        Math.cos(baseAngle + jitterOffset),
        Math.sin(baseAngle + jitterOffset),
      );
      controller.update(1 / 60, playerPos, jitterFwd, 10, null);
      expect(maya.getActiveClip()).toBe('look');
    }

    // Turning completely away returns cleanly to her classroom writing clip
    const awayFwd = new THREE.Vector2(-toMaya.x, -toMaya.y);
    controller.update(1 / 60, playerPos, awayFwd, 10, null);
    expect(maya.getActiveClip()).not.toBe('look');
  });
});

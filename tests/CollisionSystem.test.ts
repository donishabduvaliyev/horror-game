import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { CollisionSystem } from '../src/world/CollisionSystem.ts';
import { InputController } from '../src/player/InputController.ts';
import { PlayerController } from '../src/player/PlayerController.ts';

describe('CollisionSystem & PlayerController', () => {
  it('slides cleanly along walls without penetrating AABBs or producing NaNs', () => {
    const col = new CollisionSystem();
    col.setColliders([
      { minX: -2, maxX: 2, minZ: -3.2, maxZ: -3.0 }, // north wall at z = -3.0
    ]);

    const start = new THREE.Vector3(0, 1.65, -2.6);
    // Diagonal push into north wall (+X and -Z) should block Z at wall - radius and preserve +X slide
    const next = col.resolveMovement(start, 0.5, -0.8, 0.34);
    expect(next.x).toBeCloseTo(0.5, 4);
    expect(next.z).toBeGreaterThanOrEqual(-2.665);
    expect(Number.isFinite(next.x)).toBe(true);
    expect(Number.isFinite(next.z)).toBe(true);
  });

  it('pushes out safely when spawned overlapping a collider edge', () => {
    const col = new CollisionSystem();
    col.setColliders([{ minX: -1, maxX: 1, minZ: -1, maxZ: 1 }]);
    const resolved = col.resolveMovement(new THREE.Vector3(0, 1.65, 0.9), 0, 0, 0.34);
    expect(resolved.z).toBeGreaterThanOrEqual(1.33);
  });

  it('ignores invisible picked-up interactables during raycast focus checks', () => {
    const canvas = document.createElement('canvas');
    const noop = () => {};
    const input = new InputController(canvas, {
      onInteract: noop,
      onToggleFlashlight: noop,
      onToggleViewfinder: noop,
      onShutter: noop,
      onToggleGallery: noop,
      onTogglePhone: noop,
    });
    const cam = new THREE.PerspectiveCamera(60, 1.6, 0.1, 50);
    const player = new PlayerController(cam, new CollisionSystem(), input);
    player.setSpawn(new THREE.Vector3(0, 1.65, 0), 0);
    cam.updateMatrixWorld(true);

    const pickedKeys = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4));
    pickedKeys.position.set(0, 1.65, -1.5);
    pickedKeys.visible = false;
    pickedKeys.updateMatrixWorld(true);

    const visibleDoor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4));
    visibleDoor.position.set(0, 1.65, -2.0);
    visibleDoor.updateMatrixWorld(true);

    const focused = player.findFocusedInteractable([
      { id: 'apt_keys', prompt: 'Keys', object: pickedKeys, kind: 'keys' },
      { id: 'apt_front_door', prompt: 'Door', object: visibleDoor, kind: 'door', doorId: 'apt_front_door' },
    ]);
    expect(focused?.id).toBe('apt_front_door');
  });
});

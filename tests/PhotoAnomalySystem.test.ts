import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PhotoAnomalySystem } from '../src/camera-tool/PhotoAnomalySystem.ts';

describe('PhotoAnomalySystem', () => {
  it('captures disappearing-chair anomaly on first view and erases it on gallery re-inspection', () => {
    const sys = new PhotoAnomalySystem();
    const chair = new THREE.Object3D();
    chair.visible = false;

    const photo = sys.capturePhoto(
      () => (chair.visible ? 'data:image/jpeg;chair_present' : 'data:image/jpeg;chair_gone'),
      'classroom_204',
      'Classroom 204',
      chair,
      1000,
    );

    // Live chair remains hidden after capture
    expect(chair.visible).toBe(false);
    expect(photo.hasDisappearingAnomaly).toBe(true);
    expect(photo.primaryDataUrl).toBe('data:image/jpeg;chair_present');
    expect(photo.secondaryDataUrl).toBe('data:image/jpeg;chair_gone');

    // First open right after shooting shows the chair
    const firstOpen = sys.markPhotoOpened(photo.id);
    expect(firstOpen?.displayUrl).toBe('data:image/jpeg;chair_present');

    // Re-opening from the Gallery reveals the chair is gone
    const secondOpen = sys.markPhotoOpened(photo.id);
    expect(secondOpen?.displayUrl).toBe('data:image/jpeg;chair_gone');
  });

  it('checks Shot List completion and camera target framing', () => {
    const sys = new PhotoAnomalySystem();
    const list = sys.getShotListStatus(['reception', 'classroom_204']);
    expect(list.find((s) => s.id === 'reception')?.done).toBe(true);
    expect(list.find((s) => s.id === 'main_corridor')?.done).toBe(false);

    const cam = new THREE.PerspectiveCamera(60, 1.6, 0.1, 50);
    cam.position.set(0, 1.65, 4);
    cam.lookAt(0, 1.4, -2);
    expect(sys.isTargetFramed(cam, new THREE.Vector3(0, 1.4, -2))).toBe(true);
    expect(sys.isTargetFramed(cam, new THREE.Vector3(0, 1.4, 20))).toBe(false);
  });

  it('captures permanent DSLR-only hidden clues without erasing them on gallery re-inspection', () => {
    const sys = new PhotoAnomalySystem();
    const hiddenPlane = new THREE.Object3D();
    hiddenPlane.visible = false;

    const photo = sys.capturePhoto(
      () => (hiddenPlane.visible ? 'data:image/jpeg;hidden_clue_visible' : 'data:image/jpeg;blank'),
      null,
      'Hidden Evidence (DSLR Lens)',
      hiddenPlane,
      2000,
      { id: 'clue_205_chalk', caption: 'Switch order 204 -> 205 -> 206' },
    );

    expect(hiddenPlane.visible).toBe(false);
    expect(photo.hasDisappearingAnomaly).toBe(false);
    expect(photo.clueId).toBe('clue_205_chalk');
    expect(photo.clueCaption).toBe('Switch order 204 -> 205 -> 206');

    const first = sys.markPhotoOpened(photo.id);
    const second = sys.markPhotoOpened(photo.id);
    expect(first?.displayUrl).toBe('data:image/jpeg;hidden_clue_visible');
    expect(second?.displayUrl).toBe('data:image/jpeg;hidden_clue_visible');
  });
});

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  CameraFocusController,
  easeOutCubic,
  stepFocusProgress,
} from '../src/player/CameraFocusController.ts';

describe('CameraFocusController', () => {
  it('computes monotonic easeOutCubic and clamps progress cleanly', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
    expect(stepFocusProgress(0, 1, 0.21, 0.42)).toBeCloseTo(0.5, 4);
    expect(stepFocusProgress(0.8, 1, 0.42, 0.42)).toBe(1);
    expect(stepFocusProgress(0.2, 0, 0.42, 0.42)).toBe(0);
  });

  it('captures original pose, lerps cleanly toward target, and restores original pose on release', () => {
    const cam = new THREE.PerspectiveCamera(64, 1.6, 0.1, 60);
    cam.position.set(-2, 1.65, 2);
    cam.rotation.set(0, 0, 0);

    const ctrl = new CameraFocusController();
    expect(ctrl.isEngaged()).toBe(false);

    ctrl.focusOn(
      cam,
      new THREE.Vector3(-3.2, 1.15, -2.0),
      new THREE.Vector3(-3.45, 1.10, -2.95),
      44,
      'crt',
    );
    expect(ctrl.isEngaged()).toBe(true);
    expect(ctrl.getMode()).toBe('crt');

    for (let i = 0; i < 30; i++) {
      ctrl.update(cam, 0.02);
    }
    expect(cam.position.z).toBeCloseTo(-2.0, 2);
    expect(cam.fov).toBeCloseTo(44, 1);

    ctrl.release();
    let owned = true;
    for (let i = 0; i < 40 && owned; i++) {
      owned = ctrl.update(cam, 0.02);
    }
    expect(owned).toBe(false);
    expect(ctrl.isEngaged()).toBe(false);
    expect(ctrl.getMode()).toBe('none');
    expect(cam.position.x).toBeCloseTo(-2, 3);
    expect(cam.position.z).toBeCloseTo(2, 3);
    expect(cam.fov).toBeCloseTo(64, 2);
  });

  it('supports immediate cancel back to saved player pose', () => {
    const cam = new THREE.PerspectiveCamera(64, 1.6, 0.1, 60);
    cam.position.set(1, 1.65, 1);
    const ctrl = new CameraFocusController();
    ctrl.focusOn(cam, new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(0, 1.15, -1), 42, 'interrogation');
    ctrl.update(cam, 0.2);
    ctrl.cancelImmediate(cam);
    expect(ctrl.isEngaged()).toBe(false);
    expect(cam.position.x).toBeCloseTo(1, 3);
    expect(cam.fov).toBeCloseTo(64, 2);
  });
});

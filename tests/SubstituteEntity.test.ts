import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SubstituteEntity } from '../src/world/SubstituteEntity.ts';

function makeTestClips(): THREE.AnimationClip[] {
  const mk = (name: string, duration: number): THREE.AnimationClip =>
    new THREE.AnimationClip(name, duration, [
      new THREE.VectorKeyframeTrack('.position', [0, duration], [0, 0, 0, 0, 0.2, 0]),
    ]);
  return [
    mk('IdleStillness', 3.0),
    mk('HallucinationStare', 2.5),
    mk('DoorwayPeek', 1.8),
    mk('PredatorStalk', 0.8),
    mk('CorridorLunge', 0.6),
    mk('ShoulderGrabReach', 1.0),
    mk('ShoulderGrabScream', 1.2),
  ];
}

describe('SubstituteEntity animation playback', () => {
  it('does not reset LoopOnce or looping clips back to frame 0 when playClip is called every frame', () => {
    const sub = new SubstituteEntity();
    const root = new THREE.Group();
    sub.bindAnimations(root, makeTestClips());

    sub.playClip('peek', 0.1);
    expect(sub.getCurrentClip()).toBe('peek');
    sub.update(0.25);
    const tBefore = sub.getActionTime('peek');
    expect(tBefore).toBeGreaterThan(0.2);

    // Simulate per-frame tick() calling playClip('peek') repeatedly
    sub.playClip('peek', 0.14);
    sub.update(0.25);
    expect(sub.getActionTime('peek')).toBeGreaterThan(tBefore);

    // Same for 'lunge' and 'stalk'
    sub.playClip('stalk', 0.14, 1.12);
    expect(sub.getCurrentClip()).toBe('stalk');
    sub.update(0.3);
    const stalkT = sub.getActionTime('stalk');
    expect(stalkT).toBeGreaterThan(0.25);

    sub.playClip('stalk', 0.14, 1.12);
    sub.update(0.2);
    expect(sub.getActionTime('stalk')).toBeGreaterThan(stalkT);
  });

  it('restarts explicitly only when forceRestart=true on grab reveal', () => {
    const sub = new SubstituteEntity();
    sub.bindAnimations(new THREE.Group(), makeTestClips());
    sub.setSighting(true, [0, 0, 0], 0, 'grab_reach');
    sub.update(0.4);
    expect(sub.getActionTime('grab_reach')).toBeGreaterThan(0.3);

    sub.triggerRevealSnap();
    expect(sub.getCurrentClip()).toBe('grab_scream');
  });

  it('applies aggressive forward lunge pitch and stride heave during chase kinematics and resets cleanly', () => {
    const sub = new SubstituteEntity();
    sub.bindAnimations(new THREE.Group(), makeTestClips());
    sub.setSighting(true, [3.3, 0, -3.1], 0, 'lunge');

    const turnRate = sub.faceTowardSharp(0, 0, 0.016, 16);
    expect(Math.abs(turnRate)).toBeGreaterThan(0);

    sub.setChaseKinematics({
      active: true,
      mode: 'explosive_sprint',
      speed: 3.55,
      turnRate,
      proximity01: 0.75,
    });
    for (let i = 0; i < 10; i++) {
      sub.update(0.016);
    }

    expect(sub.modelPivot.rotation.x).toBeLessThan(-0.15);
    expect(sub.modelPivot.position.y).toBeGreaterThan(0);

    sub.setChaseKinematics(null);
    expect(sub.modelPivot.rotation.x).toBe(0);
    expect(sub.modelPivot.position.y).toBe(0);
  });
});

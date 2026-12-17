import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { EventBus } from '../src/core/EventBus.ts';
import { createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { MemoryDirector } from '../src/directors/MemoryDirector.ts';
import { SpatialDirector } from '../src/directors/SpatialDirector.ts';
import { SubstituteEntity } from '../src/world/SubstituteEntity.ts';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

describe('Three Communicating Directors', () => {
  it('enforces immutable MemoryDirector ledger updates and Ending A/B/C evaluation', () => {
    const initial = createInitialGameState(1000);
    const withKeys = MemoryDirector.recordPickup(initial.ledger, 'keys');
    const withCam = MemoryDirector.recordPickup(withKeys, 'camera');
    expect(initial.ledger.pickedUpKeys).toBe(false);
    expect(withCam.pickedUpKeys).toBe(true);
    expect(withCam.pickedUpCamera).toBe(true);

    expect(MemoryDirector.evaluateEnding(withCam)).toBe('A_DISMISSED');
    expect(MemoryDirector.evaluateEnding({ ...withCam, paResponses: ['answered'] })).toBe('B_PRESENT');
    expect(
      MemoryDirector.evaluateEnding({
        ...withCam,
        alteredMasterRegister: true,
        archivalDecadesRead: [1968, 1979, 1988, 1994],
      }),
    ).toBe('C_NEW_TEACHER');
  });

  it('runs the full deterministic Chapter I beat flow through HorrorDirector', () => {
    const bus = new EventBus();
    const events: string[] = [];
    bus.on('pa:announcement', () => events.push('pa'));
    bus.on('lighting:blackout', () => events.push('blackout'));
    bus.on('chapter:end', () => events.push('end'));

    const hd = new HorrorDirector(bus, createInitialGameState(100));
    expect(hd.canLeaveApartment()).toBe(false);
    hd.onItemPicked('keys');
    hd.onItemPicked('camera');
    expect(hd.canLeaveApartment()).toBe(true);

    hd.onNightDriveStart();
    hd.onEnterRoom('gate_entrance', 'apt_front_door');
    hd.onEnterRoom('reception', 'school_main_doors');
    hd.onEnterRoom('main_corridor', 'to_main_corridor');
    hd.onEnterRoom('classroom_204', 'door_204');

    const shot = hd.onPhotoCaptured('img_1', 'classroom_204');
    expect(shot.triggerChairAnomaly).toBe(true);
    expect(shot.state.beat).toBe('CHAIR_PHOTO_CAPTURED');

    hd.onPhotoInspected('img_1');
    expect(hd.getState().beat).toBe('CHAIR_ANOMALY_NOTICED');

    hd.onCorridorShifted();
    expect(hd.getState().layer).toBe(2);

    // First Register read triggers PA Announcement
    hd.onRegisterInspected(20_000);
    expect(hd.getState().beat).toBe('PA_ANNOUNCEMENT');
    expect(events).toContain('pa');

    // Enforce silence cooldown
    expect(hd.canTriggerMinorEvent(25_000)).toBe(false);
    expect(hd.canTriggerMinorEvent(33_000)).toBe(true);

    hd.onSubstituteSighted(35_000);
    expect(hd.getState().beat).toBe('SUBSTITUTE_SIGHTED');

    hd.triggerBlackoutVanish(38_000);
    expect(hd.getState().beat).toBe('BLACKOUT_VANISH');
    expect(events).toContain('blackout');

    // Re-checking Register reveals Daniel Mercer on Line 21
    const reveal = hd.onRegisterInspected(40_000);
    expect(reveal.beat).toBe('REGISTER_REVEAL');
    const delta = new SpatialDirector().computeActiveDelta('reception', reveal, false);
    expect(delta.line21Text).toBe('21. Mercer, Daniel — Present');

    hd.triggerChapter1End();
    expect(events).toContain('end');
  });

  it('SpatialDirector detects occlusion (>110deg away) before in-room swaps', () => {
    const sd = new SpatialDirector();
    const lookingSouth = new THREE.Vector2(0, 1);
    const northZone = new THREE.Vector2(0, -1);
    const southZone = new THREE.Vector2(0, 1);

    expect(sd.isZoneOccluded(lookingSouth, northZone)).toBe(true);
    expect(sd.isZoneOccluded(lookingSouth, southZone)).toBe(false);
    expect(sd.isZoneOccluded(new THREE.Vector2(0, 0), southZone)).toBe(false);

    const aptState = createInitialGameState(100);
    expect(sd.computeActiveDelta('apartment', aptState).lightingPreset).toBe('warm_apartment');

    const shiftedState = {
      ...aptState,
      beat: 'CORRIDOR_SHIFTED' as const,
      layer: 2 as const,
      ledger: { ...aptState.ledger, photographedTargets: ['classroom_204' as const] },
    };
    const corrDelta = sd.computeActiveDelta('main_corridor', shiftedState, false);
    expect(corrDelta.lightingPreset).toBe('flicker_dim');
    expect(corrDelta.extraLockerBank).toBe(true);
    expect(sd.computeActiveDelta('main_corridor', shiftedState, true).lightingPreset).toBe('blackout');
    expect(sd.shouldShiftCorridor({ ...shiftedState, layer: 1 })).toBe(true);
    expect(sd.resolveDoor('reception', 'to_main_corridor')).toBe('main_corridor');
    expect(sd.resolveDoor('reception', 'reception_exit_door', aptState)).toBe('gate_entrance');
    expect(sd.resolveDoor('reception', 'reception_exit_door', shiftedState)).toBe('main_corridor');
  });

  it('runs deterministic Infinite Wing loop progression, resets on wrong turns, and unlocks Attendance Hall', () => {
    const bus = new EventBus();
    const events: string[] = [];
    bus.on('lighting:blackout', () => events.push('blackout'));

    const hd = new HorrorDirector(bus, createInitialGameState(100));
    hd.onStaffMemoRead(200);
    expect(hd.getState().ledger.staffMemoRead).toBe(true);

    hd.onEnterInfiniteWing(300);
    expect(hd.getState().layer).toBe(3);
    expect(hd.getState().ledger.loopDepth).toBe(1);

    // Depth 1 is clean ('none') -> correct is 'north'
    expect(MemoryDirector.getInfiniteWingSpec(1).isAnomalous).toBe(false);
    const step1 = hd.onInfiniteDoorChoice('north', 400);
    expect(step1.correct).toBe(true);
    expect(step1.state.ledger.loopProgress).toBe(1);

    // Depth 2 is anomalous ('extra_21st_desk') -> wrong 'north' resets progress & triggers blackout
    expect(MemoryDirector.getInfiniteWingSpec(2).anomaly).toBe('extra_21st_desk');
    const wrong = hd.onInfiniteDoorChoice('north', 500);
    expect(wrong.correct).toBe(false);
    expect(wrong.state.ledger.loopProgress).toBe(0);
    expect(events).toContain('blackout');

    // Depth 3 ('backwards_chairs' -> south), Depth 4 (clean -> north), Depth 5 ('red_wash' -> south)
    expect(hd.onInfiniteDoorChoice('south', 600).state.ledger.loopProgress).toBe(1);
    expect(hd.onInfiniteDoorChoice('north', 700).state.ledger.loopProgress).toBe(2);
    const unlock = hd.onInfiniteDoorChoice('south', 800);
    expect(unlock.correct).toBe(true);
    expect(unlock.unlockedAttendanceHall).toBe(true);
    expect(unlock.state.layer).toBe(5);
    expect(new SpatialDirector().resolveDoor('infinite_corridor', 'inf_north_door', unlock.state)).toBe('attendance_hall');
  });

  it('handles occlusion chair swaps, 4 DSLR hidden clues, and Live PA Roll-Call outcomes', () => {
    const bus = new EventBus();
    const events: string[] = [];
    bus.on('clue:discovered', ({ count }) => events.push(`clue:${count}`));
    bus.on('audio:cue', ({ cue }) => events.push(`cue:${cue}`));
    bus.on('rollcall:start', () => events.push('rollcall:start'));
    bus.on('rollcall:resolved', ({ outcome }) => events.push(`rollcall:${outcome}`));

    const hd = new HorrorDirector(bus, createInitialGameState(100));

    // Occlusion swap triggers once per room and respects cooldown
    expect(hd.onOcclusionChairSwap('classroom_204', 1000)).toBe(true);
    expect(hd.onOcclusionChairSwap('classroom_204', 20_000)).toBe(false);
    expect(hd.onOcclusionChairSwap('classroom_205', 2000)).toBe(false);
    expect(hd.onOcclusionChairSwap('classroom_205', 15_000)).toBe(true);
    expect(events).toContain('cue:chair_scrape');

    // 4 hidden clues unlock Ending C path when register altered
    ['clue_204_chair', 'clue_205_chalk', 'clue_206_code', 'clue_faculty_date'].forEach((id) => {
      hd.onHiddenClueDiscovered(id, `Caption ${id}`, 16_000);
    });
    expect(hd.getState().ledger.hiddenCluesFound).toHaveLength(4);
    expect(events).toContain('clue:4');
    expect(
      MemoryDirector.evaluateEnding({ ...hd.getState().ledger, alteredMasterRegister: true }),
    ).toBe('C_NEW_TEACHER');

    // Live Roll-Call freeze/darkness test outcomes
    hd.triggerRollCallTest(20_000, 6500);
    expect(events).toContain('rollcall:start');
    hd.resolveRollCallTest('silent_dark', 26_500);
    expect(hd.getState().ledger.paResponses).toContain('dark');
    expect(events).toContain('rollcall:silent_dark');

    hd.triggerRollCallTest(30_000, 6500);
    hd.resolveRollCallTest('moved_or_lit', 36_500);
    expect(events).toContain('rollcall:moved_or_lit');

    hd.triggerRollCallTest(40_000, 6500);
    hd.resolveRollCallTest('answered', 41_000);
    expect(events).toContain('rollcall:answered');
    expect(MemoryDirector.evaluateEnding(hd.getState().ledger)).toBe('B_PRESENT');
  });

  it('solves the 3-Clock Breaker puzzle and triggers Ending A, B, and C cleanly', () => {
    const bus = new EventBus();
    const endings: Array<{ id: string; badgeLine: string; epilogue: string }> = [];
    let registerWasMaster = false;
    bus.on('register:open', (p) => {
      if (p.isMasterHall) registerWasMaster = true;
    });
    bus.on('ending:triggered', ({ endingId, badgeLine, epilogue }) =>
      endings.push({ id: endingId, badgeLine, epilogue }),
    );

    // Ending A: Breaker solved + Cross Out Line 21
    const hdA = new HorrorDirector(bus, createInitialGameState(100));
    expect(hdA.attemptBreakerSequence(['206', '204', '205'], 200).solved).toBe(false);
    expect(hdA.getState().ledger.breakerSolved).toBe(false);

    expect(hdA.attemptBreakerSequence(['204', '205', '206'], 300).solved).toBe(true);
    expect(hdA.getState().ledger.breakerSolved).toBe(true);
    expect(hdA.getState().layer).toBeGreaterThanOrEqual(2);

    hdA.openMasterRegister(400);
    expect(registerWasMaster).toBe(true);
    // Secret sign_dismissed should be blocked without 4 hidden clues
    hdA.onMasterRegisterAction('sign_dismissed', 500);
    expect(hdA.getState().ledger.alteredMasterRegister).toBe(false);

    expect(hdA.onMasterRegisterAction('cross_out', 600).immediateEnding).toBe(false);
    expect(hdA.getState().ledger.crossedOutName).toBe(true);
    expect(hdA.triggerEnding(700).endingId).toBe('A_DISMISSED');

    // Ending C: 4 hidden clues + Sign "DISMISSED"
    const hdC = new HorrorDirector(bus, createInitialGameState(100));
    ['clue_204_chair', 'clue_205_chalk', 'clue_206_code', 'clue_faculty_date'].forEach((id) => {
      hdC.onHiddenClueDiscovered(id, id, 200);
    });
    expect(hdC.onMasterRegisterAction('sign_dismissed', 300).immediateEnding).toBe(false);
    expect(hdC.getState().ledger.alteredMasterRegister).toBe(true);
    expect(hdC.triggerEnding(400).endingId).toBe('C_NEW_TEACHER');

    // Ending B: Sit in empty seat / mark present triggers immediate ending
    const hdB = new HorrorDirector(bus, createInitialGameState(100));
    expect(hdB.onMasterRegisterAction('mark_present', 500).immediateEnding).toBe(true);

    expect(endings.map((e) => e.id)).toEqual(['A_DISMISSED', 'C_NEW_TEACHER', 'B_PRESENT']);
    expect(endings.every((e) => e.badgeLine.includes('D. MERCER') && e.epilogue.length > 40)).toBe(
      true,
    );
  });

  it('triggers up to 2 Shoulder-Grab jumpscares respecting cooldown and supports force override', () => {
    const bus = new EventBus();
    const fired: string[] = [];
    bus.on('shoulder:grab', () => fired.push('shoulder:grab'));
    bus.on('audio:cue', ({ cue }) => fired.push(`cue:${cue}`));
    bus.on('atmosphere:jolt', () => fired.push('jolt'));

    const hd = new HorrorDirector(bus, createInitialGameState(100));
    expect(hd.triggerShoulderGrabEvent(5000)).toBe(true);
    expect(hd.getState().ledger.shoulderGrabTriggered).toBe(true);
    expect(hd.getState().ledger.shoulderGrabCount).toBe(1);
    expect(hd.getState().tension).toBeGreaterThanOrEqual(90);
    expect(fired).toEqual(['cue:shoulder_grab', 'jolt', 'shoulder:grab']);

    // Blocked during 45s cooldown, allowed once cooldown passes up to max 2
    expect(hd.triggerShoulderGrabEvent(15_000)).toBe(false);
    expect(hd.triggerShoulderGrabEvent(55_000)).toBe(true);
    expect(hd.getState().ledger.shoulderGrabCount).toBe(2);

    // Blocked after 2 natural grabs unless force=true
    expect(hd.triggerShoulderGrabEvent(120_000)).toBe(false);
    expect(hd.triggerShoulderGrabEvent(125_000, true)).toBe(true);
  });

  it('rebinds cloned SkinnedMesh bones, aligns +PI model orientation, disables culling, and supports hallucination opacity fade', async () => {
    const rootBone = new THREE.Bone();
    rootBone.name = 'Root';
    const mesh = new THREE.SkinnedMesh(new THREE.BoxGeometry(0.4, 1.8, 0.2), new THREE.MeshStandardMaterial());
    mesh.add(rootBone);
    mesh.bind(new THREE.Skeleton([rootBone]));

    const template = new THREE.Group();
    template.add(mesh);

    const idleClip = new THREE.AnimationClip('IdleStillness', 1, []);
    const stareClip = new THREE.AnimationClip('HallucinationStare', 1, []);
    const lungeClip = new THREE.AnimationClip('CorridorLunge', 1, []);
    const grabClip = new THREE.AnimationClip('ShoulderGrabReach', 1, []);

    const sub = new SubstituteEntity();
    const cloned = cloneSkeleton(template) as THREE.Group;
    await sub.init({
      loadModel: async () => ({
        scene: cloned,
        animations: [idleClip, stareClip, lungeClip, grabClip],
      }),
    } as never);

    expect(cloned.rotation.y).toBeCloseTo(Math.PI);
    const mountedMesh = cloned.children[0] as THREE.SkinnedMesh;
    expect(mountedMesh.frustumCulled).toBe(false);
    expect(mountedMesh.skeleton.bones[0]).not.toBe(rootBone);
    expect(cloned.getObjectById(mountedMesh.skeleton.bones[0]!.id)).toBe(mountedMesh.skeleton.bones[0]);

    sub.setSighting(true, [0, 0, 12.38], 0);
    sub.faceToward(0, 11.2);
    // Target is in -Z from (0,0,12.38), so local -Z faces -Z at rotation.y ~ PI * 2 (or 0 mod 2PI)
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), sub.group.rotation.y);
    expect(forward.z).toBeLessThan(-0.99);

    sub.setHallucinationOpacity(0.4);
    const mat = mountedMesh.material as THREE.MeshStandardMaterial;
    expect(mat.transparent).toBe(true);
    expect(mat.opacity).toBeCloseTo(0.4);

    sub.playGrabPose(true);
    const rimLight = sub.group.children.find((c): c is THREE.PointLight => c instanceof THREE.PointLight);
    expect(rimLight?.intensity).toBe(2.2);

    sub.playGrabPose(false);
    expect(rimLight?.intensity).toBe(0);
  });

  it('ramps JawOpen & ScreamSplit morph targets, lunges modelPivot forward, & triggers ShoulderGrabScream on reveal scream, resetting cleanly on vanish', async () => {
    const geom = new THREE.BoxGeometry(0.4, 1.8, 0.2);
    const posAttr = geom.attributes.position!;
    geom.morphAttributes.position = [posAttr.clone(), posAttr.clone()];
    const mesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial());
    mesh.morphTargetDictionary = { JawOpen: 0, ScreamSplit: 1 };
    mesh.morphTargetInfluences = [0, 0];

    const rootScene = new THREE.Group();
    rootScene.add(mesh);
    const idleClip = new THREE.AnimationClip('IdleStillness', 1, []);
    const snapClip = new THREE.AnimationClip('ShoulderGrabScream', 1, []);

    const sub = new SubstituteEntity();
    await sub.init({
      loadModel: async () => ({
        scene: rootScene,
        animations: [idleClip, snapClip],
      }),
    } as never);

    sub.setSighting(true, [0, 0, 2], 0);
    sub.playGrabPose(true);
    sub.triggerRevealSnap();
    sub.update(0.16);
    expect(mesh.morphTargetInfluences[0]).toBeGreaterThan(0.7);
    expect(mesh.morphTargetInfluences[1]).toBeGreaterThan(0.7);
    expect(sub.modelPivot.position.z).toBeLessThan(-0.08);

    sub.playGrabPose(false);
    expect(mesh.morphTargetInfluences[0]).toBe(0);
    expect(mesh.morphTargetInfluences[1]).toBe(0);
    expect(sub.modelPivot.position.z).toBe(0);
  });
});

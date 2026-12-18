import { describe, expect, it } from 'vitest';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createDefaultInvestigationState, createInitialGameState } from '../src/core/GameState.ts';
import { HorrorDirector } from '../src/directors/HorrorDirector.ts';
import { StealthSystem } from '../src/survival/StealthSystem.ts';
import { SubstituteAI } from '../src/survival/SubstituteAI.ts';
import type { BoxCollider } from '../src/world/CollisionSystem.ts';

const SIMPLE_ROOM_COLLIDERS: readonly BoxCollider[] = [
  { minX: -4.5, maxX: 4.5, minZ: -4.5, maxZ: -4.3 },
  { minX: -4.5, maxX: 4.5, minZ: 4.3, maxZ: 4.5 },
  { minX: -0.6, maxX: 0.6, minZ: -0.4, maxZ: 0.4 },
];

describe('SubstituteAI & Milestone 4', () => {
  it('transitions patrol -> investigate -> search -> recede cleanly when hidden player makes a noise', () => {
    const ai = new SubstituteAI();
    ai.startHunt(1, SIMPLE_ROOM_COLLIDERS, [{ x: 2.5, z: -2.5 }], 1.0, 19941114);

    const hiddenPlayer = StealthSystem.computeProfile({
      playerX: 0,
      playerZ: 1.0,
      isMoving: false,
      slowWalk: false,
      crouching: true,
      flashlightOn: false,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });

    // 1. Starts patrolling when player is occluded & quiet
    const stepPatrol = ai.updatePredator({
      dt: 0.05,
      nowMs: 1000,
      subX: 0,
      subZ: -3.2,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 1.0,
      stealth: hiddenPlayer,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });
    expect(stepPatrol.predatorSubState).toBe('patrol');

    // 2. Noise from across the desk triggers investigate state toward (0, -0.85)
    ai.reportNoise(0, -0.85, 6.0);
    const stepInvestigate = ai.updatePredator({
      dt: 0.05,
      nowMs: 1050,
      subX: 0,
      subZ: -2.5,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 1.0,
      stealth: hiddenPlayer,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });
    expect(stepInvestigate.predatorSubState).toBe('investigate');

    // 3. Arriving close to lastKnownPos while desk still occludes crouched player enters search
    const stepSearch = ai.updatePredator({
      dt: 0.05,
      nowMs: 1100,
      subX: 0,
      subZ: -0.65,
      subYaw: Math.PI,
      playerX: 0,
      playerZ: 1.0,
      stealth: hiddenPlayer,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });
    expect(stepSearch.predatorSubState).toBe('search');

    // 4. Searching past searchDurationSec without re-sensing transitions to recede (memory expires cleanly)
    let curTime = 8000;
    let lastSub = stepSearch.predatorSubState;
    for (let i = 0; i < 65; i++) {
      curTime += 50;
      lastSub = ai.updatePredator({
        dt: 0.05,
        nowMs: curTime,
        subX: 0,
        subZ: -0.65,
        subYaw: Math.PI,
        playerX: 0,
        playerZ: 1.0,
        stealth: hiddenPlayer,
        colliders: SIMPLE_ROOM_COLLIDERS,
      }).predatorSubState;
      if (lastSub === 'recede') break;
    }
    expect(lastSub).toBe('recede');
  });

  it('triggers pursue state when Substitute has clear line of sight to exposed player', () => {
    const ai = new SubstituteAI();
    ai.startHunt(3, SIMPLE_ROOM_COLLIDERS, [{ x: -2.5, z: -2.5 }], 1.0, 19941114);

    const exposed = StealthSystem.computeProfile({
      playerX: 2.0,
      playerZ: 2.0,
      isMoving: true,
      slowWalk: false,
      crouching: false,
      flashlightOn: true,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });

    const stepPursue = ai.updatePredator({
      dt: 0.05,
      nowMs: 2000,
      subX: 2.0,
      subZ: 0.2,
      subYaw: Math.PI, // looking directly toward +Z where exposed player stands
      playerX: 2.0,
      playerZ: 2.0,
      stealth: exposed,
      colliders: SIMPLE_ROOM_COLLIDERS,
    });
    expect(stepPursue.perception.seesPlayer).toBe(true);
    expect(stepPursue.predatorSubState).toBe('pursue');
  });

  it('targets records matching dominant InvestigationProfiler tool via Manipulator & selects Impersonator deterministically', () => {
    let inv = createDefaultInvestigationState(19941114);
    inv = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 10).state;
    expect(inv.profiler.countermeasure).toBe('tamper_archive');

    const bus = new EventBus();
    const tamperedEvents: GameEventMap['evidence:tampered'][] = [];
    bus.on('evidence:tampered', (e) => tamperedEvents.push(e));

    const hd = new HorrorDirector(bus, { ...createInitialGameState(1000), investigation: inv }, () => 'en');
    const tamperRes = hd.triggerAdaptiveTampering(2000);
    expect(tamperRes.tamperedTargetId).toBe('archive_stu_204_oliver');
    expect(tamperRes.countermeasure).toBe('tamper_archive');
    expect(tamperedEvents).toHaveLength(1);

    const impA = SubstituteAI.selectImpersonation(inv);
    const impB = SubstituteAI.selectImpersonation(inv);
    expect(impA).toEqual(impB);
    expect(impA).not.toBeNull();
    expect(impA!.npcId).not.toBe('stu_204_oliver');
    expect(impA!.tells.length).toBeGreaterThanOrEqual(1);
  });
});

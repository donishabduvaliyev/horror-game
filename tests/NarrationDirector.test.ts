import { describe, expect, it } from 'vitest';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createInitialGameState } from '../src/core/GameState.ts';
import { NARRATION_LINES, NarrationDirector } from '../src/directors/NarrationDirector.ts';

describe('NarrationDirector & Child Echo Gating', () => {
  it('progresses from calm guidance (Stage 1) to gaslighting & dual-voice psychosis (Stage 3-4) without duplicates', () => {
    const bus = new EventBus();
    const played: GameEventMap['narration:play'][] = [];
    bus.on('narration:play', (p) => played.push(p));

    const nd = new NarrationDirector(bus);
    const base = createInitialGameState(1000);

    expect(Object.keys(NARRATION_LINES)).toHaveLength(16);

    // Stage 1 trust-building room sequence spaced beyond 11s cooldown
    expect(nd.onRoomEntered('apartment', null, base, 10_000)).toBe(true);
    expect(nd.onRoomEntered('apartment', null, base, 25_000)).toBe(false); // deduplicated
    expect(nd.onRoomEntered('gate_entrance', 'apt_front_door', base, 25_000)).toBe(true);
    expect(nd.onRoomEntered('reception', 'school_main_doors', base, 40_000)).toBe(true);
    expect(nd.onRoomEntered('main_corridor', 'to_main_corridor', base, 55_000)).toBe(true);

    // Stage 2 anomaly + corridor shift
    expect(nd.onRoomEntered('classroom_204', 'door_204', base, 70_000)).toBe(true);
    expect(nd.onPhotoAnomalyInspected(72_000)).toBe(true); // priority bypasses 11s gap
    expect(nd.onWindowPeekVanished(73_000)).toBe(true);

    const layer2Visited = {
      ...base,
      layer: 2 as const,
      tension: 58,
      ledger: {
        ...base.ledger,
        visitedRooms: ['apartment', 'gate_entrance', 'reception', 'main_corridor', 'classroom_204'] as const,
      },
    };
    expect(nd.onRoomEntered('main_corridor', 'exit_204', layer2Visited, 90_000)).toBe(true); // nar_07
    // Returning to main_corridor at tension >= 52 springs the Stage 3 gaslighting exit lie
    expect(nd.onRoomEntered('main_corridor', 'exit_205', layer2Visited, 105_000)).toBe(true); // nar_10

    // Falling for exit lie -> trapped Reception doors open back into main_corridor -> Stage 3 mock
    expect(nd.onRoomEntered('main_corridor', 'reception_exit_door', layer2Visited, 108_000)).toBe(true); // nar_11

    // Infinite wing & reset & pre-grab & hall reveal
    expect(nd.onRoomEntered('infinite_corridor', 'enter_infinite_wing', layer2Visited, 125_000)).toBe(true);
    expect(nd.onLoopReset(127_000)).toBe(true);
    expect(nd.onShoulderGrab(128_000)).toBe(true);
    expect(nd.onRoomEntered('attendance_hall', 'inf_north_door', layer2Visited, 130_000)).toBe(true);
    expect(nd.onMasterRegisterOpened(132_000)).toBe(true);

    expect(played.map((p) => p.id)).toEqual([
      'nar_01_apartment',
      'nar_02_gate',
      'nar_03_reception',
      'nar_04_corridor_first',
      'nar_05_room204_entry',
      'nar_06_chair_anomaly',
      'nar_09_room205_peek',
      'nar_07_corridor_shifted',
      'nar_10_exit_lie',
      'nar_11_exit_mock',
      'nar_12_infinite_wing',
      'nar_13_loop_reset',
      'nar_14_pre_grab',
      'nar_15_hall_entry',
      'nar_16_register_final',
    ]);

    const grabLine = played.find((p) => p.id === 'nar_14_pre_grab')!;
    expect(grabLine.stage).toBe(4);
    expect(grabLine.dualVoiceEcho).toBe(true);
    expect(grabLine.binauralPan).toBeLessThan(-0.5);
  });

  it('prevents overlapping narrations, queues room-validated lines, discards wrong-room queues, and hydrates saved history', () => {
    const bus = new EventBus();
    const played: GameEventMap['narration:play'][] = [];
    bus.on('narration:play', (p) => played.push(p));

    const nd = new NarrationDirector(bus);
    const base = createInitialGameState(1000);

    // Play apartment narration (durationMs = 7800ms) at t=10_000 -> active until 17_800ms
    expect(nd.onRoomEntered('apartment', null, base, 10_000)).toBe(true);
    expect(played).toHaveLength(1);

    // Entering gate at t=12_000 while apartment clip is still speaking queues nar_02_gate cleanly
    expect(nd.onRoomEntered('gate_entrance', 'apt_front_door', base, 12_000)).toBe(false);
    expect(played).toHaveLength(1);

    // Before activeUntilMs + 600 (18_400ms), tick does not overlap
    expect(nd.tick('gate_entrance', 17_000)).toBe(false);
    expect(played).toHaveLength(1);

    // Once active finishes and player is still in gate_entrance -> fires queued line cleanly
    expect(nd.tick('gate_entrance', 18_500)).toBe(true);
    expect(played.map((p) => p.id)).toEqual(['nar_01_apartment', 'nar_02_gate']);

    // If player leaves room before queued line flushes -> pending is discarded so no wrong-room voice plays
    expect(nd.onRoomEntered('reception', 'school_main_doors', base, 20_000)).toBe(false); // queued for reception
    expect(nd.tick('main_corridor', 30_000)).toBe(false);
    expect(played).toHaveLength(2);

    // Hydration preserves previously heard narrations across Continue without replaying them
    const restored = new NarrationDirector(bus);
    restored.hydratePlayed(nd.getPlayedIds());
    expect(restored.hasPlayed('nar_01_apartment')).toBe(true);
    expect(restored.onRoomEntered('apartment', null, base, 40_000)).toBe(false);
  });

  it('triggers hesitation narration only inside school after 22s+ idle and resets cleanly', () => {
    const bus = new EventBus();
    const ids: string[] = [];
    bus.on('narration:play', ({ id }) => ids.push(id));

    const nd = new NarrationDirector(bus);
    expect(nd.onIdleCheck('apartment', 30_000, 50_000)).toBe(false);
    expect(nd.onIdleCheck('gate_entrance', 30_000, 50_000)).toBe(false);
    expect(nd.onIdleCheck('main_corridor', 18_000, 50_000)).toBe(false);
    expect(nd.onIdleCheck('main_corridor', 22_000, 50_000)).toBe(true);
    expect(ids).toEqual(['nar_08_hesitation']);

    nd.reset();
    expect(nd.hasPlayed('nar_08_hesitation')).toBe(false);
  });

  it('gates distant children laughs & screams behind room location, tension, and silence cooldowns', () => {
    expect(NarrationDirector.shouldTriggerChildEcho('apartment', 80, 3, 60_000, 0, 0.05)).toBeNull();
    expect(NarrationDirector.shouldTriggerChildEcho('gate_entrance', 80, 3, 60_000, 0, 0.05)).toBeNull();
    expect(NarrationDirector.shouldTriggerChildEcho('main_corridor', 12, 1, 60_000, 0, 0.1)).toBeNull();

    // Respects 32s cooldown at Layer 1-2
    expect(NarrationDirector.shouldTriggerChildEcho('main_corridor', 35, 2, 40_000, 15_000, 0.1)).toBeNull();
    expect(NarrationDirector.shouldTriggerChildEcho('main_corridor', 35, 2, 50_000, 15_000, 0.2)).toBe(
      'child_laugh',
    );
    expect(NarrationDirector.shouldTriggerChildEcho('main_corridor', 35, 2, 50_000, 15_000, 0.8)).toBeNull();

    // Unlocks distant scream at high tension / Layer 3+ with shorter 24s gap
    expect(NarrationDirector.shouldTriggerChildEcho('infinite_corridor', 70, 3, 45_000, 20_000, 0.15)).toBe(
      'child_scream',
    );
    expect(NarrationDirector.shouldTriggerChildEcho('infinite_corridor', 70, 3, 45_000, 20_000, 0.5)).toBe(
      'child_laugh',
    );
  });
});

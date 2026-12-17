import { describe, expect, it } from 'vitest';
import { EventBus, type GameEventMap } from '../src/core/EventBus.ts';
import { createInitialGameState } from '../src/core/GameState.ts';
import {
  ApparitionDirector,
  type HallucinationAnchor,
} from '../src/directors/ApparitionDirector.ts';

const SAMPLE_ANCHORS: readonly HallucinationAnchor[] = [
  {
    id: 'corridor_end',
    position: [0, 0, -10.8],
    yaw: Math.PI,
    allowedModes: ['lunge_fakeout'],
  },
  {
    id: 'door_205_peek',
    position: [-1.15, 0, 1.0],
    yaw: -Math.PI / 2,
    allowedModes: ['doorway_peek'],
    recoilOffset: [0, 0, 0.72],
  },
  {
    id: 'corner_204',
    position: [3.35, 0, -3.25],
    yaw: Math.PI - 0.5,
    allowedModes: ['corner_stare'],
  },
];

describe('ApparitionDirector (Unpredictable Hallucinations & Jumpscares)', () => {
  it('excludes Apartment, Gate Entrance, and Attendance Hall', () => {
    const bus = new EventBus();
    const ad = new ApparitionDirector(bus);
    const layer2 = { ...createInitialGameState(1000), layer: 2 as const, tension: 75 };

    for (const roomId of ['apartment', 'gate_entrance', 'attendance_hall'] as const) {
      ad.onRoomEntered(roomId, SAMPLE_ANCHORS, layer2, 10_000, 0.5);
      const out = ad.update({
        nowMs: 30_000,
        state: layer2,
        playerPos: { x: 0, z: 10 },
        playerFwd: { x: 0, z: -1 },
        blocked: false,
        roll: 0.5,
      });
      expect(out.visible).toBe(false);
      expect(out.phase).toBe('hidden');
    }
  });

  it('cycles lunge_fakeout through emerge -> lurk -> lunge react -> vanish -> hidden (never stuck idle)', () => {
    const bus = new EventBus();
    const pulses: GameEventMap['hallucination:pulse'][] = [];
    const cues: string[] = [];
    bus.on('hallucination:pulse', (p) => pulses.push(p));
    bus.on('audio:cue', ({ cue }) => cues.push(cue));

    const ad = new ApparitionDirector(bus);
    const paState = {
      ...createInitialGameState(1000),
      beat: 'PA_ANNOUNCEMENT' as const,
      layer: 2 as const,
      tension: 65,
    };

    ad.onRoomEntered('main_corridor', SAMPLE_ANCHORS, paState, 10_000, 0.5);

    // Before 450ms settle gap -> hidden
    expect(
      ad.update({
        nowMs: 10_200,
        state: paState,
        playerPos: { x: 0, z: 11 },
        playerFwd: { x: 0, z: -1 },
        blocked: false,
        roll: 0.5,
      }).visible,
    ).toBe(false);

    // Emerges once settle passes
    const emerge = ad.update({
      nowMs: 10_500,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(emerge.visible).toBe(true);
    expect(emerge.mode).toBe('lunge_fakeout');
    expect(emerge.phase).toBe('emerging');

    // Moves to lurking
    const lurk = ad.update({
      nowMs: 10_800,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(lurk.phase).toBe('lurking');

    // Looking directly at entity after 550ms triggers CorridorLunge reaction
    const reactStart = ad.update({
      nowMs: 11_400,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(reactStart.phase).toBe('reacting');
    expect(reactStart.clip).toBe('lunge');

    // Halfway through lunge glide -> rootOffset rushes forward (-Z)
    const midLunge = ad.update({
      nowMs: 11_800,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(midLunge.rootOffset[2]).toBeLessThan(-0.8);
    expect(cues).toContain('substitute_rasp');
    expect(cues).toContain('heartbeat');

    // Past reactingMs -> vanishing -> hidden cleanly
    const vanishing = ad.update({
      nowMs: 12_250,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(vanishing.phase).toBe('vanishing');

    const hidden = ad.update({
      nowMs: 12_550,
      state: paState,
      playerPos: { x: 0, z: 11 },
      playerFwd: { x: 0, z: -1 },
      blocked: false,
      roll: 0.5,
    });
    expect(hidden.visible).toBe(false);
    expect(hidden.phase).toBe('hidden');
    expect(pulses.length).toBeGreaterThanOrEqual(2);
  });

  it('produces silent hallucinations (~40%) with zero audio cues', () => {
    const bus = new EventBus();
    const cues: string[] = [];
    const pulses: GameEventMap['hallucination:pulse'][] = [];
    bus.on('audio:cue', ({ cue }) => cues.push(cue));
    bus.on('hallucination:pulse', (p) => pulses.push(p));

    const ad = new ApparitionDirector(bus);
    const layer2 = { ...createInitialGameState(1000), layer: 2 as const, tension: 60 };
    ad.onRoomEntered('classroom_204', [SAMPLE_ANCHORS[2]!], layer2, 10_000, 0.0);

    // Choose roll such that ((roll * 13.37) % 1) < 0.4 -> silent = true (e.g. roll = 0.01 -> 0.1337)
    const out = ad.update({
      nowMs: 13_000,
      state: layer2,
      playerPos: { x: -3.0, z: 2.5 },
      playerFwd: { x: 0.6, z: -0.8 },
      blocked: false,
      roll: 0.01,
    });
    expect(out.visible).toBe(true);
    expect(out.mode).toBe('corner_stare');
    expect(cues).toHaveLength(0);
    expect(pulses[0]?.silent).toBe(true);
  });
});

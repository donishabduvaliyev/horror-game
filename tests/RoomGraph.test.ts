import { describe, expect, it } from 'vitest';
import { RoomGraph } from '../src/directors/RoomGraph.ts';

describe('RoomGraph', () => {
  it('resolves default Chapter I doors and verifies all critical school rooms are reachable', () => {
    const graph = new RoomGraph();
    expect(graph.resolveExit('apartment', 'apt_front_door')).toBe('gate_entrance');
    expect(graph.resolveExit('main_corridor', 'door_204')).toBe('classroom_204');
    expect(graph.resolveExit('main_corridor', 'nonexistent')).toBeNull();
    expect(graph.areCriticalRoomsReachable('reception')).toBe(true);
  });

  it('supports immutable door redirects without mutating the original graph', () => {
    const base = new RoomGraph();
    const shifted = base.withRedirect('archive_door', 'back_from_archive', 'reception');
    expect(base.resolveExit('archive_door', 'back_from_archive')).toBe('main_corridor');
    expect(shifted.resolveExit('archive_door', 'back_from_archive')).toBe('reception');
    expect(shifted.areCriticalRoomsReachable('reception')).toBe(true);
  });

  it('connects rooms 205, 206, faculty office, infinite wing, and attendance hall', () => {
    const graph = new RoomGraph();
    expect(graph.resolveExit('main_corridor', 'door_205')).toBe('classroom_205');
    expect(graph.resolveExit('main_corridor', 'door_206')).toBe('classroom_206');
    expect(graph.resolveExit('main_corridor', 'door_faculty')).toBe('faculty_office');
    expect(graph.resolveExit('archive_door', 'enter_infinite_wing')).toBe('infinite_corridor');
    expect(graph.resolveExit('infinite_corridor', 'inf_side_classroom')).toBe('infinite_classroom');
    expect(graph.resolveExit('infinite_corridor', 'inf_escape_hall')).toBe('attendance_hall');
  });
});

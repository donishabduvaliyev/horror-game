/** Logical room topology decoupled from Three.js world coordinates so spatial shifts never soft-lock progression. */
import type { RoomId } from '../core/GameState.ts';

export interface DoorConnection {
  readonly doorId: string;
  readonly label: string;
  readonly targetRoom: RoomId;
  readonly lockedByDefault?: boolean;
}

export interface RoomNode {
  readonly id: RoomId;
  readonly title: string;
  readonly criticalPath: boolean;
  readonly exits: readonly DoorConnection[];
}

const CHAPTER_1_NODES: Record<RoomId, RoomNode> = {
  apartment: {
    id: 'apartment',
    title: "Daniel's Apartment",
    criticalPath: true,
    exits: [
      { doorId: 'apt_front_door', label: 'Leave for Alderbrook No. 14', targetRoom: 'gate_entrance' },
    ],
  },
  gate_entrance: {
    id: 'gate_entrance',
    title: 'Alderbrook No. 14 — Courtyard Gate',
    criticalPath: true,
    exits: [
      { doorId: 'school_main_doors', label: 'Unlock School Entrance', targetRoom: 'reception' },
    ],
  },
  reception: {
    id: 'reception',
    title: 'Reception Hall',
    criticalPath: true,
    exits: [
      { doorId: 'to_main_corridor', label: 'Main Corridor', targetRoom: 'main_corridor' },
      { doorId: 'reception_exit_door', label: 'Front Exit Doors', targetRoom: 'gate_entrance' },
    ],
  },
  main_corridor: {
    id: 'main_corridor',
    title: 'Main Corridor',
    criticalPath: true,
    exits: [
      { doorId: 'back_to_reception', label: 'Reception Hall', targetRoom: 'reception' },
      { doorId: 'door_204', label: 'Classroom 204', targetRoom: 'classroom_204' },
      { doorId: 'door_205', label: 'Classroom 205', targetRoom: 'classroom_205' },
      { doorId: 'door_206', label: 'Classroom 206', targetRoom: 'classroom_206' },
      { doorId: 'door_faculty', label: 'Faculty Office', targetRoom: 'faculty_office' },
      { doorId: 'stair_archive_door', label: '2nd-Floor Archive Stairwell', targetRoom: 'archive_door' },
    ],
  },
  classroom_204: {
    id: 'classroom_204',
    title: 'Classroom 204',
    criticalPath: true,
    exits: [
      { doorId: 'exit_204', label: 'Main Corridor', targetRoom: 'main_corridor' },
    ],
  },
  classroom_205: {
    id: 'classroom_205',
    title: 'Classroom 205 (Observation)',
    criticalPath: true,
    exits: [
      { doorId: 'exit_205', label: 'Main Corridor', targetRoom: 'main_corridor' },
    ],
  },
  classroom_206: {
    id: 'classroom_206',
    title: 'Classroom 206 (Exam Room)',
    criticalPath: true,
    exits: [
      { doorId: 'exit_206', label: 'Main Corridor', targetRoom: 'main_corridor' },
    ],
  },
  faculty_office: {
    id: 'faculty_office',
    title: 'Faculty Office & PA Control',
    criticalPath: true,
    exits: [
      { doorId: 'exit_faculty', label: 'Main Corridor', targetRoom: 'main_corridor' },
    ],
  },
  archive_door: {
    id: 'archive_door',
    title: 'Archive Stairwell Landing',
    criticalPath: true,
    exits: [
      { doorId: 'back_from_archive', label: 'Main Corridor', targetRoom: 'main_corridor' },
      { doorId: 'enter_infinite_wing', label: 'North Wing Corridor', targetRoom: 'infinite_corridor' },
    ],
  },
  infinite_corridor: {
    id: 'infinite_corridor',
    title: 'North Wing (Unmapped)',
    criticalPath: false,
    exits: [
      { doorId: 'inf_north_door', label: 'Proceed North', targetRoom: 'infinite_corridor' },
      { doorId: 'inf_south_door', label: 'Turn Back South', targetRoom: 'infinite_corridor' },
      { doorId: 'inf_side_classroom', label: 'Inspect Side Classroom', targetRoom: 'infinite_classroom' },
      { doorId: 'inf_escape_hall', label: 'Attendance Hall', targetRoom: 'attendance_hall' },
      { doorId: 'inf_return_archive', label: 'Archive Landing', targetRoom: 'archive_door' },
    ],
  },
  infinite_classroom: {
    id: 'infinite_classroom',
    title: 'Unnumbered Homeroom',
    criticalPath: false,
    exits: [
      { doorId: 'inf_exit_classroom', label: 'North Wing Corridor', targetRoom: 'infinite_corridor' },
    ],
  },
  attendance_hall: {
    id: 'attendance_hall',
    title: 'The Attendance Hall',
    criticalPath: false,
    exits: [
      { doorId: 'hall_exit_door', label: 'Courtyard Exit', targetRoom: 'gate_entrance' },
      { doorId: 'hall_back_corridor', label: 'North Wing', targetRoom: 'infinite_corridor' },
    ],
  },
  night_shift_hub: {
    id: 'night_shift_hub',
    title: 'Reception — Night Shift',
    criticalPath: false,
    exits: [],
  },
};

export class RoomGraph {
  private readonly nodes: Record<RoomId, RoomNode>;
  private readonly redirects: Readonly<Record<string, RoomId>>;

  constructor(redirects: Record<string, RoomId> = {}) {
    this.nodes = CHAPTER_1_NODES;
    this.redirects = { ...redirects };
  }

  getNode(roomId: RoomId): RoomNode {
    return this.nodes[roomId];
  }

  resolveExit(roomId: RoomId, doorId: string): RoomId | null {
    const key = `${roomId}:${doorId}`;
    if (this.redirects[key]) return this.redirects[key];
    const exit = this.nodes[roomId].exits.find((e) => e.doorId === doorId);
    return exit ? exit.targetRoom : null;
  }

  withRedirect(fromRoom: RoomId, doorId: string, toRoom: RoomId): RoomGraph {
    return new RoomGraph({
      ...this.redirects,
      [`${fromRoom}:${doorId}`]: toRoom,
    });
  }

  /** Verify all critical school rooms remain reachable from reception via BFS (no soft-locks). */
  areCriticalRoomsReachable(start: RoomId = 'reception'): boolean {
    const required: RoomId[] = [
      'reception',
      'main_corridor',
      'classroom_204',
      'classroom_205',
      'classroom_206',
      'faculty_office',
      'archive_door',
    ];
    const visited = new Set<RoomId>([start]);
    const queue: RoomId[] = [start];

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const exit of this.nodes[current].exits) {
        const next = this.resolveExit(current, exit.doorId);
        if (next && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    return required.every((id) => visited.has(id));
  }
}

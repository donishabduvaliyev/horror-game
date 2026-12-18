/** Pure spatial & chase helpers for Classroom 204 / 205 / Faculty Office Escape Hunts. */

const CLASSROOM_204_HUNT_CORNERS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [3.3, 0, -3.1],
  [3.3, 0, 2.9],
];

const FACULTY_OFFICE_HUNT_CORNERS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [-2.3, 0, -2.3],
  [2.3, 0, -2.3],
];

const INFINITE_CLASSROOM_HUNT_CORNERS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [2.75, 0, -3.35],
  [2.75, 0, 3.65],
];

const ATTENDANCE_HALL_HUNT_CORNERS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [-5.6, 0, -5.8],
  [5.6, 0, 7.2],
];

/** Pick the far-side corner farthest from the player's XZ position, scoped to the current room. */
export function pickFarthestHuntCorner(
  playerX: number,
  playerZ: number,
  roomId?: string,
): [number, number, number] {
  const [cornerA, cornerB] =
    roomId === 'faculty_office'
      ? FACULTY_OFFICE_HUNT_CORNERS
      : roomId === 'infinite_classroom'
        ? INFINITE_CLASSROOM_HUNT_CORNERS
        : roomId === 'attendance_hall'
          ? ATTENDANCE_HALL_HUNT_CORNERS
          : CLASSROOM_204_HUNT_CORNERS;
  const distASq = (playerX - cornerA[0]) ** 2 + (playerZ - cornerA[2]) ** 2;
  const distBSq = (playerX - cornerB[0]) ** 2 + (playerZ - cornerB[2]) ** 2;
  return distASq >= distBSq
    ? [cornerA[0], cornerA[1], cornerA[2]]
    : [cornerB[0], cornerB[1], cornerB[2]];
}

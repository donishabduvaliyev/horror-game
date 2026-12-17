/** Pure spatial & chase helpers for Period 1 Classroom 204 Escape Hunt. */

const CLASSROOM_204_HUNT_CORNERS: readonly [
  readonly [number, number, number],
  readonly [number, number, number],
] = [
  [3.3, 0, -3.1],
  [3.3, 0, 2.9],
];

/** Pick the far-side Classroom 204 corner farthest from the player's XZ position. */
export function pickFarthestHuntCorner(
  playerX: number,
  playerZ: number,
): [number, number, number] {
  const [northRight, southRight] = CLASSROOM_204_HUNT_CORNERS;
  const distNorthSq =
    (playerX - northRight[0]) ** 2 + (playerZ - northRight[2]) ** 2;
  const distSouthSq =
    (playerX - southRight[0]) ** 2 + (playerZ - southRight[2]) ** 2;
  return distNorthSq >= distSouthSq
    ? [northRight[0], northRight[1], northRight[2]]
    : [southRight[0], southRight[1], southRight[2]];
}

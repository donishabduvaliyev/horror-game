/** Immutable game state & Chapter I progression beats. */

export type EndingId = 'A_DISMISSED' | 'B_PRESENT' | 'C_NEW_TEACHER';

export type RoomId =
  | 'apartment'
  | 'gate_entrance'
  | 'reception'
  | 'main_corridor'
  | 'classroom_204'
  | 'classroom_205'
  | 'classroom_206'
  | 'faculty_office'
  | 'archive_door'
  | 'infinite_corridor'
  | 'infinite_classroom'
  | 'attendance_hall';

export type Chapter1Beat =
  | 'APARTMENT_INTRO'
  | 'NIGHT_DRIVE'
  | 'SCHOOL_GATE'
  | 'RECEPTION_ENTERED'
  | 'CORRIDOR_FIRST_PASS'
  | 'ROOM_204_ENTERED'
  | 'CHAIR_PHOTO_CAPTURED'
  | 'CHAIR_ANOMALY_NOTICED'
  | 'CORRIDOR_SHIFTED'
  | 'REGISTER_READ_FIRST'
  | 'PA_ANNOUNCEMENT'
  | 'SUBSTITUTE_SIGHTED'
  | 'BLACKOUT_VANISH'
  | 'REGISTER_REVEAL'
  | 'CHAPTER_1_END';

export type ShotTargetId = 'reception' | 'main_corridor' | 'classroom_204' | 'archive_door';

export interface PlayerActionLedger {
  readonly pickedUpKeys: boolean;
  readonly pickedUpCamera: boolean;
  readonly photographedTargets: readonly ShotTargetId[];
  readonly inspectedPhotoIds: readonly string[];
  readonly visitedRooms: readonly RoomId[];
  readonly corridorPasses: number;
  readonly registerReadCount: number;
  readonly substituteSightings: number;
  readonly paResponses: readonly ('silent' | 'dark' | 'answered')[];
  readonly movedObjects: readonly string[];
  readonly alteredMasterRegister: boolean;
  readonly archivalDecadesRead: readonly number[];
  readonly loopDepth: number;
  readonly loopProgress: number;
  readonly staffMemoRead: boolean;
  readonly hiddenCluesFound: readonly string[];
  readonly occlusionSwapsTriggered: readonly RoomId[];
  readonly breakerSolved: boolean;
  readonly crossedOutName: boolean;
  readonly shoulderGrabTriggered: boolean;
  readonly shoulderGrabCount: number;
  readonly playedNarrationIds: readonly string[];
}

export interface GameStateSnapshot {
  readonly beat: Chapter1Beat;
  readonly currentRoom: RoomId;
  readonly layer: 1 | 2 | 3 | 4 | 5;
  readonly tension: number; // 0..100
  readonly lastHorrorEventAtMs: number;
  readonly ledger: PlayerActionLedger;
  readonly updatedAt: number;
}

export const INITIAL_SHOT_LIST: readonly { id: ShotTargetId; label: string }[] = [
  { id: 'reception', label: 'Reception Hall' },
  { id: 'main_corridor', label: 'Main Corridor' },
  { id: 'classroom_204', label: 'Classroom 204' },
  { id: 'archive_door', label: '2nd-Floor Archive Door' },
];

export function createInitialGameState(now = Date.now()): GameStateSnapshot {
  return {
    beat: 'APARTMENT_INTRO',
    currentRoom: 'apartment',
    layer: 1,
    tension: 0,
    lastHorrorEventAtMs: 0,
    ledger: {
      pickedUpKeys: false,
      pickedUpCamera: false,
      photographedTargets: [],
      inspectedPhotoIds: [],
      visitedRooms: ['apartment'],
      corridorPasses: 0,
      registerReadCount: 0,
      substituteSightings: 0,
      paResponses: [],
      movedObjects: [],
      alteredMasterRegister: false,
      archivalDecadesRead: [],
      loopDepth: 0,
      loopProgress: 0,
      staffMemoRead: false,
      hiddenCluesFound: [],
      occlusionSwapsTriggered: [],
      breakerSolved: false,
      crossedOutName: false,
      shoulderGrabTriggered: false,
      shoulderGrabCount: 0,
      playedNarrationIds: [],
    },
    updatedAt: now,
  };
}

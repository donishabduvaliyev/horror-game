/** Immutable game state, Chapter I progression beats, & Period Investigation snapshot. */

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

export type EvidenceClassification = 'verified' | 'disputed' | 'unverified';
export type EvidenceCategory = 'archive' | 'notebook' | 'interrogation' | 'dslr';
export type InterrogationTopic = 'personal' | 'lesson' | 'peers';
export type SuspectMark = 'trusted' | 'suspicious' | 'quarantine';
export type PeriodPhase = 'investigate' | 'quarantine_resolved' | 'escape_hunt' | 'escaped';
export type QuarantineOutcome = 'correct_mimic' | 'wrong_innocent';

export interface EvidenceRecord {
  readonly id: string;
  readonly sourceId: string;
  readonly subjectId: string;
  readonly category: EvidenceCategory;
  readonly classification: EvidenceClassification;
  readonly title: string;
  readonly detail: string;
  readonly discoveredAt: number;
  readonly relatedEvidenceIds: readonly string[];
  readonly photoDataUrl?: string;
}

export interface NpcRuntimeState {
  readonly id: string;
  readonly questionsAsked: number;
  readonly askedTopics: readonly InterrogationTopic[];
  readonly trust: number; // 0..100
  readonly suspicion: number; // 0..100 (player/social perception, NOT objective truth)
  readonly quarantined: boolean;
  readonly vanished: boolean;
  readonly dialogueLog: readonly {
    readonly topic: InterrogationTopic;
    readonly question: string;
    readonly reply: string;
  }[];
}

export interface InvestigationState {
  readonly schemaVersion: 2;
  readonly period: number;
  readonly periodPhase: PeriodPhase;
  readonly seed: number;
  readonly evidence: readonly EvidenceRecord[];
  readonly archiveQueriedIds: readonly string[];
  readonly inspectedNotebookIds: readonly string[];
  readonly npcStates: Readonly<Record<string, NpcRuntimeState>>;
  readonly suspectMarks: Readonly<Record<string, SuspectMark>>;
  readonly quarantinedNpcId: string | null;
  readonly quarantineOutcome: QuarantineOutcome | null;
  readonly dominantToolCounts: Readonly<Record<EvidenceCategory, number>>;
  readonly escapeCaughtCount: number;
}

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
  readonly investigation: InvestigationState;
  readonly updatedAt: number;
}

export const INITIAL_SHOT_LIST: readonly { id: ShotTargetId; label: string }[] = [
  { id: 'reception', label: 'Reception Hall' },
  { id: 'main_corridor', label: 'Main Corridor' },
  { id: 'classroom_204', label: 'Classroom 204' },
  { id: 'archive_door', label: '2nd-Floor Archive Door' },
];

export function createDefaultInvestigationState(seed = 19941114): InvestigationState {
  const mkNpc = (id: string, trust: number, suspicion = 10): NpcRuntimeState => ({
    id,
    questionsAsked: 0,
    askedTopics: [],
    trust,
    suspicion,
    quarantined: false,
    vanished: false,
    dialogueLog: [],
  });

  return {
    schemaVersion: 2,
    period: 1,
    periodPhase: 'investigate',
    seed,
    evidence: [],
    archiveQueriedIds: [],
    inspectedNotebookIds: [],
    npcStates: {
      stu_204_oliver: mkNpc('stu_204_oliver', 60, 15),
      stu_204_maya: mkNpc('stu_204_maya', 72, 10),
      stu_204_thomas: mkNpc('stu_204_thomas', 65, 18),
      stu_204_evelyn: mkNpc('stu_204_evelyn', 75, 10),
      stu_204_caleb: mkNpc('stu_204_caleb', 46, 28),
      stu_204_hannah: mkNpc('stu_204_hannah', 68, 12),
      tch_204_vance: mkNpc('tch_204_vance', 70, 8),
    },
    suspectMarks: {},
    quarantinedNpcId: null,
    quarantineOutcome: null,
    dominantToolCounts: {
      archive: 0,
      notebook: 0,
      interrogation: 0,
      dslr: 0,
    },
    escapeCaughtCount: 0,
  };
}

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
    investigation: createDefaultInvestigationState(19941114),
    updatedAt: now,
  };
}

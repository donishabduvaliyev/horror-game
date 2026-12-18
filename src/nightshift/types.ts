/** Canonical TypeScript contracts for THE LAST ATTENDANCE — Night-Shift Reception mode. */
import type * as THREE from 'three';

export type ShiftPhase =
  | 'menu'
  | 'briefing'
  | 'chores_idle'
  | 'visitor_approach'
  | 'desk_check'
  | 'verdict_resolve'
  | 'lockdown_prep'
  | 'lockdown_hunt'
  | 'caught_jumpscare'
  | 'shift_scare_finale'
  | 'shift_complete'
  | 'night5_choice'
  | 'ending_epilogue'
  | 'game_over';

export type VisitorCategory = 'eccentric_human' | 'doppelganger' | 'anomaly' | 'recurring';
export type VisitorGroundTruth = 'human' | 'harmless_anomaly' | 'mimic' | 'climax';
export type AnomalyLevel = 1 | 2 | 3;

export type ReflectionAnomalyKind =
  | 'none'
  | 'lagged_head'
  | 'staring_while_away'
  | 'extra_figure'
  | 'booth_intruder';

export type DslrAnomalyKind =
  | 'none'
  | 'twisted_expression'
  | 'eye_glow'
  | 'substitute_behind_you'
  | 'inverted_booth_daniel';

export type VerdictAction = 'approve' | 'quarantine' | 'flare' | 'ignore';
export type MemoryDecision = 'approved' | 'quarantined' | 'flared' | 'ignored';
export type ChoreId =
  | 'breaker'
  | 'rattling_door'
  | 'handprints'
  | 'phone'
  | 'disconnected_handset';

export type EndingChoiceId = 'BURN_REGISTER' | 'STAMP_ABSENT' | 'SIGN_SEAT_21';

export type VisitorPosePreset =
  | 'standard_stand'
  | 'nervous_fidget'
  | 'bicycle_boy_s1'
  | 'bicycle_boy_s2'
  | 'bicycle_boy_s3'
  | 'bicycle_boy_s4'
  | 'bicycle_boy_foot'
  | 'ceiling_walker'
  | 'perfect_visitor'
  | 'janitor_mop'
  | 'wrong_way_crawl'
  | 'inflatable_man'
  | 'diving_helmet'
  | 'daniel_mirror';

export type VisitorPropPreset =
  | 'none'
  | 'tiny_red_bike'
  | 'navy_scarf_folder'
  | 'mop_and_bucket'
  | 'puffed_winter_coat'
  | 'brass_diving_helmet'
  | 'polaroid_1994_daniel'
  | 'halcyon_badge_21';

export type LightingMood =
  | 'normal_lamp_on'
  | 'normal_lamp_off'
  | 'breaker_out'
  | 'corridor_switch_off'
  | 'lockdown_prep_red'
  | 'lockdown_hunt'
  | 'flare_flash'
  | 'jumpscare_rim';

export type NightShiftAudioCue =
  | 'flare_draw'
  | 'flare_fire'
  | 'flare_empty'
  | 'shutter_slam'
  | 'shutter_open'
  | 'plank_pickup'
  | 'plank_nail'
  | 'plank_bang'
  | 'plank_break'
  | 'snare_place'
  | 'snare_snap'
  | 'phone_ring'
  | 'phone_pickup'
  | 'bell_ding'
  | 'locker_enter'
  | 'locker_exit'
  | 'locker_rip'
  | 'lockdown_alarm'
  | 'glass_knock'
  | 'glass_slam'
  | 'glass_wipe'
  | 'breaker_trip'
  | 'breaker_restore'
  | 'lamp_click'
  | 'dslr_snap'
  | 'shift_bell'
  | 'stamp_approve'
  | 'crt_toggle'
  | 'crt_glitch'
  | 'jumpscare_hit'
  | 'footstep_ceiling';

export type Level1AnomalyId =
  | 'deceased_status'
  | 'missing_barcode'
  | 'duplicate_id'
  | 'swapped_photo'
  | 'nonexistent_room';

export type Level2AnomalyId =
  | 'delayed_reaction'
  | 'verbatim_repeat'
  | 'memory_mismatch'
  | 'unnatural_posture';

export type Level3AnomalyId =
  | 'dslr_expression'
  | 'dslr_eye_glow'
  | 'reflection_lag'
  | 'reflection_stare'
  | 'reflection_extra'
  | 'photo_from_1994'
  | 'inverted_booth';

export type AnomalyId = Level1AnomalyId | Level2AnomalyId | Level3AnomalyId;

export type HarmlessQuirkId =
  | 'nervous_fidget'
  | 'forgotten_item'
  | 'absurd_attire'
  | 'physical_anomaly_benign'
  | 'late_exhaustion'
  | 'old_family_story';

export interface NightConfig {
  readonly night: number;
  readonly seed: number;
  readonly mode: 'story' | 'endless';
  readonly visitorCount: number;
  readonly mimicCount: number;
  readonly flareAmmo: number;
  readonly prepDurationSec: number;
  readonly huntDurationSec: number;
  readonly impatienceSec: number;
  readonly substituteSpeed: number;
  readonly enabledAnomalies: readonly AnomalyId[];
  readonly enabledChores: readonly ChoreId[];
}

export interface VisitorQuestionSpec {
  readonly id: 'q1' | 'q2' | 'q3';
  readonly delayed?: boolean;
}

export interface VisitorVisualSpec {
  readonly modelId: 'npc_student' | 'npc_student_female' | 'npc_teacher';
  readonly faceTextureKey: string;
  readonly blazerColor: number;
  readonly hairColor: number;
  readonly skinColor: number;
  readonly trousersColor: number;
  readonly heightScale: number;
  readonly posePreset: VisitorPosePreset;
  readonly propPreset: VisitorPropPreset;
}

export interface VisitorIdCardSpec {
  readonly name: string;
  readonly code: string;
  readonly roomAge: string;
  readonly issued: string;
  readonly hasBarcode: boolean;
  readonly photoKey: string;
}

export interface VisitorCrtSpec {
  readonly nameId: string;
  readonly status: string;
  readonly ageRoom: string;
  readonly note: string;
  readonly statusDanger?: boolean;
}

export interface VisitorDossier {
  readonly id: string;
  readonly categories: readonly VisitorCategory[];
  readonly groundTruth: VisitorGroundTruth;
  readonly visual: VisitorVisualSpec;
  readonly idCard: VisitorIdCardSpec;
  readonly crtRecord: VisitorCrtSpec;
  readonly anomalies: readonly AnomalyId[];
  readonly harmlessQuirks: readonly HarmlessQuirkId[];
  readonly reflectionAnomaly: ReflectionAnomalyKind;
  readonly dslrAnomaly: DslrAnomalyKind;
  readonly questions: readonly [VisitorQuestionSpec, VisitorQuestionSpec, VisitorQuestionSpec];
  readonly isRecurring: boolean;
  readonly i18nKey: string;
  readonly approachSpeed: number;
  readonly circleOnApproach?: boolean;
  readonly hasBell?: boolean;
  readonly recordCasualtyOnQuarantine?: boolean;
  readonly recordCasualtyOnFlare?: boolean;
  readonly greetingOverrideKey?: string;
}

export interface RecurringVisitorMemory {
  readonly visitorId: string;
  readonly appearances: number;
  readonly previousDecisions: readonly MemoryDecision[];
  readonly remembersDaniel: boolean;
  readonly dialogueFlags: readonly string[];
  readonly visualEvolutionStage: number;
  readonly relationship: 'friendly' | 'neutral' | 'hostile' | 'unknown';
}

export interface NightShiftSave {
  readonly schemaVersion: 1;
  readonly highestUnlockedNight: number;
  readonly storyCompleted: boolean;
  readonly endlessUnlocked: boolean;
  readonly endlessBestNight: number;
  readonly totalRuns: number;
  readonly recurringMemory: Readonly<Record<string, RecurringVisitorMemory>>;
  readonly casualtyIds: readonly string[];
  readonly missedMimicCount: number;
  readonly continuityCluesFound: readonly string[];
  readonly micThreshold: number;
}

export interface NightShiftSnapshot {
  readonly phase: ShiftPhase;
  readonly mode: 'story' | 'endless';
  readonly night: number;
  readonly visitorIndex: number;
  readonly visitorTotal: number;
  readonly clockLabel: string;
  readonly flareAmmo: number;
  readonly flareDrawn: boolean;
  readonly crateHasCartridge: boolean;
  readonly planksCarried: number;
  readonly planksInStack: number;
  readonly snaresCarried: number;
  readonly snareArmed: boolean;
  readonly inLockerId: 'locker_1' | 'locker_2' | null;
  readonly deskLampOn: boolean;
  readonly corridorLightsOn: boolean;
  readonly breakerDown: boolean;
  readonly shutterClosed: boolean;
  readonly incidentLevel: number;
  readonly prepTimerSec: number;
  readonly huntTimerSec: number;
  readonly impatienceRemainingSec: number;
  readonly activeChore: ChoreId | null;
  readonly activePhoneCallId: string | null;
  readonly entries: {
    readonly entry_a: {
      readonly planks: number;
      readonly plankHits: number;
      readonly breached: boolean;
    };
    readonly entry_b: {
      readonly planks: number;
      readonly plankHits: number;
      readonly breached: boolean;
      readonly bolted: boolean;
    };
  };
  readonly approvedCorrect: number;
  readonly quarantinedCorrect: number;
  readonly flaredMimics: number;
  readonly ignoredCount: number;
  readonly missedMimicCount: number;
  readonly nightCasualties: readonly string[];
  readonly gameOverReason: string | null;
  readonly resolveKind:
    | 'approve_ok'
    | 'approve_mimic'
    | 'quarantine_mimic'
    | 'quarantine_human'
    | 'flare_mimic'
    | 'flare_human'
    | 'ignore_human'
    | 'ignore_mimic'
    | null;
}

export interface MicDetectorSnapshot {
  readonly status: 'off' | 'active' | 'denied' | 'unsupported';
  readonly level01: number;
  readonly threshold: number;
  readonly isSpiking: boolean;
}

export interface EncounterBeat {
  readonly beforeVisitorIndex: number;
  readonly chore?: ChoreId;
  readonly phoneCallId?: 'call_1' | 'call_2' | 'call_3';
  readonly clueId?: string;
}

export interface EncounterPlan {
  readonly config: NightConfig;
  readonly visitors: readonly VisitorDossier[];
  readonly beats: readonly EncounterBeat[];
  readonly shadowDirection: 1 | -1;
  readonly chalkboardKey: 'night1';
}

export type NightShiftEvent =
  | { readonly type: 'audio'; readonly cue: NightShiftAudioCue; readonly pan?: number }
  | { readonly type: 'phone_line'; readonly callId: 'call_1' | 'call_2' | 'call_3' }
  | { readonly type: 'subtitle'; readonly textKey: string; readonly durationSec?: number }
  | { readonly type: 'visitor_spawn'; readonly dossier: VisitorDossier }
  | { readonly type: 'visitor_verdict'; readonly action: VerdictAction; readonly dossier: VisitorDossier; readonly outcome: NonNullable<NightShiftSnapshot['resolveKind']> }
  | { readonly type: 'visitor_impatient'; readonly level: 'soft' | 'hard' }
  | { readonly type: 'chore_started'; readonly chore: ChoreId }
  | { readonly type: 'chore_completed'; readonly chore: ChoreId }
  | { readonly type: 'chore_overdue'; readonly chore: ChoreId }
  | { readonly type: 'disturbance'; readonly incidentLevel: number }
  | { readonly type: 'substitute_glimpse'; readonly mode: 'vestibule_cross' | 'breaker_glimpse' | 'corridor_prowl' }
  | { readonly type: 'lockdown_started'; readonly phase: 'prep' | 'hunt' }
  | { readonly type: 'entry_breached'; readonly entryId: 'entry_a' | 'entry_b' }
  | { readonly type: 'shift_scare_finale' }
  | { readonly type: 'shift_complete' }
  | { readonly type: 'caught_jumpscare' }
  | { readonly type: 'toast'; readonly key: string };

export interface NightShiftLightsBundle {
  readonly ambient: THREE.AmbientLight;
  readonly hemi: THREE.HemisphereLight;
  readonly deskLamp: THREE.SpotLight;
  readonly boothOverhead: THREE.PointLight;
  readonly vestibuleKey: THREE.SpotLight;
  readonly corridorCenter: THREE.PointLight;
  readonly westUtility: THREE.PointLight;
  readonly eastDetention: THREE.PointLight;
  readonly emergencyRed: THREE.PointLight;
  readonly crtGlow: THREE.PointLight;
}

export interface NightShiftHubHandles {
  readonly lights: NightShiftLightsBundle;
  readonly shutterMesh: THREE.Mesh;
  readonly glassMesh: THREE.Mesh;
  readonly reflectionOverlay: THREE.Mesh;
  readonly handprintsDecal: THREE.Mesh;
  readonly crackDecal: THREE.Mesh;
  readonly sideDoorPivot: THREE.Group;
  readonly entryADoorPivot: THREE.Group;
  readonly entryBDoorPivot: THREE.Group;
  readonly entryAPlanks: readonly [THREE.Mesh, THREE.Mesh];
  readonly entryBPlanks: readonly [THREE.Mesh, THREE.Mesh];
  readonly plankStackMeshes: readonly THREE.Mesh[];
  readonly snareCrateMesh: THREE.Object3D;
  readonly snareFloorMesh: THREE.Group;
  readonly snareMarkerMesh: THREE.Mesh;
  readonly flareCartridgeMesh: THREE.Mesh;
  readonly breakerLed: THREE.Mesh;
  readonly chalkboardMesh: THREE.Mesh;
  readonly applyLightingMood: (mood: LightingMood, timeSec: number) => void;
  readonly getCollidersForState: (opts: {
    readonly entryABreached: boolean;
    readonly entryBBreached: boolean;
    readonly sideDoorOpen: boolean;
  }) => readonly import('../world/CollisionSystem.ts').BoxCollider[];
}

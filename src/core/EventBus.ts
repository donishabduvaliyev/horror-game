/** Strongly typed application event bus decoupling Directors, World, Audio, and HUD. */
import type { NightShiftAudioCue } from '../nightshift/types.ts';
import type { EndingId, RoomId } from './GameState.ts';

export type GameEventMap = {
  'state:changed': { beat: string; roomId: RoomId };
  'room:enter': { roomId: RoomId; fromDoorId: string | null };
  'interact:prompt': { text: string | null; targetId: string | null };
  'item:picked': { itemId: 'keys' | 'camera' };
  'inventory:updated': {
    hasKeys: boolean;
    hasCamera: boolean;
    flashlightAvailable: boolean;
    flashlightOn: boolean;
    viewfinderOpen: boolean;
    shotsCompleted: number;
    totalShots: number;
  };
  'phone:toggle': { open: boolean };
  'viewfinder:toggle': { active: boolean };
  'photo:captured': {
    id: string;
    targetId: string | null;
    isAnomaly: boolean;
  };
  'gallery:toggle': { open: boolean };
  'register:open': {
    entries: string[];
    line21Text: string;
    revealed: boolean;
    isMasterHall?: boolean;
    hiddenCluesCount?: number;
    crossedOutName?: boolean;
    alteredMasterRegister?: boolean;
    canRestoreContinuity?: boolean;
    isPeriod5Campaign?: boolean;
  };
  'breaker:open': { solved: boolean };
  'ending:triggered': {
    endingId: EndingId;
    title: string;
    subtitle: string;
    epilogue: string;
    badgeLine: string;
    stats: {
      clues: number;
      loopDepth: number;
      answeredRollCall: boolean;
    };
    campaignStats?: {
      correctPeriods: number;
      totalPeriods: number;
      linkedDeductions: number;
      evidenceCount: number;
      variantNote: string;
    };
  };
  'pa:announcement': { text: string };
  'rollcall:start': { durationMs: number; prompt: string };
  'rollcall:resolved': { outcome: 'silent_dark' | 'moved_or_lit' | 'answered'; message: string };
  'clue:discovered': { clueId: string; count: number; total: number; caption: string };
  'lighting:blackout': { durationMs: number };
  'substitute:visibility': { visible: boolean; position?: [number, number, number] };
  'atmosphere:tension': { tension: number; layer: number };
  'atmosphere:jolt': { intensity: number };
  'hallucination:pulse': { intensity: number; durationMs: number; silent: boolean };
  'shoulder:grab': { durationMs: number };
  'drive:start': { durationMs: number };
  'archive:open': { defaultQuery?: string };
  'notebook:open': { npcId: string };
  'interrogation:open': { npcId: string };
  'caseboard:toggle': { open: boolean; initialTab?: 'suspects' | 'evidence' | 'photos' };
  'evidence:added': {
    evidenceId: string;
    title: string;
    classification: 'verified' | 'disputed' | 'unverified';
  };
  'quarantine:submitted': {
    npcId: string;
    outcome: 'correct_mimic' | 'wrong_innocent';
  };
  'period:escape_started': { period: number; message: string };
  'period:completed': {
    period: number;
    outcome: 'correct_mimic' | 'wrong_innocent';
  };
  'period:advanced': {
    period: number;
    title: string;
  };
  'deduction:linked': {
    deductionId: string;
    contradictionId: string;
    subjectId: string;
    summary: string;
  };
  'infection:propagated': {
    sourceNpcId: string;
    targetNpcId: string;
    newLevel: number;
  };
  'quarantine:consequence': {
    targetNpcId: string;
    outcome: 'correct_mimic' | 'wrong_innocent';
    alienatedCount: number;
    spreadTargetId: string | null;
  };
  'stealth:changed': {
    crouching: boolean;
    inCover: boolean;
    posture: 'exposed' | 'quiet' | 'hidden';
    hunted: boolean;
  };
  'substitute:state': {
    behavior: 'observer' | 'manipulator' | 'impersonator' | 'predator';
    predatorSubState: 'patrol' | 'investigate' | 'pursue' | 'search' | 'recede';
    awareness: number;
  };
  'evidence:tampered': {
    targetId: string;
    countermeasure: 'corrupt_dslr' | 'tamper_archive' | 'impersonate_witness' | 'rewrite_notebook';
  };
  'narration:play': {
    id: string;
    text: string;
    stage: 1 | 2 | 3 | 4;
    audioUrl: string;
    durationMs: number;
    binauralPan?: number;
    dualVoiceEcho?: boolean;
  };
  'narration:clear': Record<string, never>;
  'nightshift:audio': { cue: NightShiftAudioCue; pan?: number };
  'chapter:end': { title: string; subtitle: string };
  'audio:cue': {
    cue:
      | 'pickup'
      | 'door'
      | 'shutter'
      | 'footstep'
      | 'pa_chime'
      | 'pa_voice'
      | 'chair_scrape'
      | 'chalk_scratch'
      | 'heartbeat'
      | 'stinger'
      | 'fluorescent_buzz'
      | 'distant_knock'
      | 'shoulder_grab'
      | 'substitute_breath'
      | 'substitute_rasp'
      | 'blackout'
      | 'drive_wipers'
      | 'child_laugh'
      | 'child_scream';
  };
};

type Listener<T> = (payload: T) => void;

export class EventBus {
  private readonly listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  on<K extends keyof GameEventMap>(event: K, fn: Listener<GameEventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(fn as Listener<never>);
    return () => set?.delete(fn as Listener<never>);
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      (fn as Listener<GameEventMap[K]>)(payload);
    }
  }
}

/** Typed English & Uzbek (O‘zbekcha Latin) localization bundle definitions. */
import type { EndingId, ShotTargetId } from '../core/GameState.ts';
import type { InvestigationLocale } from './investigationEn.ts';
import type { NightShiftLocale } from './nightShiftEn.ts';

export type Language = 'en' | 'uz';
export type { InvestigationLocale, NightShiftLocale };

export interface TranslationBundle {
  readonly meta: {
    readonly pageTitle: string;
  };
  readonly menu: {
    readonly eyebrow: string;
    readonly title: string;
    readonly synopsis: string;
    readonly continueShift: string;
    readonly newShift: string;
    readonly beginShift: string;
    readonly settings: string;
    readonly languageLabel: string;
    readonly controlsHint: string;
    readonly controls: {
      readonly move: readonly [string, string];
      readonly slow: readonly [string, string];
      readonly crouch: readonly [string, string];
      readonly look: readonly [string, string];
      readonly interact: readonly [string, string];
      readonly light: readonly [string, string];
      readonly viewfinder: readonly [string, string];
      readonly shutter: readonly [string, string];
      readonly gallery: readonly [string, string];
      readonly pause: readonly [string, string];
    };
  };
  readonly pause: {
    readonly eyebrow: string;
    readonly title: string;
    readonly resume: string;
    readonly settings: string;
    readonly restart: string;
    readonly mainMenu: string;
  };
  readonly settings: {
    readonly eyebrow: string;
    readonly title: string;
    readonly language: string;
    readonly langEn: string;
    readonly langUz: string;
    readonly masterVolume: string;
    readonly narrationVolume: string;
    readonly sfxVolume: string;
    readonly mouseSensitivity: string;
    readonly subtitles: string;
    readonly on: string;
    readonly off: string;
    readonly back: string;
    readonly resetDefaults: string;
  };
  readonly hud: {
    readonly phoneHeader: string;
    readonly phoneBody: string;
    readonly phoneHint: string;
    readonly equipKeys: string;
    readonly equipDslr: string;
    readonly equipLight: string;
    readonly equipShots: string;
    readonly viewfinderMeta: string;
    readonly driveText: string;
    readonly paSpeakerPrefix: string;
    readonly rollCallPrefix: string;
    readonly rollCallHint: string;
    readonly clueDiscovered: (count: number, total: number, caption: string) => string;
    readonly photoAnomalyToast: string;
    readonly photoSavedToast: string;
    readonly stealthCrouch: string;
    readonly stealthHidden: string;
    readonly stealthQuiet: string;
    readonly stealthExposed: string;
    readonly evidenceTamperedToast: string;
  };
  readonly gallery: {
    readonly header: string;
    readonly hiddenCluesBadge: (count: number) => string;
    readonly resumeBtn: string;
    readonly emptyMsg: string;
    readonly clueTag: string;
    readonly chairDisappearedNote: string;
    readonly inspectedAlt: string;
    readonly shotLabels: Record<ShotTargetId, string> & {
      readonly fallback: string;
      readonly hiddenEvidence: string;
    };
  };
  readonly register: {
    readonly header204: string;
    readonly headerMaster: string;
    readonly presentStatus: string;
    readonly marginNote: string;
    readonly blankLine21: string;
    readonly line21Present: string;
    readonly line21StruckOutHtml: string;
    readonly line21DismissedHtml: string;
    readonly closeBtn: string;
    readonly actCrossOut: string;
    readonly actSignDismissedReady: string;
    readonly actSignDismissedLocked: (count: number) => string;
    readonly actMarkPresent: string;
  };
  readonly breaker: {
    readonly header: string;
    readonly locked: string;
    readonly disengaged: string;
    readonly instructions: string;
    readonly breakerBtn: (num: string) => string;
    readonly sequencePrefix: string;
    readonly sequenceEmpty: string;
    readonly disengagedFull: string;
    readonly disengagedBanner: string;
    readonly tripped: string;
    readonly resetBtn: string;
    readonly closeBtn: string;
  };
  readonly endings: Record<
    EndingId,
    {
      readonly title: string;
      readonly subtitle: string;
      readonly epilogue: string;
    }
  > & {
    readonly badgeLine: string;
    readonly chapterEndTitle: string;
    readonly chapterEndSubtitle: string;
    readonly statClues: string;
    readonly statDepth: string;
    readonly statRollCall: string;
    readonly answered: string;
    readonly silent: string;
    readonly restartBtn: string;
  };
  readonly director: {
    readonly paAnnouncement: string;
    readonly rollCallPrompt: string;
    readonly rollCallSilentDark: string;
    readonly rollCallAnswered: string;
    readonly rollCallMovedOrLit: string;
  };
  readonly toasts: {
    readonly pickedKeys: string;
    readonly pickedCamera: string;
    readonly needGearFirst: string;
    readonly breakerLocked: string;
    readonly breakerSolved: string;
    readonly hallExitLocked: string;
    readonly hallBreaksOpen: string;
    readonly hallUnlocked: string;
    readonly wingCleared: (progress: number) => string;
    readonly wrongTurn: string;
    readonly frontDoorsLooped: string;
    readonly staffMemo: string;
    readonly ledgerDismissed: string;
    readonly line21StruckOut: string;
    readonly line21Guidance: string;
    readonly shoulderGrabAfter: string;
  };
  readonly prompts: {
    readonly aptKeys: string;
    readonly aptCamera: string;
    readonly aptDrive: string;
    readonly gateUnlock: string;
    readonly inspectRegister: string;
    readonly enterMainCorridor: string;
    readonly tryFrontExitDoors: string;
    readonly exitToGate: string;
    readonly returnReception: string;
    readonly enter204: string;
    readonly enter205: string;
    readonly enter206: string;
    readonly enterFaculty: string;
    readonly checkArchiveStairwell: string;
    readonly exitToMainCorridor: string;
    readonly enterNorthWing: string;
    readonly returnMainCorridor: string;
    readonly exit205: string;
    readonly exit206: string;
    readonly readStaffMemo: string;
    readonly breakerUnlocked: string;
    readonly breakerInspect: string;
    readonly exitFaculty: string;
    readonly enterAttendanceHall: string;
    readonly proceedNorth: (depth: number, progress: number) => string;
    readonly turnBackSouth: string;
    readonly inspectClassroomNum: (roomNum: string) => string;
    readonly returnNorthWing: string;
    readonly inspectMasterRegister: string;
    readonly sitEmptySeat21: string;
    readonly stepOutExitDoor: string;
    readonly hallExitLocked: string;
  };
  readonly world3d: {
    readonly schoolSign: string;
    readonly closureNotice: readonly [string, string, string, string];
    readonly plaqueFaculty: string;
    readonly plaqueArchive: string;
    readonly plaqueNorthWing: string;
    readonly wingBannerSubtitle: (roomNumber: string, progress: number) => string;
    readonly wingLabelEven: (letter: string) => string;
    readonly wingLabelOdd: (depth: number) => string;
    readonly chalkboards: {
      readonly period6: string;
      readonly attendanceNov14: string;
      readonly obs205: string;
      readonly exam206: string;
      readonly finalHall: string;
      readonly infNone: string;
      readonly infExtra21stDesk: string;
      readonly infBackwardsChairs: string;
      readonly infRedWash: string;
      readonly infSubstituteFar: string;
      readonly infExtraLockers: string;
    };
    readonly hiddenClues: {
      readonly room204Caption: string;
      readonly room205Lines: readonly [string, string];
      readonly room205Caption: string;
      readonly room206Lines: readonly [string, string];
      readonly room206Caption: string;
      readonly facultyLines: readonly [string, string];
      readonly facultyCaption: string;
    };
    readonly staffBadge: {
      readonly header: string;
      readonly role: string;
    };
  };
  readonly investigation: InvestigationLocale;
  readonly nightShift: NightShiftLocale;
  readonly narration: Readonly<Record<string, string>>;
}

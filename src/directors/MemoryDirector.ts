/** Immutable player-memory ledger, RoomVariantDelta generator, and Ending A/B/C evaluator. */
import type {
  EndingId,
  PlayerActionLedger,
  RoomId,
  ShotTargetId,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';

export type { EndingId };

export type InfiniteAnomalyType =
  | 'none'
  | 'extra_21st_desk'
  | 'backwards_chairs'
  | 'red_wash'
  | 'substitute_far'
  | 'extra_lockers';

export interface InfiniteWingSpec {
  readonly roomNumber: string;
  readonly wingLabel: string;
  readonly anomaly: InfiniteAnomalyType;
  readonly isAnomalous: boolean;
  readonly clockTime: string;
  readonly blackboardText: string;
}

export interface RoomVariantDelta {
  readonly roomId: RoomId;
  readonly layer: 1 | 2 | 3 | 4 | 5;
  readonly deskCount: number;
  readonly chairAnomalyInPhotoOnly: boolean;
  readonly clockTime: string;
  readonly blackboardText: string;
  readonly lightingPreset: 'warm_apartment' | 'normal_4100k' | 'flicker_dim' | 'blackout';
  readonly extraLockerBank: boolean;
  readonly registerState: 'blank_line_21' | 'mercer_present';
  readonly registerLines: readonly string[];
  readonly line21Text: string;
  readonly loopDepth: number;
  readonly loopProgress: number;
  readonly infiniteAnomaly: InfiniteAnomalyType;
  readonly infiniteRoomNumber: string;
  readonly infiniteWingLabel: string;
  readonly receptionExitTrapped: boolean;
  readonly breakerSolved: boolean;
  readonly hallExitUnlocked: boolean;
}

const ROSTER_NAMES_1994: readonly string[] = [
  '01. Alvarez, Maya',
  '02. Bennett, Thomas',
  '03. Chen, Evelyn',
  '04. Dawson, Caleb',
  '05. Ellis, Hannah',
  '06. Foster, Owen',
  '07. Grant, Naomi',
  '08. Hayes, Lucas',
  '09. Ivanov, Nadia',
  '10. Jenkins, Cole',
  '11. Kim, Jisoo',
  '12. Lawson, Claire',
  '13. Morales, Diego',
  '14. Novak, Petra',
  '15. Ortiz, Mateo',
  '16. Patel, Priya',
  '17. Quinn, Jonah',
  '18. Reed, Tessa',
  '19. Sato, Kenji',
  '20. Walsh, Miriam',
];

function getLocalizedRoster(lang: Language): readonly string[] {
  const present = getTranslations(lang).register.presentStatus;
  return ROSTER_NAMES_1994.map((name) => `${name} — ${present}`);
}

export class MemoryDirector {
  static recordPickup(ledger: PlayerActionLedger, item: 'keys' | 'camera'): PlayerActionLedger {
    return {
      ...ledger,
      pickedUpKeys: item === 'keys' ? true : ledger.pickedUpKeys,
      pickedUpCamera: item === 'camera' ? true : ledger.pickedUpCamera,
    };
  }

  static recordRoomVisit(ledger: PlayerActionLedger, roomId: RoomId): PlayerActionLedger {
    const visitedRooms = ledger.visitedRooms.includes(roomId)
      ? ledger.visitedRooms
      : [...ledger.visitedRooms, roomId];
    return {
      ...ledger,
      visitedRooms,
      corridorPasses: roomId === 'main_corridor' ? ledger.corridorPasses + 1 : ledger.corridorPasses,
    };
  }

  static recordPhoto(ledger: PlayerActionLedger, targetId: ShotTargetId | null): PlayerActionLedger {
    if (!targetId || ledger.photographedTargets.includes(targetId)) {
      return ledger;
    }
    return {
      ...ledger,
      photographedTargets: [...ledger.photographedTargets, targetId],
    };
  }

  static recordPhotoInspected(ledger: PlayerActionLedger, photoId: string): PlayerActionLedger {
    if (ledger.inspectedPhotoIds.includes(photoId)) return ledger;
    return {
      ...ledger,
      inspectedPhotoIds: [...ledger.inspectedPhotoIds, photoId],
    };
  }

  static recordRegisterRead(ledger: PlayerActionLedger): PlayerActionLedger {
    return {
      ...ledger,
      registerReadCount: ledger.registerReadCount + 1,
    };
  }

  static recordSubstituteSighting(ledger: PlayerActionLedger): PlayerActionLedger {
    return {
      ...ledger,
      substituteSightings: ledger.substituteSightings + 1,
    };
  }

  static recordStaffMemoRead(ledger: PlayerActionLedger): PlayerActionLedger {
    return ledger.staffMemoRead ? ledger : { ...ledger, staffMemoRead: true };
  }

  static recordHiddenClue(ledger: PlayerActionLedger, clueId: string): PlayerActionLedger {
    if (ledger.hiddenCluesFound.includes(clueId)) return ledger;
    return {
      ...ledger,
      hiddenCluesFound: [...ledger.hiddenCluesFound, clueId],
    };
  }

  static recordOcclusionSwap(ledger: PlayerActionLedger, roomId: RoomId): PlayerActionLedger {
    if (ledger.occlusionSwapsTriggered.includes(roomId)) return ledger;
    return {
      ...ledger,
      occlusionSwapsTriggered: [...ledger.occlusionSwapsTriggered, roomId],
    };
  }

  static recordPaResponse(
    ledger: PlayerActionLedger,
    response: 'silent' | 'dark' | 'answered',
  ): PlayerActionLedger {
    return {
      ...ledger,
      paResponses: [...ledger.paResponses, response],
    };
  }

  static recordBreakerSolved(ledger: PlayerActionLedger): PlayerActionLedger {
    return ledger.breakerSolved ? ledger : { ...ledger, breakerSolved: true };
  }

  static recordMasterRegisterAction(
    ledger: PlayerActionLedger,
    action: 'cross_out' | 'sign_dismissed' | 'mark_present',
  ): PlayerActionLedger {
    if (action === 'cross_out') {
      return { ...ledger, crossedOutName: true };
    }
    if (action === 'sign_dismissed') {
      return { ...ledger, alteredMasterRegister: true };
    }
    return { ...ledger, paResponses: [...ledger.paResponses, 'answered'] };
  }

  /** Deterministically describe clean vs anomalous North Wing rooms at any loop depth 1..infinity. */
  static getInfiniteWingSpec(loopDepth: number, lang: Language = 'en'): InfiniteWingSpec {
    const t = getTranslations(lang);
    const depth = Math.max(1, loopDepth);
    const pattern: readonly InfiniteAnomalyType[] = [
      'none',
      'extra_21st_desk',
      'backwards_chairs',
      'none',
      'red_wash',
      'substitute_far',
      'none',
      'extra_lockers',
    ];
    const anomaly = pattern[(depth - 1) % pattern.length]!;
    const isAnomalous = anomaly !== 'none';
    const roomNumber =
      depth <= 4
        ? String(206 + depth)
        : depth % 3 === 0
          ? '204-B'
          : String(206 + depth);
    const letter = String.fromCharCode(65 + (depth % 6));
    const wingLabel =
      depth % 2 === 0 ? t.world3d.wingLabelEven(letter) : t.world3d.wingLabelOdd(depth);

    const blackboardMap: Record<InfiniteAnomalyType, string> = {
      none: t.world3d.chalkboards.infNone,
      extra_21st_desk: t.world3d.chalkboards.infExtra21stDesk,
      backwards_chairs: t.world3d.chalkboards.infBackwardsChairs,
      red_wash: t.world3d.chalkboards.infRedWash,
      substitute_far: t.world3d.chalkboards.infSubstituteFar,
      extra_lockers: t.world3d.chalkboards.infExtraLockers,
    };

    return {
      roomNumber,
      wingLabel,
      anomaly,
      isAnomalous,
      clockTime: isAnomalous ? '16:59' : '16:15',
      blackboardText: blackboardMap[anomaly],
    };
  }

  /** Advance or reset Exit-8 style infinite corridor loop progress based on North/South choice. */
  static recordInfiniteStep(
    ledger: PlayerActionLedger,
    choice: 'north' | 'south',
  ): {
    ledger: PlayerActionLedger;
    correct: boolean;
    unlockedAttendanceHall: boolean;
  } {
    const depth = Math.max(1, ledger.loopDepth);
    const spec = MemoryDirector.getInfiniteWingSpec(depth);
    const expectedChoice = spec.isAnomalous ? 'south' : 'north';
    const correct = choice === expectedChoice;
    const nextProgress = correct ? Math.min(3, ledger.loopProgress + 1) : 0;

    return {
      ledger: {
        ...ledger,
        loopDepth: depth + 1,
        loopProgress: nextProgress,
      },
      correct,
      unlockedAttendanceHall: correct && nextProgress >= 3,
    };
  }

  /** Compute deterministic room architecture & prop mutations from player history. */
  static getRoomDelta(
    roomId: RoomId,
    ledger: PlayerActionLedger,
    options: { corridorShifted: boolean; blackoutOccurred: boolean; inBlackout: boolean; lang?: Language },
  ): RoomVariantDelta {
    const lang = options.lang ?? 'en';
    const t = getTranslations(lang);
    const shot204 = ledger.photographedTargets.includes('classroom_204');
    const registerRevealed = options.blackoutOccurred && ledger.substituteSightings > 0;
    const isInfinite = roomId === 'infinite_corridor' || roomId === 'infinite_classroom';
    const spec = MemoryDirector.getInfiniteWingSpec(Math.max(1, ledger.loopDepth), lang);
    const layer: 1 | 2 | 3 | 4 | 5 =
      roomId === 'attendance_hall'
        ? 5
        : isInfinite
          ? 3
          : options.corridorShifted
            ? 2
            : 1;

    let clockTime = options.corridorShifted ? '16:50' : '16:15';
    let blackboardText = options.corridorShifted
      ? t.world3d.chalkboards.attendanceNov14
      : t.world3d.chalkboards.period6;
    if (roomId === 'classroom_205') {
      clockTime = '16:40';
      blackboardText = t.world3d.chalkboards.obs205;
    } else if (roomId === 'classroom_206') {
      clockTime = '16:50';
      blackboardText = t.world3d.chalkboards.exam206;
    } else if (isInfinite) {
      clockTime = spec.clockTime;
      blackboardText = spec.blackboardText;
    } else if (roomId === 'attendance_hall') {
      clockTime = '17:00';
      blackboardText = t.world3d.chalkboards.finalHall;
    }

    return {
      roomId,
      layer,
      deskCount: isInfinite && spec.anomaly === 'extra_21st_desk' ? 21 : 20,
      chairAnomalyInPhotoOnly: !shot204,
      clockTime,
      blackboardText,
      lightingPreset:
        roomId === 'apartment'
          ? 'warm_apartment'
          : options.inBlackout
            ? 'blackout'
            : options.corridorShifted || isInfinite
              ? 'flicker_dim'
              : 'normal_4100k',
      extraLockerBank:
        options.corridorShifted || (isInfinite && spec.anomaly === 'extra_lockers'),
      registerState: registerRevealed || roomId === 'attendance_hall' ? 'mercer_present' : 'blank_line_21',
      registerLines: getLocalizedRoster(lang),
      line21Text:
        registerRevealed || roomId === 'attendance_hall'
          ? t.register.line21Present
          : t.register.blankLine21,
      loopDepth: ledger.loopDepth,
      loopProgress: ledger.loopProgress,
      infiniteAnomaly: isInfinite ? spec.anomaly : 'none',
      infiniteRoomNumber: spec.roomNumber,
      infiniteWingLabel: spec.wingLabel,
      receptionExitTrapped: options.corridorShifted || ledger.registerReadCount > 0,
      breakerSolved: ledger.breakerSolved,
      hallExitUnlocked:
        ledger.crossedOutName ||
        ledger.alteredMasterRegister ||
        ledger.paResponses.includes('answered'),
    };
  }

  /** Evaluate Acts I-V ending based on accumulated player decisions & discoveries. */
  static evaluateEnding(ledger: PlayerActionLedger): EndingId {
    if (ledger.paResponses.includes('answered')) {
      return 'B_PRESENT';
    }
    if (
      ledger.alteredMasterRegister &&
      (ledger.archivalDecadesRead.length >= 4 || ledger.hiddenCluesFound.length >= 4)
    ) {
      return 'C_NEW_TEACHER';
    }
    return 'A_DISMISSED';
  }
}

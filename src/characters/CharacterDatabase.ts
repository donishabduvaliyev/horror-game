/** Immutable Period 1–5 Character Registry separating public identity profiles from hidden world truth. */
import type { Language } from '../i18n/types.ts';
import { getTranslations } from '../i18n/I18nManager.ts';

export type NpcRole = 'student' | 'teacher';
export type NpcGender = 'male' | 'female';
export type WritingHand = 'left' | 'right';

export interface NpcVisualStyle {
  readonly blazerColor: number;
  readonly hairColor: number;
  readonly skinColor: number;
  readonly trousersColor: number;
}

export interface CharacterProfile {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly role: NpcRole;
  readonly gender: NpcGender;
  readonly homeroom: string;
  readonly seatIndex: number; // 0 = teacher / front
  readonly trueHandedness: WritingHand;
  readonly liveWritingHand: WritingHand; // Mimics can betray wrong handedness
  readonly isMimic: boolean; // WORLD TRUTH — NEVER display to player UI!
  readonly closeFriendIds: readonly string[];
  readonly visual: NpcVisualStyle;
}

export const PERIOD_1_CHARACTERS: readonly CharacterProfile[] = [
  {
    id: 'stu_204_oliver',
    code: 'AB-204-06',
    name: 'Oliver Hayes',
    role: 'student',
    gender: 'male',
    homeroom: '204',
    seatIndex: 1,
    trueHandedness: 'left',
    liveWritingHand: 'right', // Key physical contradiction tell!
    isMimic: true,
    closeFriendIds: ['stu_204_maya'],
    visual: {
      blazerColor: 0x242f3c,
      hairColor: 0x2b211a,
      skinColor: 0xcab09f,
      trousersColor: 0x22252b,
    },
  },
  {
    id: 'stu_204_maya',
    code: 'AB-204-01',
    name: 'Maya Alvarez',
    role: 'student',
    gender: 'female',
    homeroom: '204',
    seatIndex: 2,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_evelyn'],
    visual: {
      blazerColor: 0x2b3440,
      hairColor: 0x1b1512,
      skinColor: 0xbe9a84,
      trousersColor: 0x202328,
    },
  },
  {
    id: 'stu_204_thomas',
    code: 'AB-204-02',
    name: 'Thomas Bennett',
    role: 'student',
    gender: 'male',
    homeroom: '204',
    seatIndex: 3,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_caleb'],
    visual: {
      blazerColor: 0x2d3a36,
      hairColor: 0x5c422c,
      skinColor: 0xd1b3a0,
      trousersColor: 0x272624,
    },
  },
  {
    id: 'stu_204_evelyn',
    code: 'AB-204-03',
    name: 'Evelyn Chen',
    role: 'student',
    gender: 'female',
    homeroom: '204',
    seatIndex: 4,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_204_maya'],
    visual: {
      blazerColor: 0x242e3b,
      hairColor: 0x141416,
      skinColor: 0xd3b9a3,
      trousersColor: 0x1f2226,
    },
  },
  {
    id: 'stu_204_caleb',
    code: 'AB-204-04',
    name: 'Caleb Dawson',
    role: 'student',
    gender: 'male',
    homeroom: '204',
    seatIndex: 5,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_thomas'],
    visual: {
      blazerColor: 0x352c2b,
      hairColor: 0x3a2a1e,
      skinColor: 0xb58e76,
      trousersColor: 0x252322,
    },
  },
  {
    id: 'stu_204_hannah',
    code: 'AB-204-05',
    name: 'Hannah Ellis',
    role: 'student',
    gender: 'female',
    homeroom: '204',
    seatIndex: 6,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_204_evelyn'],
    visual: {
      blazerColor: 0x2d323e,
      hairColor: 0x4b3526,
      skinColor: 0xd9bfb1,
      trousersColor: 0x24262b,
    },
  },
  {
    id: 'tch_204_vance',
    code: 'FAC-204-01',
    name: 'Arthur Vance',
    role: 'teacher',
    gender: 'male',
    homeroom: '204',
    seatIndex: 0,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_maya', 'stu_204_evelyn'],
    visual: {
      blazerColor: 0x3d352c,
      hairColor: 0x5c5b58,
      skinColor: 0xcab09f,
      trousersColor: 0x262422,
    },
  },
];

export function getCharacterProfile(id: string): CharacterProfile | undefined {
  return PERIOD_1_CHARACTERS.find((c) => c.id === id);
}

export function getArchiveEntryOrder(): readonly string[] {
  return [
    'stu_204_oliver',
    'stu_204_maya',
    'stu_204_thomas',
    'stu_204_evelyn',
    'stu_204_caleb',
    'stu_204_hannah',
    'tch_204_vance',
    'emp_1994_daniel',
  ];
}

export function getLocalizedRoleLabel(role: NpcRole, lang: Language): string {
  const labels = getTranslations(lang).investigation.labels;
  return role === 'teacher' ? labels.teacherRole : labels.studentRole;
}

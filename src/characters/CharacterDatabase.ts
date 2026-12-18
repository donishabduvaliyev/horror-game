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
  readonly period: number;
  readonly homeroom: string;
  readonly seatIndex: number; // 0 = teacher / front
  readonly trueHandedness: WritingHand;
  readonly liveWritingHand: WritingHand; // Mimics can betray wrong handedness
  readonly isMimic: boolean; // WORLD TRUTH — NEVER display to player UI!
  readonly closeFriendIds: readonly string[];
  readonly faceTextureKey?: string;
  readonly visual: NpcVisualStyle;
}

export const PERIOD_1_CHARACTERS: readonly CharacterProfile[] = [
  {
    id: 'stu_204_oliver',
    code: 'AB-204-06',
    name: 'Oliver Hayes',
    role: 'student',
    gender: 'male',
    period: 1,
    homeroom: '204',
    seatIndex: 1,
    trueHandedness: 'left',
    liveWritingHand: 'right', // Key physical contradiction tell!
    isMimic: true,
    closeFriendIds: ['stu_204_maya'],
    faceTextureKey: 'oliver',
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
    period: 1,
    homeroom: '204',
    seatIndex: 2,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_evelyn'],
    faceTextureKey: 'maya',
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
    period: 1,
    homeroom: '204',
    seatIndex: 3,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_caleb'],
    faceTextureKey: 'thomas',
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
    period: 1,
    homeroom: '204',
    seatIndex: 4,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_204_maya'],
    faceTextureKey: 'evelyn',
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
    period: 1,
    homeroom: '204',
    seatIndex: 5,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_thomas'],
    faceTextureKey: 'caleb',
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
    period: 1,
    homeroom: '204',
    seatIndex: 6,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_204_evelyn'],
    faceTextureKey: 'hannah',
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
    period: 1,
    homeroom: '204',
    seatIndex: 0,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_204_maya', 'stu_204_evelyn'],
    faceTextureKey: 'vance',
    visual: {
      blazerColor: 0x3d352c,
      hairColor: 0x5c5b58,
      skinColor: 0xcab09f,
      trousersColor: 0x262422,
    },
  },
];

export const PERIOD_2_CHARACTERS: readonly CharacterProfile[] = [
  {
    id: 'stu_205_nora',
    code: 'AB-205-01',
    name: 'Nora Lind',
    role: 'student',
    gender: 'female',
    period: 2,
    homeroom: '205',
    seatIndex: 1,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_205_sam', 'stu_205_claire'],
    faceTextureKey: 'hannah',
    visual: {
      blazerColor: 0x2b3634,
      hairColor: 0x3d2b1f,
      skinColor: 0xd7bdb0,
      trousersColor: 0x222629,
    },
  },
  {
    id: 'stu_205_sam',
    code: 'AB-205-02',
    name: 'Samuel Ortiz',
    role: 'student',
    gender: 'male',
    period: 2,
    homeroom: '205',
    seatIndex: 2,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: true,
    closeFriendIds: ['stu_205_nora', 'tch_205_hale'],
    faceTextureKey: 'thomas',
    visual: {
      blazerColor: 0x262d38,
      hairColor: 0x1c1714,
      skinColor: 0xc49f88,
      trousersColor: 0x1e2024,
    },
  },
  {
    id: 'stu_205_claire',
    code: 'AB-205-03',
    name: 'Claire Sato',
    role: 'student',
    gender: 'female',
    period: 2,
    homeroom: '205',
    seatIndex: 3,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_205_nora'],
    faceTextureKey: 'evelyn',
    visual: {
      blazerColor: 0x2d2936,
      hairColor: 0x151518,
      skinColor: 0xd4baa6,
      trousersColor: 0x212126,
    },
  },
  {
    id: 'tch_205_hale',
    code: 'FAC-205-01',
    name: 'Martin Hale',
    role: 'teacher',
    gender: 'male',
    period: 2,
    homeroom: '205',
    seatIndex: 0,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_205_sam', 'stu_205_nora'],
    faceTextureKey: 'vance',
    visual: {
      blazerColor: 0x38322c,
      hairColor: 0x4f4e4a,
      skinColor: 0xc9af9d,
      trousersColor: 0x232220,
    },
  },
  {
    id: 'stu_206_lucas',
    code: 'AB-206-01',
    name: 'Lucas Vance',
    role: 'student',
    gender: 'male',
    period: 2,
    homeroom: '206',
    seatIndex: 1,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_206_iris'],
    faceTextureKey: 'caleb',
    visual: {
      blazerColor: 0x2a313a,
      hairColor: 0x493524,
      skinColor: 0xc6a58f,
      trousersColor: 0x23252a,
    },
  },
  {
    id: 'stu_206_iris',
    code: 'AB-206-02',
    name: 'Iris Kowalski',
    role: 'student',
    gender: 'female',
    period: 2,
    homeroom: '206',
    seatIndex: 2,
    trueHandedness: 'right',
    liveWritingHand: 'right',
    isMimic: false,
    closeFriendIds: ['stu_206_lucas', 'stu_206_devon'],
    faceTextureKey: 'maya',
    visual: {
      blazerColor: 0x332b2d,
      hairColor: 0x221b18,
      skinColor: 0xcfb29e,
      trousersColor: 0x222023,
    },
  },
  {
    id: 'stu_206_devon',
    code: 'AB-206-03',
    name: 'Devon Brooks',
    role: 'student',
    gender: 'male',
    period: 2,
    homeroom: '206',
    seatIndex: 3,
    trueHandedness: 'left',
    liveWritingHand: 'left',
    isMimic: false,
    closeFriendIds: ['stu_206_iris'],
    faceTextureKey: 'oliver',
    visual: {
      blazerColor: 0x263230,
      hairColor: 0x2f251e,
      skinColor: 0xb9947d,
      trousersColor: 0x1f2222,
    },
  },
];

export const ALL_CHARACTERS: readonly CharacterProfile[] = [
  ...PERIOD_1_CHARACTERS,
  ...PERIOD_2_CHARACTERS,
];

export function getCharactersForPeriod(period: number): readonly CharacterProfile[] {
  if (period === 2) return PERIOD_2_CHARACTERS;
  return PERIOD_1_CHARACTERS;
}

export function getCharacterProfile(id: string): CharacterProfile | undefined {
  return ALL_CHARACTERS.find((c) => c.id === id);
}

export function getArchiveEntryOrder(period = 1): readonly string[] {
  if (period === 2) {
    return [
      'stu_205_nora',
      'stu_205_sam',
      'dup_206_sam',
      'stu_205_claire',
      'tch_205_hale',
      'stu_206_lucas',
      'stu_206_iris',
      'stu_206_devon',
      'emp_1994_daniel',
    ];
  }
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

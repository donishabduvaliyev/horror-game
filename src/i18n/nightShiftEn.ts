/** Complete English Night-Shift Reception locale bundle (Milestone 1 verbatim from docs 03 & 04). */

export interface NightShiftVisitorLocale {
  readonly greeting: string;
  readonly impatient: string;
  readonly q1Label: string;
  readonly q1Reply: string;
  readonly q2Label: string;
  readonly q2Reply: string;
  readonly q3Label: string;
  readonly q3Reply: string;
  readonly onApprove: string;
  readonly onQuarantine: string;
  readonly onFlare: string;
  readonly onIgnore: string;
}

export interface NightShiftLocale {
  readonly hud: {
    readonly nightLabel: (night: number) => string;
    readonly visitorLabel: (cur: number, total: number) => string;
    readonly uvLabel: (ammo: number) => string;
    readonly planksLabel: (carried: number) => string;
    readonly snareLabel: (carried: number) => string;
    readonly stamina: string;
    readonly idHeader: string;
    readonly idMissingBarcode: string;
    readonly crtHeader: string;
    readonly crtToggleHint: string;
    readonly polaroidLabel: string;
    readonly exitLockerHint: string;
    readonly skipToHuntHint: string;
    readonly lampOn: string;
    readonly lampOff: string;
  };
  readonly actions: {
    readonly approve: string;
    readonly photograph: string;
    readonly quarantine: string;
    readonly halcyonUv: (ammo: number) => string;
  };
  readonly prompts: {
    readonly answerPhone: string;
    readonly toggleLamp: string;
    readonly toggleCorridorLights: string;
    readonly inspectCrt: string;
    readonly quarantineShutter: string;
    readonly wipeGlass: string;
    readonly plankEntry: string;
    readonly boltEntryB: string;
    readonly enterLocker: string;
    readonly restoreBreaker: string;
    readonly pickupUv: string;
    readonly pickupPlank: string;
    readonly pickupSnare: string;
    readonly placeSnare: string;
  };
  readonly crt: {
    readonly namePrefix: string;
    readonly statusPrefix: string;
    readonly ageRoomPrefix: string;
    readonly notePrefix: string;
  };
  readonly mic: {
    readonly off: string;
    readonly on: string;
    readonly denied: string;
    readonly unsupported: string;
    readonly sensitivityLabel: string;
    readonly privacyNote: string;
  };
  readonly lockdown: {
    readonly prepBanner: (timeStr: string) => string;
    readonly huntBanner: (timeStr: string) => string;
    readonly flareStunned: string;
    readonly snareTriggered: string;
  };
  readonly chores: {
    readonly rattling_door: string;
    readonly handprints: string;
    readonly breaker: string;
    readonly phone: string;
    readonly disconnected_handset: string;
  };
  readonly phoneCalls: {
    readonly call_1: string;
    readonly call_2: string;
    readonly call_3: string;
  };
  readonly chalkboard: {
    readonly night1Lines: readonly [string, string, string];
  };
  readonly visitors: {
    readonly vis_hannah_ellis: NightShiftVisitorLocale;
    readonly vis_bicycle_boy: NightShiftVisitorLocale;
    readonly vis_oliver_hayes: NightShiftVisitorLocale;
    readonly vis_ceiling_walker: NightShiftVisitorLocale;
    readonly vis_perfect_visitor: NightShiftVisitorLocale;
  };
  readonly debrief: {
    readonly eyebrow: string;
    readonly title: string;
    readonly approvedLabel: string;
    readonly quarantinedLabel: string;
    readonly flareLabel: string;
    readonly casualtyLabel: string;
    readonly missedLabel: string;
    readonly nextMilestoneNote: string;
    readonly retryBtn: string;
    readonly menuBtn: string;
  };
  readonly gameOver: {
    readonly eyebrow: string;
    readonly title: string;
    readonly defaultReason: string;
    readonly retryBtn: string;
    readonly menuBtn: string;
  };
  readonly toasts: {
    readonly uvEmpty: string;
    readonly uvRestocked: string;
    readonly plankPicked: string;
    readonly snarePicked: string;
    readonly snareArmed: string;
    readonly breakerFirst: string;
    readonly micDenied: string;
    readonly micUnsupported: string;
    readonly lampRevealed: string;
    readonly photoCaptured: string;
    readonly sideDoorUnlocked: string;
    readonly wrongQuarantine: string;
  };
}

export const NIGHT_SHIFT_EN: NightShiftLocale = {
  hud: {
    nightLabel: (night) => `NIGHT ${night}`,
    visitorLabel: (cur, total) => `VIS ${cur}/${total}`,
    uvLabel: (ammo) => `UV:${ammo}`,
    planksLabel: (carried) => `PLK:${carried}`,
    snareLabel: (carried) => `SNR:${carried}`,
    stamina: 'STAMINA',
    idHeader: 'STUDENT ID CARD',
    idMissingBarcode: 'MISSING BARCODE',
    crtHeader: 'ALDERBROOK REGISTRY · CRT',
    crtToggleHint: '[TAB] CRT',
    polaroidLabel: '[Q] DSLR CAPTURE',
    exitLockerHint: '[E] Exit Locker',
    skipToHuntHint: '[SPACE] Start Hunt Now',
    lampOn: '[L] LAMP ON',
    lampOff: '[L] LAMP OFF',
  },
  actions: {
    approve: '[V] APPROVE',
    photograph: '[Q] PHOTOGRAPH',
    quarantine: '[R] QUARANTINE',
    halcyonUv: (ammo) => `[G] HALCYON UV (${ammo})`,
  },
  prompts: {
    answerPhone: '[E] Answer Desk Telephone',
    toggleLamp: '[E / L] Toggle Desk Lamp',
    toggleCorridorLights: '[E] Toggle Corridor Lights',
    inspectCrt: '[TAB] View 4-Line Registry',
    quarantineShutter: '[R] Slam Containment Shutter',
    wipeGlass: 'Hold [E] Wipe Wet Handprints',
    plankEntry: 'Hold [E] Nail Plank Barricade',
    boltEntryB: 'Hold [E] Bolt / Plank Fire Exit',
    enterLocker: '[E] Hide Inside Locker',
    restoreBreaker: 'Hold [E] Restore West Breaker',
    pickupUv: '[E] Take Halcyon UV Cartridge',
    pickupPlank: '[E] Pick Up Wood Plank',
    pickupSnare: '[E] Take Chalk/Salt Snare',
    placeSnare: 'Hold [E] Arm Corridor Snare',
  },
  crt: {
    namePrefix: 'NAME / ID:',
    statusPrefix: 'STATUS:',
    ageRoomPrefix: 'AGE / RM:',
    notePrefix: 'NOTE:',
  },
  mic: {
    off: 'MIC: OFF',
    on: 'MIC: ON',
    denied: 'MIC: DENIED',
    unsupported: 'MIC: N/A',
    sensitivityLabel: 'Noise Threshold',
    privacyNote: 'Local only — never recorded or sent.',
  },
  lockdown: {
    prepBanner: (timeStr) => `LOCKDOWN · PREP ${timeStr}`,
    huntBanner: (timeStr) => `BREACH · SURVIVE ${timeStr}`,
    flareStunned: 'UV DISRUPTION — SUBSTITUTE STUNNED',
    snareTriggered: 'CORRIDOR SNARE SNAPPED!',
  },
  chores: {
    rattling_door: 'CHORE: Bolt rattling North Fire Exit [Hold E]',
    handprints: 'CHORE: Wipe handprints off reception glass [Hold E]',
    breaker: 'CHORE: Restore power in West Utility Room [Hold E]',
    phone: 'PHONE: Answer ringing desk telephone [E]',
    disconnected_handset: 'PHONE: Retrieve loose handset in East Detention [E]',
  },
  phoneCalls: {
    call_1:
      'Halcyon dispatch. Welcome to Alderbrook desk. Check IDs, match the green CRT, watch the glass with your lamp on. Never wave through a dead record. The purple launcher under the counter is for emergencies only—count your cartridges.',
    call_2:
      "Correction on the roster file: Alderbrook's heating and records stopped on November fourteenth, nineteen ninety-four. Anyone still showing up after that date needs extra eyes.",
    call_3:
      "One more before dawn. She looks clean on paper. Don't trust the ink—toggle your desk lamp, and take her photograph before you touch the stamp.",
  },
  chalkboard: {
    night1Lines: ['NOV 14, 1994', 'LAST REGULAR DAY', '20 PRESENT · 1 EMPTY'],
  },
  visitors: {
    vis_hannah_ellis: {
      greeting: "Please—don't shout, I know I'm late. I left my pencil case on the radiator.",
      impatient: "Hello? My mom's going to ground me until graduation.",
      q1Label: 'Why are you here?',
      q1Reply: "Mrs. Chen told me to pick up my detention slip before six. I swear I wasn't smoking.",
      q2Label: 'Which classroom?',
      q2Reply: 'Two-oh-four. Back row by the radiator. Wait—is the hallway supposed to smell like chalk?',
      q3Label: 'Who signed your pass?',
      q3Reply: 'Mr. Vance. He writes with that terrible blue pen that leaks everywhere.',
      onApprove: "Thanks! Don't lock the side door yet—no, wait, lock it.",
      onQuarantine: "Wait! Why did you slam that?! I'm a real student!",
      onFlare: '...',
      onIgnore: "Fine! I'll tell Mr. Vance nobody answered!",
    },
    vis_bicycle_boy: {
      greeting: 'Desk guy! Am I late for first bell? The bike stays inside.',
      impatient: 'My knees are cramping. Open the glass!',
      q1Label: 'Get off the bike.',
      q1Reply: "Rules say no running in the hall. I'm pedaling. Technically legal.",
      q2Label: 'Why come at midnight?',
      q2Reply: "Bus driver looked through my seat like I wasn't there. Bike never lies.",
      q3Label: 'Do you know Seat 21?',
      q3Reply: 'Nobody sits there. Every time the bell rings, the desk squeaks anyway.',
      onApprove: 'Sweet! Keep the door warm, desk guy.',
      onQuarantine: 'Hey! You pinched my brake cable!',
      onFlare: 'OW—PURPLE?! MY EYEBROWS!',
      onIgnore: 'Rude!',
    },
    vis_oliver_hayes: {
      greeting: 'Good evening. Attendance check. I am present.',
      impatient: 'Do not leave a student waiting outside.',
      q1Label: 'Where is your barcode?',
      q1Reply: 'Paper fades when you keep it in the basement long enough.',
      q2Label: 'Who is your mother?',
      q2Reply: 'Eleanor Hayes. I know the spelling. I do not recall the pitch of her voice.',
      q3Label: 'Are you still enrolled?',
      q3Reply: 'Every evening since November. Nobody signed me out.',
      onApprove: 'Thank you for letting me back into the roll.',
      onQuarantine: '*Muffled scraping behind the steel shutter.*',
      onFlare: '*High shriek dissolves into violet smoke.*',
      onIgnore: '*Taps the glass twice and melts into dark rain.*',
    },
    vis_ceiling_walker: {
      greeting: 'Sorry—mind the pipes. They built this ceiling way too low for seniors.',
      impatient: 'My neck is killing me bent like this, man.',
      q1Label: 'Why are you hunched?',
      q1Reply: 'Grew nine inches after summer. Coach says I duck under exit signs in my sleep.',
      q2Label: 'Your head moved late.',
      q2Reply: "Inner ear thing. Doc gave me paper forms I haven't read.",
      q3Label: 'Do you belong in 206?',
      q3Reply: 'Second floor, window seat. Nobody else fits back there.',
      onApprove: "Appreciate it. Don't look straight up near the stairwell.",
      onQuarantine: 'Whoa—hey! Easy on my shoulders!',
      onFlare: '...',
      onIgnore: 'Guess basketball practice waits.',
    },
    vis_perfect_visitor: {
      greeting: "Long shift, isn't it? You always look tired under that yellow lamp. Want me to wait?",
      impatient: 'Take your time, Daniel. I like watching you think.',
      q1Label: 'How do you know my name?',
      q1Reply: 'Your badge is pinned crooked on your sweater. Same way you wore it in class.',
      q2Label: 'Show me your pass.',
      q2Reply: "Right here, neatly stamped. Honestly, you're the only one here who still checks properly.",
      q3Label: 'Look at the camera.',
      q3Reply: 'Why? Do I look different in the flash? Everyone hates school photos.',
      onApprove: '*Her smile widens slightly too far as the corridor lights turn red.*',
      onQuarantine: "You took my picture, didn't you?",
      onFlare: '*Smile splits wide in violet strobe smoke.*',
      onIgnore: '*A soft, polite laugh echoes behind empty rain.*',
    },
  },
  debrief: {
    eyebrow: 'ALDERBROOK NO. 14 · PUNCH CARD',
    title: '6:00 AM — SHIFT COMPLETE',
    approvedLabel: 'Approved Verified',
    quarantinedLabel: 'Quarantined Mimics',
    flareLabel: 'UV Banishments',
    casualtyLabel: 'Casualties Recorded',
    missedLabel: 'Slipped Past',
    nextMilestoneNote: 'Night 1 complete. Nights 2–5 & Seat 21 finale arrive in Milestone 2.',
    retryBtn: 'Retry Night 1',
    menuBtn: 'Main Menu',
  },
  gameOver: {
    eyebrow: 'ALDERBROOK NO. 14 · INCIDENT LOG',
    title: 'SHIFT TERMINATED',
    defaultReason: 'CAUGHT BY THE SUBSTITUTE',
    retryBtn: 'Retry Night',
    menuBtn: 'Main Menu',
  },
  toasts: {
    uvEmpty: '0 UV — Check West Utility Crate',
    uvRestocked: '+1 Halcyon UV Cartridge loaded',
    plankPicked: '+1 Wood Plank (hold E on Entry A/B)',
    snarePicked: '+1 Chalk/Salt Snare (hold E on center ring)',
    snareArmed: 'Corridor Snare armed',
    breakerFirst: 'Restore West Utility breaker first',
    micDenied: 'Microphone permission denied — keyboard stealth active.',
    micUnsupported: 'Microphone unsupported — keyboard stealth active.',
    lampRevealed: 'Desk lamp shifted — watch the glass reflection.',
    photoCaptured: 'DSLR snapshot captured.',
    sideDoorUnlocked: 'Booth side door unlocked — sprint to plank Entry A!',
    wrongQuarantine: 'Containment log flagged an irregularity.',
  },
};

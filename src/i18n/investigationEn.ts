/** Bilingual type definition for the Investigation, Archive, Interrogation & Period 1 UI. */

export interface InvestigationLocale {
  readonly prompts: {
    readonly inspectArchiveTerminal: string;
    readonly inspectNotebook: (name: string) => string;
    readonly questionNpc: (name: string, roleLabel: string) => string;
    readonly escapeClassroom: string;
    readonly doorLockedUntilQuarantine: string;
  };
  readonly labels: {
    readonly studentRole: string;
    readonly teacherRole: string;
    readonly caseboardTitle: string;
    readonly tabSuspects: string;
    readonly tabEvidence: string;
    readonly tabPhotos: string;
    readonly classificationVerified: string;
    readonly classificationDisputed: string;
    readonly classificationUnverified: string;
    readonly markTrust: string;
    readonly markSuspicious: string;
    readonly markQuarantine: string;
    readonly quarantineBtn: string;
    readonly quarantineLockedHint: string;
    readonly quarantinedBadge: string;
    readonly closeBtn: string;
    readonly logToCaseboardBtn: string;
    readonly alreadyLoggedBadge: string;
    readonly contradictionsHeader: string;
    readonly noContradictionsYet: string;
    readonly noEvidenceYet: string;
    readonly archiveTitle: string;
    readonly archiveSubtitle: string;
    readonly archiveSearchPlaceholder: string;
    readonly archiveSelectPrompt: string;
    readonly notebookTitle: string;
    readonly interrogationTitle: string;
    readonly questionsLeft: (remaining: number, total: number) => string;
    readonly trustLabel: string;
    readonly demeanorCalm: string;
    readonly demeanorNervous: string;
    readonly demeanorDefensive: string;
    readonly topicPersonal: string;
    readonly topicLesson: string;
    readonly topicPeers: string;
    readonly debriefTitle: string;
    readonly debriefAccuracyCorrect: string;
    readonly debriefAccuracyWrong: string;
    readonly debriefStatsEvidence: string;
    readonly debriefStatsContradictions: string;
    readonly debriefStatsDeductions: string;
    readonly debriefStatsCaught: string;
    readonly debriefReplayBtn: string;
    readonly debriefExploreBtn: string;
    readonly debriefTitleForPeriod: (period: number) => string;
    readonly debriefAdvanceBtn: (nextPeriod: number) => string;
    readonly debriefAccuracyCorrectP2: string;
    readonly debriefAccuracyWrongP2: string;
    readonly debriefAccuracyCorrectP3: string;
    readonly debriefAccuracyWrongP3: string;
    readonly debriefAccuracyCorrectP4: string;
    readonly debriefAccuracyWrongP4: string;
    readonly caseboardTitleForPeriod: (period: number) => string;
    readonly archiveTamperedTag: string;
    readonly unauthorizedPhotoCaption: string;
    readonly confirmedDeductionsHeader: string;
    readonly noLinkedDeductionsYet: string;
    readonly linkInstructions: string;
    readonly linkSelectSecond: (title: string) => string;
    readonly linkCancelBtn: string;
    readonly linkConfirmedBadge: string;
    readonly linkedTag: string;
    readonly linksShortLabel: string;
    readonly caseStrengthThin: string;
    readonly caseStrengthDeveloping: string;
    readonly caseStrengthCompelling: string;
    readonly consequenceHeader: string;
    readonly consequenceContained: string;
    readonly consequenceContainedForPeriod: (period: number) => string;
    readonly consequenceAlienated: (names: string) => string;
    readonly consequenceWitnessAltered: (name: string) => string;
    readonly consequenceUncontained: string;
    readonly profilerHeader: string;
    readonly campaignStatPeriods: string;
    readonly campaignStatDeductions: string;
    readonly campaignStatEvidence: string;
    readonly unauthorizedPhotoP3Caption: string;
    readonly unauthorizedPhotoP4Caption: string;
    readonly unauthorizedPhotoP5Caption: string;
    readonly epilogueBannerDeparture: string;
    readonly epilogueBannerReplacement: string;
    readonly epilogueBannerContinuity: string;
    readonly impersonatorGlitchSuffix: string;
    readonly repeatGlitchPrefix: string;
  };
  readonly toasts: {
    readonly evidenceLogged: (title: string) => string;
    readonly quarantineCorrect: (name: string) => string;
    readonly quarantineWrong: (name: string) => string;
    readonly escapeAlert: string;
    readonly blackoutReset: string;
    readonly dslrSubjectLogged: (name: string, anomalous: boolean) => string;
    readonly deductionConfirmed: (summary: string) => string;
    readonly deductionAlreadyLinked: string;
    readonly deductionCorroborated: (subjectName: string) => string;
    readonly deductionNoLink: string;
    readonly consequenceWitnessShift: (name: string) => string;
    readonly period2Start: string;
    readonly quarantineCorrectP2: (name: string) => string;
    readonly period3Start: string;
    readonly quarantineCorrectP3: (name: string) => string;
    readonly danielPhotoReveal: string;
    readonly period4Start: string;
    readonly quarantineCorrectP4: (name: string) => string;
    readonly danielMemoryReveal: string;
    readonly period5Start: string;
    readonly period5FullHunt: string;
    readonly period5ContinuityRestored: string;
    readonly period1Vanish: string;
    readonly unauthorizedPhotoInjected: string;
    readonly period4DanielPhoto: string;
    readonly period5SelfBehindSelf: string;
    readonly repeatMemoryGlitch: string;
    readonly impersonatorTellToast: string;
  };
  readonly archiveRecords: Readonly<
    Record<
      string,
      {
        readonly code: string;
        readonly name: string;
        readonly homeroom: string;
        readonly status: string;
        readonly familyNote: string;
        readonly historyNote: string;
        readonly attendanceNote: string;
        readonly handednessNote: string;
        readonly evidenceTitle: string;
        readonly evidenceDetail: string;
      }
    >
  >;
  readonly notebooks: Readonly<
    Record<
      string,
      {
        readonly header: string;
        readonly writtenDate: string;
        readonly handObservation: string;
        readonly excerpt: string;
        readonly evidenceTitle: string;
        readonly evidenceDetail: string;
      }
    >
  >;
  readonly interrogations: Readonly<
    Record<
      string,
      {
        readonly intro: string;
        readonly refusedReply: string;
        readonly topics: {
          readonly personal: {
            readonly question: string;
            readonly reply: string;
            readonly evidenceTitle: string;
            readonly evidenceDetail: string;
          };
          readonly lesson: {
            readonly question: string;
            readonly reply: string;
            readonly evidenceTitle: string;
            readonly evidenceDetail: string;
          };
          readonly peers: {
            readonly question: string;
            readonly reply: string;
            readonly evidenceTitle: string;
            readonly evidenceDetail: string;
          };
        };
      }
    >
  >;
  readonly dslrEvidence: {
    readonly oliverTitle: string;
    readonly oliverDetail: string;
    readonly samTitle: string;
    readonly samDetail: string;
    readonly brennanTitle: string;
    readonly brennanDetail: string;
    readonly danielDoubleTitle: string;
    readonly danielDoubleDetail: string;
    readonly genericTitle: (name: string) => string;
    readonly genericDetail: (name: string) => string;
  };
  readonly contradictions: Readonly<Record<string, string>>;
  readonly alteredWitness: {
    readonly title: (name: string) => string;
    readonly detail: (name: string, targetName: string) => string;
  };
  readonly profilerObservations: Readonly<
    Record<'corrupt_dslr' | 'tamper_archive' | 'impersonate_witness' | 'rewrite_notebook', string>
  >;
  readonly masterRegisterP5: {
    readonly actDestroy: string;
    readonly actRestoreReady: string;
    readonly actRestoreLocked: string;
    readonly actComplete: string;
  };
  readonly campaignEndings: Readonly<
    Record<
      'DEPARTURE' | 'REPLACEMENT' | 'CONTINUITY',
      {
        readonly title: string;
        readonly subtitle: string;
        readonly epilogue: string;
        readonly cleanNote: string;
        readonly scarredNote: string;
        readonly badgeLine: string;
      }
    >
  >;
}

export const INVESTIGATION_EN: InvestigationLocale = {
  prompts: {
    inspectArchiveTerminal: 'Use Faculty Archive Terminal',
    inspectNotebook: (name) => `Inspect ${name}'s Notebook`,
    questionNpc: (name, roleLabel) => `Question ${name} (${roleLabel})`,
    escapeClassroom: 'ESCAPE — Flee to Main Corridor!',
    doorLockedUntilQuarantine: 'Complete your Classroom 204 identity review & Quarantine vote [Tab] first.',
  },
  labels: {
    studentRole: 'Student',
    teacherRole: 'Teacher',
    caseboardTitle: 'HALCYON CASEBOARD — PERIOD 1 (ROOM 204)',
    tabSuspects: 'Suspects & Quarantine',
    tabEvidence: 'Evidence & Contradictions',
    tabPhotos: 'DSLR Photo Roll',
    classificationVerified: 'VERIFIED',
    classificationDisputed: 'DISPUTED',
    classificationUnverified: 'UNVERIFIED',
    markTrust: 'Trust',
    markSuspicious: 'Suspicious',
    markQuarantine: 'Target Quarantine',
    quarantineBtn: 'Submit Quarantine Order',
    quarantineLockedHint: 'Collect at least 2 pieces of evidence before issuing a Quarantine Order.',
    quarantinedBadge: 'QUARANTINED',
    closeBtn: 'Close [Esc]',
    logToCaseboardBtn: 'Record to Caseboard',
    alreadyLoggedBadge: 'Logged in Caseboard',
    contradictionsHeader: 'DETECTED CONTRADICTIONS',
    noContradictionsYet: 'No direct contradictions linked yet. Cross-check Archive files, notebooks, and interrogations.',
    noEvidenceYet: 'No evidence recorded yet. Inspect notebooks, question suspects, query the CRT Archive, or shoot with the DSLR.',
    archiveTitle: 'ALDERBROOK MUNICIPAL SCHOOL NO. 14 — FACULTY ARCHIVE v1.94',
    archiveSubtitle: 'CONTINUITY PROJECT IDENTITY REGISTRY · TERMINAL NODE 204',
    archiveSearchPlaceholder: 'Filter by name or ID (e.g. Hayes, AB-204-06, 1994)...',
    archiveSelectPrompt: 'Select an enrollment dossier on the left to inspect verified 1994 history.',
    notebookTitle: 'DESK NOTEBOOK INSPECTION',
    interrogationTitle: 'FIELD INTERROGATION',
    questionsLeft: (remaining, total) => `Questions Remaining: ${remaining}/${total}`,
    trustLabel: 'Cooperation',
    demeanorCalm: 'Composed',
    demeanorNervous: 'Uneasy',
    demeanorDefensive: 'Guarded',
    topicPersonal: 'Personal & Family',
    topicLesson: 'Current Lesson & Dates',
    topicPeers: 'Classmates & Yesterday',
    debriefTitle: 'PERIOD 1 COMPLETE — SOMETHING IS WRONG',
    debriefAccuracyCorrect: 'VERDICT CONFIRMED: Seat 1 held an active identity anomaly.',
    debriefAccuracyWrong: 'VERDICT COMPROMISED: An innocent occupant was removed while the mimic watched.',
    debriefStatsEvidence: 'Evidence Recorded',
    debriefStatsContradictions: 'Contradictions Found',
    debriefStatsDeductions: 'Linked Deductions',
    debriefStatsCaught: 'Blackout Resets',
    debriefReplayBtn: 'Replay Period 1',
    debriefExploreBtn: 'Continue School Shift',
    debriefTitleForPeriod: (period) =>
      period === 5
        ? 'PERIOD 5 COMPLETE — THE LAST ATTENDANCE'
        : period === 4
          ? 'PERIOD 4 COMPLETE — THE SCHOOL REMEMBERS'
          : period === 3
            ? 'PERIOD 3 COMPLETE — THE CONTINUITY PROJECT'
            : period === 2
              ? 'PERIOD 2 COMPLETE — NOBODY REMEMBERS'
              : 'PERIOD 1 COMPLETE — SOMETHING IS WRONG',
    debriefAdvanceBtn: (nextPeriod) =>
      nextPeriod === 5
        ? 'PROCEED TO PERIOD 5 — THE LAST ATTENDANCE'
        : nextPeriod === 4
          ? 'PROCEED TO PERIOD 4 — THE SCHOOL REMEMBERS'
          : nextPeriod === 3
            ? 'Advance to Period 3: The Continuity Project'
            : `Advance to Period ${nextPeriod}: Nobody Remembers`,
    debriefAccuracyCorrectP2:
      'VERDICT CONFIRMED: Room 205 Seat 2 held the duplicated anomaly across both rosters.',
    debriefAccuracyWrongP2:
      'VERDICT COMPROMISED: You isolated an enrolled witness while Samuel Ortiz walked out smiling.',
    debriefAccuracyCorrectP3:
      'VERDICT CONFIRMED: Dr. Victor Brennan was operating as an active staff replacement inside the Continuity archive.',
    debriefAccuracyWrongP3:
      'VERDICT COMPROMISED: You quarantined loyal Alderbrook staff while Dr. Brennan locked the 1994 darkroom.',
    debriefAccuracyCorrectP4:
      'VERDICT CONFIRMED: Seat 21 held the Substitute’s unfinished copy of Daniel Vance.',
    debriefAccuracyWrongP4:
      'VERDICT COMPROMISED: You sacrificed a surviving 1994 classmate while your double claimed Seat 21.',
    caseboardTitleForPeriod: (period) =>
      period === 5
        ? 'CASEBOARD — PERIOD 5 (THE ATTENDANCE HALL)'
        : period === 4
          ? 'CASEBOARD — PERIOD 4 (UNNUMBERED WING)'
          : period === 3
            ? 'HALCYON CASEBOARD — PERIOD 3 (FACULTY OFFICE & ARCHIVE)'
            : period === 2
              ? 'HALCYON CASEBOARD — PERIOD 2 (ROOMS 205 & 206)'
              : 'HALCYON CASEBOARD — PERIOD 1 (ROOM 204)',
    archiveTamperedTag: '[RECORD ALTERED?]',
    unauthorizedPhotoCaption: 'Unauthorized Frame — Timestamp 1994-11-14 (You never pressed the shutter)',
    confirmedDeductionsHeader: 'CONFIRMED DEDUCTIONS',
    noLinkedDeductionsYet: 'No linked deductions yet. Select any two contradicting clues below to establish formal proof.',
    linkInstructions: 'CROSS-EXAMINATION: Click one evidence slip below, then click a second slip to link a contradiction.',
    linkSelectSecond: (title) => `PINNED CLUE: "${title}" — click a second clue to test for a contradiction.`,
    linkCancelBtn: 'Cancel Pin',
    linkConfirmedBadge: 'CONFIRMED',
    linkedTag: 'LINKED PROOF',
    linksShortLabel: 'Links',
    caseStrengthThin: 'Case: Thin',
    caseStrengthDeveloping: 'Case: Developing',
    caseStrengthCompelling: 'Case: Compelling',
    consequenceHeader: 'CONSEQUENCE FALLOUT',
    consequenceContained:
      'Seat 1 went cold and silent. Survivors relax slightly—yet nobody can recall why Oliver’s desk still holds a warm pencil.',
    consequenceContainedForPeriod: (period) =>
      period === 5
        ? 'The final bell stilled inside the Attendance Hall. Twenty-one desks stand in silence beneath the chalk ceiling.'
        : period === 4
          ? 'The 21st desk collapsed into gray chalk ash. Your wrist scar throbs—the hallway now opens toward the final Attendance Hall.'
          : period === 3
            ? 'The Faculty desk fell silent behind the breaker box. On its blotter, Daniel’s 1994 intake photograph lies paper-clipped atop tonight’s staff list.'
            : period === 2
              ? 'Room 205 Seat 2 emptied into dust. Both attendance rosters snapped back to nineteen names—minus the boy who never returned from October.'
              : 'Seat 1 went cold and silent. Survivors relax slightly—yet nobody can recall why Oliver’s desk still holds a warm pencil.',
    consequenceAlienated: (names) => `Witnesses Refusing Cooperation: ${names}.`,
    consequenceWitnessAltered: (name) =>
      `${name} quietly altered their earlier statement in the log after the wrong removal.`,
    consequenceUncontained:
      'Uncontained Mimicry: An unseen presence slipped across the roster during the panic.',
    profilerHeader: 'HALCYON / BEHAVIORAL OBSERVATION',
    campaignStatPeriods: 'Periods Contained',
    campaignStatDeductions: 'Confirmed Deductions',
    campaignStatEvidence: 'Total Evidence',
    unauthorizedPhotoP3Caption: 'Unauthorized Frame — Faculty Window at Rainstorm (You never pressed the shutter)',
    unauthorizedPhotoP4Caption: 'Unauthorized Frame — Figure in Your Coat Over Seat 21 (1994-11-14)',
    unauthorizedPhotoP5Caption: 'FINAL FRAME — Look Closer: Both Figures in the Attendance Hall Are You',
    epilogueBannerDeparture: '03:18 · BACK AT YOUR APARTMENT — Something white sticks to your fingers beside the keys…',
    epilogueBannerReplacement: 'FINAL BELL · ALDERBROOK NO. 14 — Seat 21 is occupied. Tomorrow’s investigator is already driving.',
    epilogueBannerContinuity: '21:14 · RAIN AT YOUR KITCHEN WINDOW — No SMS arrives. Only the 1994 register lies closed on your desk.',
    impersonatorGlitchSuffix: ' — "…wait. Wasn’t your damp coat already hanging over Seat 21 yesterday?"',
    repeatGlitchPrefix: '[Notice: Exact same phrasing—yet the date they remember just shifted to October 1994.]',
  },
  toasts: {
    evidenceLogged: (title) => `Logged to Caseboard: ${title}`,
    quarantineCorrect: (name) =>
      `${name} vanished from the desk. Maya whispers: "Wait… Seat 1 has been empty since November…"`,
    quarantineWrong: (name) =>
      `${name} was taken behind the archive glass. The others pull back in fear—trust is broken.`,
    escapeAlert: 'LIGHTING FAILURE — Something is standing by the blackboard! Reach the exit door!',
    blackoutReset: 'BLACKOUT RESET — Your evidence remains, though an extra frame appeared in your camera.',
    dslrSubjectLogged: (name, anomalous) =>
      anomalous
        ? `DSLR Anomaly Logged: Extra silhouette captured behind ${name}!`
        : `DSLR Identity Shot Logged: ${name}`,
    deductionConfirmed: (summary) => `Contradiction Linked: ${summary}`,
    deductionAlreadyLinked: 'That contradiction is already pinned to your Caseboard.',
    deductionCorroborated: (subjectName) =>
      `Same subject (${subjectName}), but these two notes align rather than contradict each other.`,
    deductionNoLink: 'No verified conflict between those two records.',
    consequenceWitnessShift: (name) => `${name} revised their testimony in the register after the fallout.`,
    period2Start:
      'PERIOD 2: NOBODY REMEMBERS — Inspect Classrooms 205 & 206 for duplicated records and conflicting alibis.',
    quarantineCorrectP2: (name) =>
      `${name} dissolved into static behind the chalk rail. Mr. Hale whispers: "Wait… Ortiz transferred out in October…"`,
    period3Start:
      'PERIOD 3: THE CONTINUITY PROJECT — Enter the Faculty Office to examine Continuity dossiers and restricted 1994 photographs.',
    quarantineCorrectP3: (name) =>
      `${name} stepped backward into the darkroom haze. Eleanor Grant whispers: "Wait… the faculty aren’t exempt either…"`,
    danielPhotoReveal:
      'REVELATION: The 1994 courtyard contact sheet shows YOUR face—captured inside Alderbrook years before Halcyon assigned you.',
    period4Start:
      'PERIOD 4: THE SCHOOL REMEMBERS — An unnumbered Wing-4 homeroom has opened around a 21st desk bearing your own surname.',
    quarantineCorrectP4: (name) =>
      `${name} dissolved across Seat 21 like overexposed film. Clara whispers: "Don’t answer when the final bell calls Mercer…"`,
    danielMemoryReveal:
      'MEMORY BREACH: Halcyon Charter #94-21 confirms you were never hired—the contract was forged to return Cohort #21 to Alderbrook.',
    period5Start:
      'PERIOD 5: THE LAST ATTENDANCE — Lockdown engaged. Resolve the original 1994 Master Register inside the Attendance Hall.',
    period5FullHunt:
      'FULL LOCKDOWN — The Master Register tears beneath your pen! The Substitute is hunting the Hall—reach the North-East Exit!',
    period5ContinuityRestored:
      'IDENTITY RESTORED — All twenty-one names freeze across 1994 ink. Step toward the North-East Exit Door.',
    period1Vanish:
      'Hannah Park’s desk is empty—when you glance at the others, no one remembers anyone ever sitting in Seat 6.',
    unauthorizedPhotoInjected:
      'CAMERA ROLL ANOMALY — An unauthorized photograph you never took just appeared in Field Photos [Tab].',
    period4DanielPhoto:
      'CAMERA ROLL ANOMALY — A new frame shows someone wearing YOUR coat standing directly behind Seat 21.',
    period5SelfBehindSelf:
      'DSLR REVELATION — Check Photos [Tab]: the shadow behind Daniel in the Attendance Hall is Daniel himself.',
    repeatMemoryGlitch:
      'Their opening sentence repeated word-for-word—yet the date in their memory just changed.',
    impersonatorTellToast:
      'WAIT — Their voice cadence just slipped into rehearsal.',
  },
  archiveRecords: {
    stu_204_oliver: {
      code: 'AB-204-06',
      name: 'Oliver Hayes',
      homeroom: 'Room 204 — Seat 1',
      status: 'ENROLLED (LAST ATTENDED: NOV 13)',
      familyNote: 'Mother: Eleanor Hayes — Deceased March 1994 (St. Jude Ward).',
      historyNote: 'Transferred October 1992. Lifelong left-handed writer per infirmary chart.',
      attendanceNote: 'ABSENT yesterday (Nov 13) — signed out by faculty attendance log.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive AB-204-06: Oliver Hayes Dossier',
      evidenceDetail:
        'Left-handed. Marked ABSENT yesterday (Nov 13). Mother Eleanor Hayes deceased March 1994.',
    },
    stu_204_maya: {
      code: 'AB-204-01',
      name: 'Maya Alvarez',
      homeroom: 'Room 204 — Seat 2',
      status: 'ENROLLED — ACTIVE',
      familyNote: 'Mother: Sofia Alvarez (Phone on file).',
      historyNote: 'Debate club co-captain; close friends with Evelyn Chen.',
      attendanceNote: 'Present Nov 10–13 without interruption.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-204-01: Maya Alvarez Dossier',
      evidenceDetail: 'Confirmed continuous attendance Nov 10–13. Right-handed. No record gaps.',
    },
    stu_204_thomas: {
      code: 'AB-204-02',
      name: 'Thomas Bennett',
      homeroom: 'Room 204 — Seat 3',
      status: 'ENROLLED — ACTIVE',
      familyNote: 'Father: Howard Bennett (Municipal Maintenance).',
      historyNote: 'Often disciplined for sketching birds in math margin.',
      attendanceNote: 'Present Nov 13; sent to nurse briefly for nosebleed.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-204-02: Thomas Bennett Dossier',
      evidenceDetail: 'Verified enrollment. Absent 15 minutes yesterday at nurse office; right-handed.',
    },
    stu_204_evelyn: {
      code: 'AB-204-03',
      name: 'Evelyn Chen',
      homeroom: 'Room 204 — Seat 4',
      status: 'ENROLLED — MONITOR',
      familyNote: 'Parents: Dr. Lin & Grace Chen.',
      historyNote: 'Assigned classroom attendance runner for Mr. Vance.',
      attendanceNote: 'Present Nov 13; signed daily chalk count.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive AB-204-03: Evelyn Chen Dossier',
      evidenceDetail: 'Class monitor. Left-handed. Signed yesterday’s register beside Mr. Vance.',
    },
    stu_204_caleb: {
      code: 'AB-204-04',
      name: 'Caleb Dawson',
      homeroom: 'Room 204 — Seat 5',
      status: 'ENROLLED — PROBATION',
      familyNote: 'Guardian: Aunt Ruth Dawson.',
      historyNote: 'Two tardy citations last week; hostile toward district auditors.',
      attendanceNote: 'Present Nov 13 (detention stay until 16:30).',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-204-04: Caleb Dawson Dossier',
      evidenceDetail: 'On tardy probation, but physically accounted for in detention until 16:30 Nov 13.',
    },
    stu_204_hannah: {
      code: 'AB-204-05',
      name: 'Hannah Ellis',
      homeroom: 'Room 204 — Seat 6',
      status: 'ENROLLED — ACTIVE',
      familyNote: 'Mother: Clara Ellis.',
      historyNote: 'Art prize nominee; quietly observant during silent periods.',
      attendanceNote: 'Present Nov 13.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive AB-204-05: Hannah Ellis Dossier',
      evidenceDetail: 'Left-handed art student; clean 1994 enrollment and yesterday attendance.',
    },
    tch_204_vance: {
      code: 'FAC-204-01',
      name: 'Arthur Vance',
      homeroom: 'Faculty — Civics & History',
      status: 'TENURED STAFF',
      familyNote: 'Emergency contact: Alderbrook Annex.',
      historyNote: 'Filed partial Continuity Project dissent memo in October 1994.',
      attendanceNote: 'Signed all Room 204 sheets Nov 13; flagged Seat 1 empty.',
      handednessNote: 'Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive FAC-204-01: Arthur Vance',
      evidenceDetail: 'Tenured teacher. Logged Oliver Hayes as ABSENT on Nov 13 attendance sheet.',
    },
    emp_1994_daniel: {
      code: 'CONT-1994-21',
      name: 'Mercer, Daniel [REDACTED]',
      homeroom: 'COHORT #21 — ARCHIVE SEALED',
      status: 'CONTINUITY TRANSFER / RE-SUMMONED',
      familyNote: 'Parent line overwritten by Halcyon Intake Directive.',
      historyNote: 'Original seat vacated Nov 14, 1994. Identity re-indexed for Period 1–5.',
      attendanceNote: 'PRESENT — AWAITING COUNTER-SIGNATURE.',
      handednessNote: 'Subject status: DO NOT DISMISS.',
      evidenceTitle: 'Sealed Continuity Entry: Daniel Mercer',
      evidenceDetail:
        'A 1994 Continuity Cohort #21 entry bears Daniel Mercer’s own name—stamped "DO NOT DISMISS".',
    },
    stu_205_nora: {
      code: 'AB-205-01',
      name: 'Nora Lind',
      homeroom: 'Room 205 — Seat 1',
      status: 'ENROLLED — ACTIVE',
      familyNote: 'Mother: Helen Lind (District Librarian).',
      historyNote: 'Varsity yearbook photographer; rarely misses observation seminar.',
      attendanceNote: 'Present Nov 13 & Nov 14 in Room 205.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-205-01: Nora Lind Dossier',
      evidenceDetail: 'Confirmed active student in Room 205. Clean 1994 enrollment.',
    },
    stu_205_sam: {
      code: 'AB-205-02',
      name: 'Samuel Ortiz',
      homeroom: 'Room 205 — Seat 2',
      status: 'ENROLLED — ACTIVE (SEMINAR)',
      familyNote: 'Uncle: Ray Ortiz (County Clerk).',
      historyNote: 'Signed onto Room 205 Civics seminar on Nov 12, 1994.',
      attendanceNote: 'Marked PRESENT 15:00–16:15 in Room 205 yesterday.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-205-02: Samuel Ortiz (Room 205)',
      evidenceDetail: 'Active enrollment sheet places Samuel Ortiz in Room 205 from 15:00–16:15.',
    },
    dup_206_sam: {
      code: 'DUP-206-02',
      name: 'Samuel Ortiz [DUPLICATE ENTRY]',
      homeroom: 'Room 206 — TRANSFERRED / DECEASED LOG',
      status: 'FLAGGED DUPLICATE · OCT 1994 TRANSFER',
      familyNote: 'Emergency line disconnected Oct 19, 1994.',
      historyNote: 'Original Room 206 cohort closed Oct 1994—yet re-enrolled under identical ID suffix Nov 12.',
      attendanceNote: 'CONFLICT: Room 206 ledger also lists Ortiz S. seated during yesterday’s 15:00 exam.',
      handednessNote: 'Clerk stamp: VERIFY WHICH FILE IS REAL.',
      evidenceTitle: 'Duplicate Record DUP-206-02: Samuel Ortiz',
      evidenceDetail:
        'Contradictory 1994 file shows Samuel Ortiz officially transferred out of Room 206 in Oct 1994, yet still marked present in 206.',
    },
    stu_205_claire: {
      code: 'AB-205-03',
      name: 'Claire Sato',
      homeroom: 'Room 205 — Seat 3',
      status: 'ENROLLED — ACTIVE',
      familyNote: 'Father: Kenji Sato (Municipal Architect).',
      historyNote: 'Keeps meticulous shorthand journals of school announcements.',
      attendanceNote: 'Present Nov 13 in Room 205.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive AB-205-03: Claire Sato Dossier',
      evidenceDetail: 'Left-handed student in Room 205; reliable witness with dated shorthand logs.',
    },
    tch_205_hale: {
      code: 'FAC-205-01',
      name: 'Martin Hale',
      homeroom: 'Faculty — Room 205 Seminar Lead',
      status: 'TENURED STAFF',
      familyNote: 'Next of kin: Margaret Hale.',
      historyNote: 'Assigned extra continuity monitoring over Ortiz & Lind in Oct 1994.',
      attendanceNote: 'Signed both Room 205 seminar sheets this week without flagging duplicates.',
      handednessNote: 'Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive FAC-205-01: Martin Hale',
      evidenceDetail: 'Room 205 instructor; Quietly approved duplicate enrollment sheets without reporting.',
    },
    stu_206_lucas: {
      code: 'AB-206-01',
      name: 'Lucas Vance',
      homeroom: 'Room 206 — Seat 1',
      status: 'ENROLLED — EXAM COHORT',
      familyNote: 'Uncle: Arthur Vance (Faculty Room 204).',
      historyNote: 'Transferred to Exam Section 206 after requesting quieter lighting.',
      attendanceNote: 'Present Nov 13 in Room 206.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-206-01: Lucas Vance Dossier',
      evidenceDetail: 'Nephew of Arthur Vance. Cleanly enrolled in Room 206.',
    },
    stu_206_iris: {
      code: 'AB-206-02',
      name: 'Iris Kowalski',
      homeroom: 'Room 206 — Seat 2',
      status: 'ENROLLED — EXAM COHORT',
      familyNote: 'Mother: Mara Kowalski.',
      historyNote: 'Sits beside exam aisle; strong recall for exam seating arrangements.',
      attendanceNote: 'Present Nov 13 in Room 206.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive AB-206-02: Iris Kowalski Dossier',
      evidenceDetail: 'Verified Room 206 exam student; clean record.',
    },
    stu_206_devon: {
      code: 'AB-206-03',
      name: 'Devon Brooks',
      homeroom: 'Room 206 — Seat 3',
      status: 'ENROLLED — EXAM COHORT',
      familyNote: 'Mother: Paula Brooks.',
      historyNote: 'Preserves old school newspaper clippings inside math binders.',
      attendanceNote: 'Present Nov 13 in Room 206.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive AB-206-03: Devon Brooks Dossier',
      evidenceDetail: 'Left-handed student in Room 206; collects dated 1994 bulletins.',
    },
    tch_301_brennan: {
      code: 'FAC-301-01',
      name: 'Dr. Victor Brennan',
      homeroom: 'Faculty — Continuity Program Chair',
      status: 'PROJECT DIRECTOR · ACTIVE',
      familyNote: 'District liaison attached to Halcyon Pre-Demolition Survey.',
      historyNote: 'Signed initial Continuity Project charter in Sept 1994; documented left-handed on original badge.',
      attendanceNote: 'Logged nightly midnight access to Faculty Boiler & Restricted Darkroom.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED (Orig. 1994 Card)',
      evidenceTitle: 'Archive FAC-301-01: Dr. Victor Brennan',
      evidenceDetail: 'Continuity Project director; originally left-handed per 1994 faculty badge.',
    },
    photo_1994_daniel: {
      code: 'CONT-IMG-94',
      name: '1994 Courtyard Contact Sheet #11',
      homeroom: 'RESTRICTED DARKROOM · NOV 12, 1994',
      status: 'PRE-ARRIVAL ANOMALY · UNINDEXED',
      familyNote: 'Photographer stamped on verso: Brennan, V. / Alderbrook Annex.',
      historyNote: 'Archival negative developed Nov 12, 1994—two days before the school officially closed.',
      attendanceNote: 'SUBJECT IN FRAME: Daniel Mercer (carrying an identical 35mm inspection camera beside Seat 21 checklist).',
      handednessNote: 'STAMP: DO NOT RE-EXPOSE · COHORT #21 CANDIDATE',
      evidenceTitle: 'Restricted Photo CONT-IMG-94: Daniel in 1994',
      evidenceDetail:
        'A 1994 contact sheet developed two days before closure shows Daniel Mercer standing beside Dr. Brennan’s ledger.',
    },
    stf_301_grant: {
      code: 'FAC-301-02',
      name: 'Eleanor Grant',
      homeroom: 'Faculty — Archive Registrar',
      status: 'TENURED CLERK · ACTIVE',
      familyNote: 'Sister: Margaret Grant.',
      historyNote: 'Cataloged every 1994 intake portrait before records were sealed.',
      attendanceNote: 'Worked late shift; noticed missing negative sleeves this week.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive FAC-301-02: Eleanor Grant',
      evidenceDetail: 'Verified archive registrar; maintained locked negative drawers since 1994.',
    },
    stf_301_keller: {
      code: 'FAC-301-03',
      name: 'Raymond Keller',
      homeroom: 'Faculty — Maintenance & Custodian',
      status: 'FACILITY STAFF · ACTIVE',
      familyNote: 'Son: Thomas Keller.',
      historyNote: 'Keeps mechanical logbooks of boiler tunnel badge swipes.',
      attendanceNote: 'Logged midnight darkroom key access requiring District Security Card #301.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive FAC-301-03: Raymond Keller',
      evidenceDetail: 'Night custodian with physical logbooks tracking who unlocks the darkroom.',
    },
    stf_301_wade: {
      code: 'FAC-301-04',
      name: 'Miriam Wade',
      homeroom: 'Faculty — School Nurse & Records',
      status: 'MEDICAL STAFF · ACTIVE',
      familyNote: 'Emergency contact: Alderbrook Clinic.',
      historyNote: 'Recorded handedness and memory-baseline interviews for Continuity participants.',
      attendanceNote: 'Present throughout Nov 13–14, 1994.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive FAC-301-04: Miriam Wade',
      evidenceDetail: 'School nurse who kept baseline handedness & clinical observation charts.',
    },
    stf_301_cross: {
      code: 'FAC-301-05',
      name: 'Julian Cross',
      homeroom: 'Faculty — Halcyon Junior Analyst',
      status: 'TEMP LIAISON · PROBATION',
      familyNote: 'Assigned by Halcyon Regional Desk.',
      historyNote: 'Authorized Dr. Brennan’s request to summon one final heritage surveyor at night.',
      attendanceNote: 'Arrived with pre-typed intake order naming Daniel Mercer.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive FAC-301-05: Julian Cross',
      evidenceDetail: 'Halcyon analyst who countersigned Daniel Mercer’s evening demolition dispatch.',
    },
    dop_401_daniel: {
      code: 'MEM-401-21',
      name: 'Daniel Vance (Seat 21)',
      homeroom: 'Wing-4 — Unnumbered Seat 21',
      status: 'PROVISIONAL RECONSTRUCTION · PENDING ROLL CALL',
      familyNote: 'Sister listed as Clara Vance; left-hand radiator scar recorded in 1994 triage.',
      historyNote: 'Desk appeared in aisle #21 tonight writing with a stiff right hand.',
      attendanceNote: 'Present at Seat 21 while external demolition records list Daniel Mercer en route.',
      handednessNote: 'Original Intake Hand: LEFT-HANDED (Current Subject: RIGHT-HANDED)',
      evidenceTitle: 'Archive MEM-401-21: Seat 21 Reconstruction',
      evidenceDetail: 'Cohort #21 ledger shows an incomplete copy of Daniel Vance occupying Seat 21.',
    },
    halcyon_contract_daniel: {
      code: 'HLC-94-21',
      name: 'Halcyon Summons Charter #21',
      homeroom: 'Wing-4 — Clearance Cipher Dispatch',
      status: 'CLASSIFIED DISPATCH · COUNTERSIGNED 1994',
      familyNote: 'Ward transfer authorization signed jointly by Halcyon Desk and Jonah Mercer.',
      historyNote: 'Contract drafted with blank date field so Daniel could be summoned on any anniversary evening.',
      attendanceNote: 'Clause 4: "Return Subject #21 alone after dusk to complete the twenty-first roll entry."',
      handednessNote: 'Authentication Cipher: COHORT-21-LEFT',
      evidenceTitle: 'Charter HLC-94-21: Halcyon Was Built to Return Daniel',
      evidenceDetail: 'Sealed charter proves Halcyon’s night photography job was staged to lure Cohort #21 back.',
    },
    mem_401_clara: {
      code: 'MEM-401-02',
      name: 'Clara Vance',
      homeroom: 'Wing-4 — Row 2',
      status: 'COHORT #2 · 1994 EVACUEE',
      familyNote: 'Brother: Daniel Vance (lost contact during November 14 stair crush).',
      historyNote: 'Kept a polaroid of Daniel’s left-wrist boiler scar tucked inside her geometry binder.',
      attendanceNote: 'Present during tonight’s temporal reconstruction inside Wing-4.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive MEM-401-02: Clara Vance',
      evidenceDetail: 'Clara remembers Daniel escaping out the service stair before the blackout.',
    },
    mem_401_arthur: {
      code: 'MEM-401-03',
      name: 'Arthur Pendelton',
      homeroom: 'Wing-4 — Row 1',
      status: 'COHORT #3 · CLASS MONITOR',
      familyNote: 'Father: Thomas Pendelton.',
      historyNote: 'Sat beside Seat 21 throughout autumn 1994; documented every desk relocation.',
      attendanceNote: 'Refused to sign the revised 21-desk chart in November 1994.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive MEM-401-03: Arthur Pendelton',
      evidenceDetail: 'Class monitor whose seating maps track the twenty-first desk appearing overnight.',
    },
    mem_401_elena: {
      code: 'MEM-401-04',
      name: 'Nurse Elena Ross',
      homeroom: 'Wing-4 — Triage Observer',
      status: '1994 INFIRMARY WITNESS',
      familyNote: 'Sister: Nurse Miriam Wade.',
      historyNote: 'Stitched Daniel Vance’s left wrist burn on Nov 12, 1994 and archived the dressing.',
      attendanceNote: 'Treated evacuees before Wing-4 vanished from architectural blueprints.',
      handednessNote: 'Recorded Dominant Hand: LEFT-HANDED',
      evidenceTitle: 'Archive MEM-401-04: Nurse Elena Ross',
      evidenceDetail: 'Infirmary nurse who treated Daniel’s left-hand boiler scar days before the shutdown.',
    },
    tch_401_mercer: {
      code: 'MEM-401-01',
      name: 'Principal Jonah Mercer',
      homeroom: 'Wing-4 — Chalkboard Podium',
      status: 'PROVISIONAL CUSTODIAN · 1994',
      familyNote: 'Signed guardianship custody papers for displaced Ward #21 pupil Daniel.',
      historyNote: 'Co-signed Halcyon Charter #94-21 on condition that Daniel’s name be scrubbed from public ledgers.',
      attendanceNote: 'Guards the Chalkboard register whenever Wing-4 reconstructs November 14.',
      handednessNote: 'Recorded Dominant Hand: RIGHT-HANDED',
      evidenceTitle: 'Archive MEM-401-01: Principal Jonah Mercer',
      evidenceDetail: 'Principal Mercer concealed Cohort #21 records to protect Daniel after 1994.',
    },
  },
  notebooks: {
    stu_204_oliver: {
      header: 'Notebook — Oliver Hayes (Seat 1)',
      writtenDate: 'Header Date: NOVEMBER 14, 2026',
      handObservation: 'Pen Angle: Heavy RIGHT-HANDED slant — pencil gripped in right hand.',
      excerpt:
        'Page 14: "Civics review — Nobody leaves until everyone is present. Nobody leaves until everyone is present." (Repeated 19 lines down the margin.)',
      evidenceTitle: 'Notebook Anomaly: Oliver Writes Right-Handed & Future Dates',
      evidenceDetail:
        'Oliver is actively writing with his RIGHT hand; date reads "Nov 14, 2026" and repeats "Nobody leaves until everyone is present."',
    },
    stu_204_maya: {
      header: 'Notebook — Maya Alvarez (Seat 2)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Neat right-handed script.',
      excerpt:
        'Page 14: Clean notes on municipal charters, plus a tiny pencil note: "Ask Evie why Oliver did not answer to Olly at lunch."',
      evidenceTitle: 'Maya’s Notebook Margin',
      evidenceDetail: 'Normal 1994 notes; scribbled aside mentions Oliver did not recognize his nickname today.',
    },
    stu_204_thomas: {
      header: 'Notebook — Thomas Bennett (Seat 3)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Messy right-handed print.',
      excerpt:
        'Half-finished civics summary covered in crow doodles and "4:15 PM bell STILL BROKEN?" scratched into the corner.',
      evidenceTitle: 'Thomas’s Notebook',
      evidenceDetail: 'Sloppy doodles and complaints about a broken school bell; matches verified 1994 records.',
    },
    stu_204_evelyn: {
      header: 'Notebook — Evelyn Chen (Seat 4)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Crisp left-handed cursive.',
      excerpt:
        'Monitor checklist inside cover: "Nov 13 chalk: 3 boxes. Absence: Oliver H. (Seat 1). Strange smell near radiators."',
      evidenceTitle: 'Monitor Checklist (Evelyn)',
      evidenceDetail: 'Evelyn’s monitor sheet explicitly lists "Oliver H." as ABSENT on November 13.',
    },
    stu_204_caleb: {
      header: 'Notebook — Caleb Dawson (Seat 5)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Heavy right-handed scrawl.',
      excerpt:
        'Mostly blank pages except: "Stop staring at the new guy with the camera. Detention till 16:30 again."',
      evidenceTitle: 'Caleb’s Notebook',
      evidenceDetail: 'Hostile remarks about Halcyon auditors; detention note matches archive timestamp.',
    },
    stu_204_hannah: {
      header: 'Notebook — Hannah Ellis (Seat 6)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Delicate left-handed strokes.',
      excerpt:
        'Charcoal sketch filling the center spread: an unusually tall figure in a dark coat standing by the blackboard, mouth stretched open.',
      evidenceTitle: 'Hannah’s Charcoal Sketch',
      evidenceDetail:
        'Hannah drew a tall faceless teacher-like figure in an open coat beside the chalkboard.',
    },
    stu_205_nora: {
      header: 'Notebook — Nora Lind (Room 205 · Seat 1)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Steady right-handed cursive.',
      excerpt:
        'Margin note beside seminar outline: "Sam borrowed my red pen at 15:20 right here in 205—why does Iris swear he was taking the 206 quiz then?"',
      evidenceTitle: 'Nora’s Notebook: Room 205 Time Log',
      evidenceDetail: 'Nora documented lending Sam a pen in Room 205 at 15:20 yesterday.',
    },
    stu_205_sam: {
      header: 'Notebook — Samuel Ortiz (Room 205 · Seat 2)',
      writtenDate: 'Header Date: OCTOBER 19 / NOVEMBER 14, 1994',
      handObservation: 'Pen Angle: Mechanical copycat spacing—every page repeats word-for-word.',
      excerpt:
        '"The third bell means seminar is dismissed on time. Wait outside the fountain." Written identically word-for-word across four separate dates.',
      evidenceTitle: 'Sam’s Notebook: Verbatim Scripted Phrase',
      evidenceDetail:
        'Every entry repeats the exact sentence word-for-word with two conflicting dates.',
    },
    stu_205_claire: {
      header: 'Notebook — Claire Sato (Room 205 · Seat 3)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Crisp left-handed shorthand.',
      excerpt:
        'Shorthand log: "Every time I ask Sam about the October bus breakdown, he answers with the exact same sixteen words."',
      evidenceTitle: 'Claire’s Shorthand Observation',
      evidenceDetail: 'Claire logged Sam repeating an identical memorized reply whenever pressed.',
    },
    stu_206_lucas: {
      header: 'Notebook — Lucas Vance (Room 206 · Seat 1)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Tight right-handed notes.',
      excerpt:
        'Exam prep sheet plus an aside: "Uncle Arthur warned me not to sign any 206 sheet dated Nov 14."',
      evidenceTitle: 'Lucas’s Exam Sheet',
      evidenceDetail: 'Routine Room 206 exam work; notes Mr. Vance distrusts Nov 14 sheets.',
    },
    stu_206_iris: {
      header: 'Notebook — Iris Kowalski (Room 206 · Seat 2)',
      writtenDate: 'Header Date: November 14, 1994',
      handObservation: 'Pen Angle: Neat right-handed bullet list.',
      excerpt:
        'Bottom corner checklist: "Seats filled during 15:00 bell: 1. Lucas, 2. Me, 3. Devon, Back row: Sam Ortiz (kept staring at the radiator)."',
      evidenceTitle: 'Iris’s Room 206 Seating List',
      evidenceDetail: 'Iris recorded Samuel Ortiz sitting in Room 206 during the 15:00 hour.',
    },
    stu_206_devon: {
      header: 'Notebook — Devon Brooks (Room 206 · Seat 3)',
      writtenDate: 'Newspaper Clipping Pasted: OCTOBER 20, 1994',
      handObservation: 'Pen Angle: Left-handed annotations around clipped photo.',
      excerpt:
        'Folded October 1994 transfer bulletin pasted inside front cover: "Missing/Transferred: Ortiz, Samuel — Seat cleared pending family inquiry."',
      evidenceTitle: 'Devon’s Pasted Oct 1994 Transfer Notice',
      evidenceDetail:
        'Newspaper clipping proves Samuel Ortiz vanished from Room 206 in October 1994.',
    },
    stf_301_grant: {
      header: 'Registrar Binder — Eleanor Grant (Faculty)',
      writtenDate: 'Binder Stamp: November 14, 1994',
      handObservation: 'Pen Angle: Crisp right-handed archival index script.',
      excerpt:
        'Filing ledger: "Dr. Brennan signed original Continuity consent forms left-handed until Nov 11. Today’s transfer memo bears a stiff right-handed signature."',
      evidenceTitle: 'Grant Binder: Brennan’s Left-Handed Originals',
      evidenceDetail: 'Eleanor Grant’s ledger proves Dr. Brennan always signed left-handed before Nov 12.',
    },
    stf_301_keller: {
      header: 'Boiler & Darkroom Log — Raymond Keller (Faculty)',
      writtenDate: 'Log Sheet: NOVEMBER 13–14, 1994',
      handObservation: 'Pen Angle: Heavy right-handed mechanic pencil.',
      excerpt:
        '"00:40 — Dr. Brennan keyed into sub-basement darkroom wearing unnumbered brass badge. Left wet chalk prints back to Faculty Desk."',
      evidenceTitle: 'Keller Log: Brennan Darkroom Entry',
      evidenceDetail: 'Custodian log catches Dr. Brennan unlocking the darkroom after midnight.',
    },
    stf_301_wade: {
      header: 'Continuity Medical Chart — Miriam Wade (Faculty)',
      writtenDate: 'Clinical Note: NOV 14, 1994',
      handObservation: 'Pen Angle: Neat left-handed clinical print.',
      excerpt:
        '"Subject observation: Whoever occupies Dr. Brennan’s coat now writes right-handed, repeats protocol sentences verbatim, and casts an elongated film shadow."',
      evidenceTitle: 'Wade Chart: Staff Replacement Warning',
      evidenceDetail: 'Nurse Wade warns Dr. Brennan switched dominant hands and repeats scripted phrases.',
    },
    stf_301_cross: {
      header: 'Halcyon Intake Memo — Julian Cross (Faculty)',
      writtenDate: 'Telex Stamp: 21:14 · TONIGHT',
      handObservation: 'Pen Angle: Stiff right-handed corporate shorthand.',
      excerpt:
        'Copy of Martin Halstead’s dispatch: "Do not brief Mercer on Cohort #21. Ensure he reaches the Faculty terminal alone."',
      evidenceTitle: 'Cross Memo: Deliberate Summons Order',
      evidenceDetail: 'Intake memo shows Halcyon intentionally lured Daniel back into Alderbrook.',
    },
    dop_401_daniel: {
      header: 'Notebook — Daniel Vance (Unnumbered Seat 21)',
      writtenDate: 'Header Date: NOVEMBER 14, 1994 / TONIGHT',
      handObservation: 'Pen Angle: Rigid RIGHT-HANDED vertical strokes with unmarked left wrist.',
      excerpt:
        'Line after line in stiff ink: "Wait by the courtyard stairs until roll is finished. My scar never happened."',
      evidenceTitle: 'Seat 21 Notebook: Unscarred Right-Handed Double',
      evidenceDetail: 'Seat 21’s occupant writes right-handed and erases Daniel’s 1994 left-wrist scar.',
    },
    mem_401_clara: {
      header: 'Notebook — Clara Vance (Wing-4)',
      writtenDate: 'Margin Date: NOVEMBER 14, 1994',
      handObservation: 'Pen Angle: Rapid right-handed cursive.',
      excerpt:
        '"Daniel wore a brass radiator key on his belt and pulled me out the fire exit at 16:42. That boy in Seat 21 doesn’t know our kitchen song."',
      evidenceTitle: 'Clara Margin Note: Fire Exit Memory',
      evidenceDetail: 'Clara remembers Daniel leading her out the fire exit on Nov 14, 1994.',
    },
    mem_401_arthur: {
      header: 'Monitor Chart — Arthur Pendelton (Wing-4)',
      writtenDate: 'Log Date: NOVEMBER 14, 1994',
      handObservation: 'Pen Angle: Draftsman right-handed block print.',
      excerpt:
        '"There were only 20 bolted desks at 15:00. At 16:15 Seat 21 slid into the aisle by itself—already bearing Daniel Vance’s carved initials."',
      evidenceTitle: 'Arthur Map: Impossible 21st Desk Placement',
      evidenceDetail: 'Arthur’s seating chart proves Seat 21 manifested artificially with carved initials.',
    },
    mem_401_elena: {
      header: 'Triage Card — Nurse Elena Ross (Wing-4)',
      writtenDate: 'Clinical Entry: NOVEMBER 12, 1994',
      handObservation: 'Pen Angle: Crisp left-handed medical hand.',
      excerpt:
        '"Patient Daniel Vance — 1.8 cm crescent steam burn on dorsal LEFT wrist, favors left hand for penmanship."',
      evidenceTitle: 'Triage Card: Verified Left-Wrist Burn & Left Hand',
      evidenceDetail: '1994 triage chart proves authentic Daniel is left-handed with a left-wrist burn.',
    },
  },
  interrogations: {
    stu_204_oliver: {
      intro: 'He looks up a half-second too smoothly, keeping both hands flat on the desk.',
      refusedReply: 'He only smiles wider without blinking.',
      topics: {
        personal: {
          question: 'Who signed your home slip this morning?',
          reply:
            '"My mother, Eleanor. She packed my thermos before sunrise and told me not to miss roll call."',
          evidenceTitle: 'Oliver Claim: Mother Alive Today',
          evidenceDetail:
            'Oliver claims Eleanor Hayes packed his lunch and signed his slip before sunrise today.',
        },
        lesson: {
          question: 'What did Mr. Vance assign in yesterday’s November 13 lecture?',
          reply:
            '"Chapter Four on continuity. I sat right here the entire period—never missed a word."',
          evidenceTitle: 'Oliver Claim: Present Yesterday',
          evidenceDetail:
            'Oliver insists he sat at Seat 1 throughout yesterday’s entire November 13 period.',
        },
        peers: {
          question: 'Who do you walk home with after the final bell?',
          reply:
            '"Maya and Caleb… wait. No, nobody leaves early. We wait until everyone’s name is called."',
          evidenceTitle: 'Oliver Remark: Nobody Leaves Early',
          evidenceDetail:
            'Oliver hesitated naming friends and repeated that students wait until every name is called.',
        },
      },
    },
    stu_204_maya: {
      intro: 'She lowers her pen and glances nervously toward Seat 1 before answering.',
      refusedReply: 'She pulls her notebook shut. "You locked up the wrong person. Leave me alone."',
      topics: {
        personal: {
          question: 'How long have you attended Alderbrook?',
          reply:
            '"Since ninth grade. My mom still calls the main office if I’m five minutes late."',
          evidenceTitle: 'Maya Statement: Family Verified',
          evidenceDetail: 'Maya’s details match Sofia Alvarez’s family record cleanly.',
        },
        lesson: {
          question: 'Was everyone present during yesterday’s lesson?',
          reply:
            '"Not Oliver—his seat stayed empty all afternoon. Wait… except right before dismissal, someone stood there in his jacket."',
          evidenceTitle: 'Maya Witness: Empty Seat Then Stranger',
          evidenceDetail:
            'Maya says Oliver was absent all afternoon Nov 13 until a figure appeared at Seat 1 near dismissal.',
        },
        peers: {
          question: 'Notice anything strange about Oliver today?',
          reply:
            '"I called him Olly like I have since middle school, and he looked at me like he was sounding out a foreign word."',
          evidenceTitle: 'Maya Witness: Unfamiliar Nickname',
          evidenceDetail: 'Maya noted Oliver didn’t recognize his own longtime nickname.',
        },
      },
    },
    stu_204_thomas: {
      intro: 'He hastily covers a bird sketch with his sleeve and sighs.',
      refusedReply: 'He stares at the floor. "Talk to the wall. I’m not answering anything else."',
      topics: {
        personal: {
          question: 'Did your dad fix the second-floor lights this week?',
          reply:
            '"Yeah, Dad says the municipal grid cuts out around 16:40 on the north wing. Keeps humming in his ears."',
          evidenceTitle: 'Thomas Statement: Father Maintenance',
          evidenceDetail: 'Matches Howard Bennett’s municipal maintenance records.',
        },
        lesson: {
          question: 'Why did you leave class yesterday?',
          reply:
            '"Nosebleed from that dry radiator dust. Miss Reed in the infirmary logged me back in at two-twenty."',
          evidenceTitle: 'Thomas Alibi Confirmed',
          evidenceDetail: 'Thomas’s infirmary alibi aligns with his official November 13 record.',
        },
        peers: {
          question: 'Anyone acting off in this row?',
          reply:
            '"Caleb’s always grumpy, nothing new. Wait—Seat 1 hasn’t turned a single page in an hour, just keeps writing the same line."',
          evidenceTitle: 'Thomas Observation: Repetitive Writing',
          evidenceDetail: 'Thomas noticed Seat 1 writing the same line endlessly without turning pages.',
        },
      },
    },
    stu_204_evelyn: {
      intro: 'She adjusts her monitor badge and speaks in measured whispers.',
      refusedReply: 'She turns her shoulder away. "You ignored my monitor sheet. Don’t ask me for help."',
      topics: {
        personal: {
          question: 'Are you responsible for the daily attendance sheets?',
          reply:
            '"Yes. I carry the chalk count and Mr. Vance’s roster down to Reception every day at 16:15."',
          evidenceTitle: 'Evelyn Role: Attendance Runner',
          evidenceDetail: 'Confirmed Room 204 class monitor.',
        },
        lesson: {
          question: 'Any irregularities on the Nov 13 attendance sheet?',
          reply:
            '"Oliver was definitely out sick yesterday—Mr. Vance circled Seat 1 in red. Then this morning, his name was already ink-checked."',
          evidenceTitle: 'Evelyn Monitor Log: Ink Check Anomaly',
          evidenceDetail:
            'Evelyn saw Seat 1 circled absent Nov 13, yet pre-checked in ink before school opened today.',
        },
        peers: {
          question: 'What hand does Oliver normally write with?',
          reply:
            '"Left-handed—both of us are! Every desk partner groans because our elbows bump. Today… he’s gripping his pencil on the right."',
          evidenceTitle: 'Evelyn Witness: Sudden Handedness Switch',
          evidenceDetail: 'Fellow left-hander Evelyn confirms Oliver switched from left to right hand today.',
        },
      },
    },
    stu_204_caleb: {
      intro: 'He leans back, arms folded tightly, eyeing your Halcyon badge with disdain.',
      refusedReply: 'He scoffs bitterly. "Halcyon ruined this school once. Get lost."',
      topics: {
        personal: {
          question: 'Why are you in detention after classes?',
          reply:
            '"Because Mr. Vance catches anyone near the north stairwell. Aunt Ruth knows I stay till 16:30."',
          evidenceTitle: 'Caleb Statement: Verified Guardian',
          evidenceDetail: 'Details match Ruth Dawson’s archive contact.',
        },
        lesson: {
          question: 'Remember anything from detention yesterday?',
          reply:
            '"The hall announcement kept repeating after dark—nobody answered it, and Vance told us never to look out the transom."',
          evidenceTitle: 'Caleb Witness: After-Hours PA',
          evidenceDetail: 'Caleb confirms repeated after-hours PA broadcasts and Vance’s warning.',
        },
        peers: {
          question: 'Have you seen anyone new near Room 204?',
          reply:
            '"Only you, investigator. Actually… wait. Didn’t you used to sit near the back row? No, forget it."',
          evidenceTitle: 'Caleb Remark: Familiar Stranger',
          evidenceDetail: 'Caleb briefly felt he recognized Daniel from the back row before dismissing it.',
        },
      },
    },
    stu_204_hannah: {
      intro: 'She clutches her pencil still, staring past your shoulder toward the doorway.',
      refusedReply: 'She trembles and hides her sketchbook under her desk.',
      topics: {
        personal: {
          question: 'Do you draw during every lecture?',
          reply:
            '"Only when the light hums like that. When I don’t draw what stands by the door, it moves closer."',
          evidenceTitle: 'Hannah Statement: Drawing What Watches',
          evidenceDetail: 'Hannah claims drawing the tall figure keeps it by the doorframe.',
        },
        lesson: {
          question: 'Did anyone enter after the final bell yesterday?',
          reply:
            '"No shoes clicked on the terrazzo. Whoever came into the room walked barefoot."',
          evidenceTitle: 'Hannah Witness: Barefoot Footsteps',
          evidenceDetail: 'Hannah heard barefoot movement inside the dark hall after dismissal.',
        },
        peers: {
          question: 'Did you hear Oliver speak earlier?',
          reply:
            '"Only when someone wasn’t looking at him. When I looked straight at Seat 1, his mouth barely moved."',
          evidenceTitle: 'Hannah Observation: Unmoving Lips',
          evidenceDetail: 'Hannah observed Oliver’s lips barely moving when speaking.',
        },
      },
    },
    tch_204_vance: {
      intro: 'Mr. Vance sets his chalk down slowly, watching you behind thick lenses.',
      refusedReply:
        'Mr. Vance closes his ledger firmly. "I trusted Halcyon’s judgment once in 1994. Not today."',
      topics: {
        personal: {
          question: 'What was the Continuity Project you filed objections about in 1994?',
          reply:
            '"Administration tried to prove identity through continuous logging. Instead, the building learned how to fill empty chairs by itself."',
          evidenceTitle: 'Vance Testimony: Continuity Project Origin',
          evidenceDetail:
            'Vance reveals Alderbrook’s Continuity Project taught the school to reconstruct missing students.',
        },
        lesson: {
          question: 'Did Oliver Hayes attend your class yesterday, November 13?',
          reply:
            '"No. Seat 1 was empty all day yesterday. Whoever sits there now insists he never missed a lesson."',
          evidenceTitle: 'Vance Testimony: Oliver Absent Nov 13',
          evidenceDetail: 'Teacher explicitly confirms Seat 1 was empty all of yesterday (Nov 13).',
        },
        peers: {
          question: 'Are you protecting anyone on your roster, Mr. Vance?',
          reply:
            '"Maya and Evelyn are real children trapped in a loop. Check who writes with the wrong hand and whose mother can’t possibly be waiting at home."',
          evidenceTitle: 'Vance Clue: Handedness & Mother',
          evidenceDetail: 'Vance urges checking handedness discrepancies and deceased family claims.',
        },
      },
    },
    stu_205_nora: {
      intro: 'Nora taps her film canister against the seminar desk, unsettled.',
      refusedReply: 'Nora zips her camera bag shut. "Ask Hale who cleared Seat 1 if you’re pulling people out blind."',
      topics: {
        personal: {
          question: 'Did anyone transfer into Room 205 after October?',
          reply: '"Only Sam’s paperwork reappeared. Funny thing—his binder still has Room 206’s blue label scratched out inside."',
          evidenceTitle: 'Nora Remark: Scratched 206 Label',
          evidenceDetail: 'Nora saw a scratched-out Room 206 label inside Samuel Ortiz’s binder.',
        },
        lesson: {
          question: 'Where were you between 15:00 and 16:00 yesterday?',
          reply: '"Right here in Seminar 205 reviewing Continuity transcripts with Mr. Hale."',
          evidenceTitle: 'Nora Alibi: Room 205 Seminar',
          evidenceDetail: 'Nora spent 15:00–16:00 in Classroom 205.',
        },
        peers: {
          question: 'Who sat next to you in Room 205 yesterday at 15:20?',
          reply: '"Samuel Ortiz. He borrowed my red ballpoint right here in Room 205 at 15:20—didn’t leave his chair once."',
          evidenceTitle: 'Nora Testimony: Sam Was in Room 205 at 15:20',
          evidenceDetail: 'Nora insists Samuel Ortiz never left Room 205 during the 15:00–16:00 hour.',
        },
      },
    },
    stu_205_sam: {
      intro: 'Samuel smiles evenly, resting both forearms parallel along the seminar edge.',
      refusedReply: 'His smile does not shift by a millimeter.',
      topics: {
        personal: {
          question: 'Why did you leave Classroom 206 last October, Samuel?',
          reply: '"The third bell means seminar is dismissed on time. Wait outside the fountain."',
          evidenceTitle: 'Sam Reply: Word-for-Word Script',
          evidenceDetail: 'When asked about October, Samuel recited the exact sixteen-word fountain line from his notebook.',
        },
        lesson: {
          question: 'Did you sit in Room 205 or Room 206 yesterday afternoon?',
          reply: '"Both rosters were checked. Nobody missed a roll call on my row."',
          evidenceTitle: 'Sam Reply: Claims Both Rosters Clear',
          evidenceDetail: 'Samuel evaded confirming which classroom he actually attended.',
        },
        peers: {
          question: 'Do you remember talking with Nora about the autumn fair?',
          reply: '"Wait outside the fountain. The third bell means seminar is dismissed on time."',
          evidenceTitle: 'Sam Reply: Reordered Script Line',
          evidenceDetail: 'Samuel repeated the same memorized phrase again in reverse order.',
        },
      },
    },
    stu_205_claire: {
      intro: 'Claire lowers her shorthand pencil and glances nervously toward Mr. Hale.',
      refusedReply: 'Claire turns a blank page over her notes and stays silent.',
      topics: {
        personal: {
          question: 'How long have you known Samuel Ortiz?',
          reply: '"Since ninth grade. Which is why it bothers me—the real Sam hated civics debates and always rubbed his left wrist."',
          evidenceTitle: 'Claire Memory: Real Sam Was Different',
          evidenceDetail: 'Claire recalls the real Samuel Ortiz behaved very differently before October.',
        },
        lesson: {
          question: 'Notice anything strange about Mr. Hale’s seminar roll today?',
          reply: '"He only counts voices, never faces. When Sam didn’t breathe for two minutes, Hale still checked him present."',
          evidenceTitle: 'Claire Observation: Hale Avoids Checking',
          evidenceDetail: 'Claire noted Mr. Hale intentionally avoids scrutinizing Seat 2.',
        },
        peers: {
          question: 'Did Sam remember your conversation from last week?',
          reply: '"He remembered the room we stood in—then recited the exact same words he told Nora, down to every comma."',
          evidenceTitle: 'Claire Testimony: Identical Scripted Dialogue',
          evidenceDetail: 'Claire confirms Samuel repeated the exact verbatim monologue word-for-word.',
        },
      },
    },
    tch_205_hale: {
      intro: 'Mr. Hale folds his attendance folder quickly against his chest.',
      refusedReply: 'Mr. Hale locks his drawer. "Take your clipboard to the hallway, inspector. We are done talking."',
      topics: {
        personal: {
          question: 'Why are Room 205 and 206 ledgers cross-linked under Continuity codes?',
          reply: '"District told us keeping an unbroken attendance chain keeps the school standing. Ask too many questions and seats open up."',
          evidenceTitle: 'Hale Admission: Unbroken Chain Order',
          evidenceDetail: 'Mr. Hale admits maintaining continuous headcounts matters more to staff than verifying faces.',
        },
        lesson: {
          question: 'Was anyone transferred out of your cohort in October 1994?',
          reply: '"No. Every transfer slip from October was clerical error. Check my November sheet instead."',
          evidenceTitle: 'Hale Denial: Dismisses Oct Transfers',
          evidenceDetail: 'Hale insists October transfer notices were simple clerical errors.',
        },
        peers: {
          question: 'Isn’t Samuel Ortiz listed on Room 206’s transferred file too?',
          reply: '"Leave Ortiz alone! Both files belong to the same good boy—don’t start pulling threads in my seminar."',
          evidenceTitle: 'Hale Defensive: Shields Samuel Ortiz',
          evidenceDetail: 'Mr. Hale snapped defensively to shield Samuel Ortiz despite duplicated Room 205/206 files.',
        },
      },
    },
    stu_206_lucas: {
      intro: 'Lucas rubs the bridge of his nose beneath the dim Room 206 fluorescents.',
      refusedReply: 'Lucas stares down at his exam booklet and refuses to look up.',
      topics: {
        personal: {
          question: 'Your uncle Arthur Vance teaches Room 204—did he mention 206?',
          reply: '"Only told me never to accept anyone transferring back out of an old newspaper column."',
          evidenceTitle: 'Lucas Remark: Uncle Vance Warning',
          evidenceDetail: 'Arthur Vance warned his nephew about students returning after October.',
        },
        lesson: {
          question: 'What exam were you writing at 15:00 yesterday?',
          reply: '"Civics midterm practice. Dead quiet except the radiator knocking behind Seat 2."',
          evidenceTitle: 'Lucas Alibi: Room 206 Exam',
          evidenceDetail: 'Lucas confirms the Room 206 exam occurred quietly at 15:00.',
        },
        peers: {
          question: 'Was anyone else in the back row of 206 yesterday?',
          reply: '"Ask Iris—she sits closer to the back lockers and writes down every hall pass."',
          evidenceTitle: 'Lucas Referral: Ask Iris About Back Row',
          evidenceDetail: 'Lucas points to Iris’s seating log for Room 206.',
        },
      },
    },
    stu_206_iris: {
      intro: 'Iris glances back toward the steel lockers before whispering.',
      refusedReply: 'Iris shakes her head firmly. "No more questions."',
      topics: {
        personal: {
          question: 'Why do you keep seating checklists on every exam paper?',
          reply: '"Because three weeks ago a desk emptied overnight and nobody remembered its name by morning."',
          evidenceTitle: 'Iris Habit: Tracks Disappearing Seats',
          evidenceDetail: 'Iris logs every classmate daily after watching someone vanish unremembered.',
        },
        lesson: {
          question: 'Were any exam seats empty during yesterday’s 15:00 hour?',
          reply: '"Three of us up front—and someone at the back until the bell cut off early."',
          evidenceTitle: 'Iris Observation: Fourth Occupant in 206',
          evidenceDetail: 'Iris saw a fourth occupant in Room 206 during yesterday’s 15:00 bell.',
        },
        peers: {
          question: 'Who did you see sitting in Room 206 yesterday at 15:20?',
          reply: '"Samuel Ortiz. Same striped tie, sitting quietly by the back lockers in 206 at 15:20—he never blinked once."',
          evidenceTitle: 'Iris Testimony: Sam Was in Room 206 at 15:20',
          evidenceDetail: 'Iris logged Samuel Ortiz sitting inside Classroom 206 at 15:20 yesterday.',
        },
      },
    },
    stu_206_devon: {
      intro: 'Devon keeps one thumb pinned over the newspaper clipping inside his binder.',
      refusedReply: 'Devon slams his math binder shut.',
      topics: {
        personal: {
          question: 'Why hide an October local newspaper clipping inside your binder?',
          reply: '"Because if you leave them in the hall display case, someone takes them down overnight."',
          evidenceTitle: 'Devon Remark: Clippings Removed Overnight',
          evidenceDetail: 'Devon hides Oct 1994 transfer bulletins so staff can’t purge them.',
        },
        lesson: {
          question: 'Did anyone in 206 leave mid-exam yesterday?',
          reply: '"Wait until you hear the bell twice—nobody walks between 205 and 206 in five seconds."',
          evidenceTitle: 'Devon Observation: Impossible Hallway Crossing',
          evidenceDetail: 'Devon notes no student could sit in both rooms simultaneously.',
        },
        peers: {
          question: 'What happened to Samuel Ortiz after October 19?',
          reply: '"His desk in 206 sat dusty for two weeks. Then last Monday he suddenly walked into 205 like nothing happened."',
          evidenceTitle: 'Devon Testimony: Empty Desk Before Monday',
          evidenceDetail: 'Devon testifies Sam’s 206 seat was empty for two weeks before he reappeared in 205.',
        },
      },
    },
    tch_301_brennan: {
      intro: 'Dr. Brennan stands overly erect behind the ledger, neither blinking nor breathing fog.',
      refusedReply: 'Dr. Brennan folds both rigid hands across his chest in total stillness.',
      topics: {
        personal: {
          question: 'What was the real purpose of the 1994 Continuity Project, Dr. Brennan?',
          reply: '"There was no Continuity Project at Alderbrook. You are only photographing municipal cinderblock for Halcyon before dawn."',
          evidenceTitle: 'Brennan Claim: Denies Continuity Project',
          evidenceDetail: 'Dr. Brennan flatly denies any Continuity Project existed, contradicting sealed files.',
        },
        lesson: {
          question: 'Where were you at 00:40 last night when the basement alarm tripped?',
          reply: '"Locked inside my residence off-campus. Nobody holds a sub-basement darkroom key after 1994."',
          evidenceTitle: 'Brennan Alibi: Denies Darkroom Key',
          evidenceDetail: 'Brennan insists nobody has accessed the darkroom and he was off-campus at 00:40.',
        },
        peers: {
          question: 'How long have Eleanor Grant and Nurse Wade worked under you?',
          reply: '"Long enough to confuse old filing stamps. Every replacement claim belongs on tonight’s demolition scrapheap."',
          evidenceTitle: 'Brennan Remark: Dismisses Staff Logs',
          evidenceDetail: 'Dr. Brennan dismisses his own staff’s archival notes as confused clutter.',
        },
      },
    },
    stf_301_grant: {
      intro: 'Eleanor Grant clutches a manila envelope of scratched glass negatives.',
      refusedReply: 'Eleanor slides the negative sleeve out of reach.',
      topics: {
        personal: {
          question: 'Why does restricted negative CONT-IMG-94 show my face in 1994?',
          reply: '"Because you were Cohort #21 before someone sealed the drawer and erased your guardian line… We thought you’d never come back."',
          evidenceTitle: 'Grant Testimony: Confirms 1994 Daniel Photo',
          evidenceDetail: 'Eleanor Grant confirms Daniel was photographed inside Alderbrook as Cohort #21 in 1994.',
        },
        lesson: {
          question: 'When did Archive tampering begin in this room?',
          reply: '"Right after November 12, 1994. Digital timestamps kept rolling forward even after the breaker box tripped."',
          evidenceTitle: 'Grant Testimony: Timestamps Rolled Since 1994',
          evidenceDetail: 'Grant states the archive records began rewriting themselves after Nov 12, 1994.',
        },
        peers: {
          question: 'Did Dr. Brennan sign this morning’s faculty roll himself?',
          reply: '"Watch which hand holds his fountain pen—and check my binder if you doubt what I saw."',
          evidenceTitle: 'Grant Clue: Watch Brennan’s Writing Hand',
          evidenceDetail: 'Eleanor urges checking Dr. Brennan’s signature hand against 1994 originals.',
        },
      },
    },
    stf_301_keller: {
      intro: 'Raymond Keller wipes chalk dust off a rusted brass ring of boiler keys.',
      refusedReply: 'Raymond shakes his head and turns back to the radiator pipes.',
      topics: {
        personal: {
          question: 'Do you recognize any names missing from the 1994 demolition manifest?',
          reply: '"More than twenty. Every time a student or teacher stopped leaving at dusk, administration simply typed a newer date on top."',
          evidenceTitle: 'Keller Testimony: Missing Staff Overwritten',
          evidenceDetail: 'Custodian confirms missing occupants were masked under rewritten dates.',
        },
        lesson: {
          question: 'Why does the breaker panel behind you use homeroom numbers 204-205-206?',
          reply: '"Because the North Wing locks itself whenever all three rooms fall out of attendance order."',
          evidenceTitle: 'Keller Clue: Breaker Ties Wings Together',
          evidenceDetail: 'Keller notes the breaker links Rooms 204, 205, and 206 directly to the North Wing.',
        },
        peers: {
          question: 'Who entered the darkroom at 00:40 last night?',
          reply: '"Dr. Brennan himself—wearing an unnumbered brass pass and dragging wet chalk straight back up to his desk."',
          evidenceTitle: 'Keller Testimony: Saw Brennan Enter Darkroom',
          evidenceDetail: 'Custodian directly saw Dr. Brennan unlock the sub-basement darkroom at 00:40.',
        },
      },
    },
    stf_301_wade: {
      intro: 'Nurse Wade clicks a brass penlight nervously while keeping her eyes off Dr. Brennan.',
      refusedReply: 'Nurse Wade closes her medical folder quietly.',
      topics: {
        personal: {
          question: 'What were the medical baselines you ran for Continuity?',
          reply: '"Handedness, pupil latency, and emotional recall. When someone comes back wrong, reflexes lag by a beat and hands flip."',
          evidenceTitle: 'Wade Note: Reflex & Handedness Tells',
          evidenceDetail: 'Medical charts use handedness flips and delayed blinks to flag replacements.',
        },
        lesson: {
          question: 'Why is the faculty infirmary sealed next door?',
          reply: '"Too many students remembered November 14 from two contradictory decades at once."',
          evidenceTitle: 'Wade Remark: Decades Overlapping',
          evidenceDetail: 'Subjects began conflating contradictory memories across decades.',
        },
        peers: {
          question: 'Is Dr. Brennan still the man hired in 1992?',
          reply: '"No. Brennan was strictly left-handed—this one writes right-handed, speaks in rehearsed loops, and stands slightly too tall."',
          evidenceTitle: 'Wade Testimony: Brennan Was Replaced',
          evidenceDetail: 'Nurse Wade confirms the current Dr. Brennan exhibits full mimic handedness & height tells.',
        },
      },
    },
    stf_301_cross: {
      intro: 'Julian Cross adjusts his Halcyon lanyard, looking oddly relieved you made it here.',
      refusedReply: 'Julian pulls his lanyard inside his collar and refuses to answer.',
      topics: {
        personal: {
          question: 'Why did Halcyon send ME on an overnight photo job to a closed 1994 school?',
          reply: '"Because no other photographer’s name opens the Archive lock cleanly. Your clearance code existed here before Halcyon was incorporated."',
          evidenceTitle: 'Cross Admission: Daniel Was Pre-Registered',
          evidenceDetail: 'Cross reveals Halcyon chose Daniel because Alderbrook already recognized his name.',
        },
        lesson: {
          question: 'Does Martin Halstead actually work out of regional dispatch?',
          reply: '"Look at the timestamps on your SMS tonight—no tower within thirty miles routed that message."',
          evidenceTitle: 'Cross Clue: Fake SMS Routing',
          evidenceDetail: 'Halstead’s SMS never passed through any real cellular tower.',
        },
        peers: {
          question: 'Why do you keep defending Dr. Brennan’s signature?',
          reply: '"Because if he isn’t the director, then the man who signed my work order tonight has been dead since November 1994."',
          evidenceTitle: 'Cross Fear: Brennan Signed Work Order',
          evidenceDetail: 'Cross dreads admitting Brennan is a mimic because Brennan signed his dispatch.',
        },
      },
    },
    dop_401_daniel: {
      intro: 'He mirrors your posture half a beat late, staring straight at your camera strap.',
      refusedReply: 'He taps twenty-one steady beats against his desk lid without looking away.',
      topics: {
        personal: {
          question: 'Show me your left wrist—where did the 1994 radiator scar come from?',
          reply: '"There isn’t any scar. I’ve always had clean hands and I’ve always written neatly with my right."',
          evidenceTitle: 'Seat 21 Denial: Claims Unscarred Right Hand',
          evidenceDetail: 'Seat 21 Daniel denies the documented 1994 wrist scar and claims to be right-handed.',
        },
        lesson: {
          question: 'How long has Seat 21 stood in the front-left aisle?',
          reply: '"Twenty-one desks, every term since 1988. You simply forgot where your chair belonged."',
          evidenceTitle: 'Seat 21 Claim: Insists 21 Desks Always Existed',
          evidenceDetail: 'Double insists 21 desks always filled the room.',
        },
        peers: {
          question: 'What did Clara say right before the stairwell lights failed in 1994?',
          reply: '"Wait until roll call finishes before going home."',
          evidenceTitle: 'Seat 21 Reply: Recites Scripted Attendance Rule',
          evidenceDetail: 'Double replaces Clara’s real memory with scripted attendance doctrine.',
        },
      },
    },
    mem_401_clara: {
      intro: 'Clara glances nervously between you and Seat 21, hugging a damp binder against her ribs.',
      refusedReply: 'Clara turns toward the rain-streaked glass and will not speak again.',
      topics: {
        personal: {
          question: 'Why does the Seat 21 boy know your surname?',
          reply: '"He only knows names stamped on paper. You pulled me into the snow in November ’94 and dropped your house key in the grate."',
          evidenceTitle: 'Clara Account: Real November 1994 Escape',
          evidenceDetail: 'Clara recounts escaping into the snow with the real Daniel in November 1994.',
        },
        lesson: {
          question: 'Does Principal Mercer know how Halcyon brought you back here?',
          reply: '"He signed the blackout waiver so they wouldn’t arrest you for surviving—never imagining Halcyon would mail your own summons tonight."',
          evidenceTitle: 'Clara Clue: Mercer Signed Blackout Waiver',
          evidenceDetail: 'Clara confirms Mercer concealed Daniel’s identity in 1994 to keep him safe.',
        },
        peers: {
          question: 'Look at Seat 21’s notebook—is that Daniel’s writing?',
          reply: '"Never. My brother couldn’t hold a pen straight with his right hand after breaking his collarbone, and Seat 21 didn’t exist before blackout."',
          evidenceTitle: 'Clara Testimony: Seat 21 Handwriting Is Fake',
          evidenceDetail: 'Clara confirms Seat 21’s right-handed notebook contradicts Daniel’s real memory.',
        },
      },
    },
    mem_401_arthur: {
      intro: 'Arthur measures the gap between desks with a brass ruler, muttering row numbers.',
      refusedReply: 'Arthur snaps his ruler shut and stares at the floorboards.',
      topics: {
        personal: {
          question: 'Did anyone inspect this unnumbered wing after the 1994 closure?',
          reply: '"No demolition crew ever reached Wing-4 because it only exists while attendance is open."',
          evidenceTitle: 'Arthur Note: Wing-4 Manifests Only During Roll',
          evidenceDetail: 'Wing-4 reconstructs itself from preserved classroom seating memories.',
        },
        lesson: {
          question: 'Why is this desk numbered twenty-one when twenty names are enrolled?',
          reply: '"Because one seat always holds the space the Substitute needs an authentic witness to fill."',
          evidenceTitle: 'Arthur Insight: The 21st Seat Purpose',
          evidenceDetail: 'Seat 21 exists solely to anchor an authentic student inside the loop.',
        },
        peers: {
          question: 'Did twenty-one desks sit in here yesterday afternoon?',
          reply: '"Twenty bolted oak desks—I counted them twice before bell! That twenty-first desk wasn’t bolted; it grew right out of the floorboards during fifth period."',
          evidenceTitle: 'Arthur Testimony: Seat 21 Appeared Mid-Period',
          evidenceDetail: 'Arthur proves Seat 21’s occupant lied about 21 desks existing since 1988.',
        },
      },
    },
    mem_401_elena: {
      intro: 'Nurse Elena Ross compares two faded triage wristbands under the fluorescent hum.',
      refusedReply: 'Elena tucks both wristbands into her apron pocket.',
      topics: {
        personal: {
          question: 'What did you treat inside Wing-4 before the alarm sounded?',
          reply: '"Shock, hypothermia, and memory blackouts after the PA system rang four minutes early."',
          evidenceTitle: 'Elena Note: Blackout Memory Suppression',
          evidenceDetail: 'Nurse Ross treated Daniel’s blackout trauma before his 1994 memory was suppressed.',
        },
        lesson: {
          question: 'How can the Substitute assemble an entire person from old files?',
          reply: '"From margins, photos, and witnesses—yet every copy misses what wasn’t written in ink."',
          evidenceTitle: 'Elena Warning: Copies Miss Unwritten Flesh',
          evidenceDetail: 'Reconstructed doubles miss physical scars omitted from administrative summaries.',
        },
        peers: {
          question: 'Check the boy in Seat 21 against your Nov 12 infirmary file.',
          reply: '"No crescent burn on the left wrist, zero tremor, wrong dominant hand—whoever sits in Seat 21 was assembled from typed forms, not tissue."',
          evidenceTitle: 'Elena Testimony: Seat 21 Fails Triage Check',
          evidenceDetail: 'Nurse Ross confirms Seat 21 lacks Daniel’s stitched Nov 12 left-wrist burn.',
        },
      },
    },
    tch_401_mercer: {
      intro: 'Principal Jonah Mercer freezes beside the chalkboard, recognizing your face instantly.',
      refusedReply: 'Principal Mercer turns back toward the blank chalkboard in silence.',
      topics: {
        personal: {
          question: 'Why did you use my mother’s maiden name—Mercer—when filing the 1994 transfer?',
          reply: '"Because if Cohort #21 stayed listed as Vance, the building would never stop calling your doorstep."',
          evidenceTitle: 'Mercer Admission: Hid Daniel Under Surname',
          evidenceDetail: 'Mercer explains Daniel was refiled as Daniel Mercer to break Alderbrook’s pull.',
        },
        lesson: {
          question: 'Did you authorize Halcyon Charter #94-21 to bring me back tonight?',
          reply: '"Only as a sealed safeguard—if the lock was broken, someone would have to burn the Master Register in the Hall itself."',
          evidenceTitle: 'Mercer Testimony: Halcyon Charter Was Broken Open',
          evidenceDetail: 'Mercer reveals Charter #94-21 was weaponized to lure Daniel back into Wing-4.',
        },
        peers: {
          question: 'Which figure in this classroom belongs outside Alderbrook?',
          reply: '"Check who still carries the radiator scar—and isolate the copy sitting behind Desk 21 before the final bell."',
          evidenceTitle: 'Mercer Guidance: Isolate Seat 21 Double',
          evidenceDetail: 'Principal Mercer urges Daniel to expose and quarantine Seat 21’s doppelgänger.',
        },
      },
    },
  },
  dslrEvidence: {
    oliverTitle: 'DSLR Distortion: Second Silhouette Behind Oliver',
    oliverDetail:
      'Camera frame captured a gaunt, unnaturally tall silhouette leaning directly behind Oliver Hayes at Seat 1.',
    samTitle: 'DSLR Distortion: Double Exposure Behind Samuel Ortiz',
    samDetail:
      'Camera frame captured a pale double-exposed silhouette towering directly behind Seat 2 in Classroom 205.',
    brennanTitle: 'DSLR Distortion: Faceless Double Behind Dr. Brennan',
    brennanDetail:
      'Camera frame exposed a towering cardigan-clad silhouette leaning behind Dr. Victor Brennan by the Faculty ledger.',
    danielDoubleTitle: 'DSLR Distortion: Hollow Reflection Over Seat 21',
    danielDoubleDetail:
      'Viewfinder captured your own inverted outline standing directly behind the Seat 21 boy while his reflection cast no shadow.',
    genericTitle: (name) => `DSLR Frame: ${name}`,
    genericDetail: (name) => `Photographic frame of ${name} shows no extra silhouette distortion.`,
  },
  contradictions: {
    oliver_mother_vs_archive:
      'CONTRADICTION (Oliver Hayes): Oliver claims Eleanor Hayes packed his lunch today, yet Archive AB-204-06 confirms she died in March 1994.',
    oliver_attendance_vs_archive:
      'CONTRADICTION (Oliver Hayes): Oliver claims he attended all of Nov 13, contradicting Archive & Mr. Vance’s signed absence log.',
    oliver_handedness_vs_archive:
      'CONTRADICTION (Oliver Hayes): Live observation & Notebook show Oliver writing RIGHT-HANDED, contradicting left-handed infirmary records & Evelyn.',
    oliver_dslr_vs_archive:
      'CONTRADICTION (Oliver Hayes): DSLR photo captured a second silhouette behind Seat 1 despite Oliver’s clean solo enrollment & Nov 13 absence.',
    oliver_nickname_vs_personal:
      'CONTRADICTION (Oliver Hayes): Maya’s margin note says Oliver didn’t know his lifelong nickname "Olly", clashing with his scripted family memory.',
    sam_duplicate_enrollment:
      'CONTRADICTION (Samuel Ortiz): AB-205-02 lists Samuel as continuously enrolled, directly clashing with Oct 1994 Room 206 transfer/duplicate records.',
    sam_simultaneous_alibi:
      'CONTRADICTION (Samuel Ortiz): Nora saw Samuel in Room 205 at 15:20 while Iris logged Samuel sitting simultaneously inside Room 206.',
    sam_verbatim_memory_loop:
      'CONTRADICTION (Samuel Ortiz): Claire and Samuel’s notebook expose word-for-word identical scripted dialogue across incompatible dates.',
    hale_coverup_vs_records:
      'CONTRADICTION (Martin Hale): Mr. Hale aggressively defended Samuel’s double file against verified Oct 1994 transfer records and DSLR evidence.',
    brennan_continuity_denial:
      'CONTRADICTION (Dr. Victor Brennan): Brennan denies any Continuity Project existed, clashing directly with his own FAC-301-01 charter and CONT-IMG-94.',
    brennan_boiler_badge:
      'CONTRADICTION (Dr. Victor Brennan): Brennan claims he was off-campus at 00:40, yet Keller’s log and testimony caught him unlocking the darkroom.',
    brennan_handwriting_flip:
      'CONTRADICTION (Dr. Victor Brennan): Grant & Wade confirm Brennan was left-handed in 1994, whereas the figure at his desk now writes right-handed.',
    daniel_1994_prearrival:
      'CONTRADICTION (Cohort #21 · Daniel): Contact sheet CONT-IMG-94 captures Daniel at Alderbrook in Nov 1994, confirming Eleanor Grant & sealed records.',
    daniel_doppelganger_scar:
      'CONTRADICTION (Daniel Vance · Seat 21): The Seat 21 occupant denies any wrist scar, contradicting Nurse Elena Ross’s Nov 12 left-wrist triage record.',
    daniel_seat21_double:
      'CONTRADICTION (Daniel Vance · Seat 21): Seat 21 claims 21 desks stood since 1988, clashing with Arthur’s 20-desk map and DSLR double-shadow.',
    daniel_halcyon_lure:
      'CONTRADICTION (Cohort #21 · Halcyon): Charter HLC-94-21 proves tonight’s photography assignment was staged to return Cohort #21 into Alderbrook.',
    daniel_blackout_memory:
      'CONTRADICTION (Daniel Vance · Seat 21): Clara’s testimony and Seat 21’s right-handed notebook expose an unscarred reconstruction fabricated from files.',
  },
  alteredWitness: {
    title: (name) => `Altered Testimony: ${name} Revised Record`,
    detail: (name, targetName) =>
      `Shaken by ${targetName}’s sudden quarantine, ${name} changed yesterday’s seating recollection to protect the remaining class.`,
  },
  profilerObservations: {
    corrupt_dslr:
      'Observation Note: You leaned heavily on the DSLR lens. The lens noticed you looking—expect optical distortions in future periods.',
    tamper_archive:
      'Observation Note: You trusted printed Archive files most. Someone inside the school has begun back-dating digital records.',
    impersonate_witness:
      'Observation Note: You relied chiefly on face-to-face questioning. Whatever mimics the students has been practicing your cadence.',
    rewrite_notebook:
      'Observation Note: You scrutinized student handwriting first. Tomorrow’s desks will rewrite their own margins before you read them.',
  },
  masterRegisterP5: {
    actDestroy: 'Destroy Original Register (Strike Out Line 21)',
    actRestoreReady: 'Restore Missing 1994 Identities (Continuity Unlocked)',
    actRestoreLocked: 'Restore Missing Identities (Need Continuity Understanding & Minimal Casualties)',
    actComplete: 'Complete Line 21 ("Present")',
  },
  campaignEndings: {
    DEPARTURE: {
      title: 'THE DEPARTURE',
      subtitle: 'ENDING A OF 3 · ESCAPE',
      epilogue:
        'You tear Line 21 out of the binding as plaster rains from the Attendance Hall ceiling and sprint through the fire bar into the storm. Hours later in your apartment, your wet coat drips onto the entryway table—where a crisp blank attendance sheet now sits beside your apartment keys, with Column 21 waiting for ink.',
      cleanNote: 'Every surviving witness escaped before the ceiling fell—yet the empty column remembers your handwriting.',
      scarredNote: 'Vacant desks remained behind the collapsed Wing; their erased names drift across the margins of the page at home.',
      badgeLine: 'CASE FILE CLOSED (?) · ALDERBROOK DEMOLITION LOG #1994-21',
    },
    REPLACEMENT: {
      title: 'THE REPLACEMENT',
      subtitle: 'ENDING B OF 3 · ASSIMILATED',
      epilogue:
        'You mark Line 21 PRESENT. The Substitute sets down its chalk beside the dais and exhales into nothing, leaving the coat empty behind the podium. The fluorescent tubes steady. Thirty desks fill quietly with straight-backed figures—all except one empty desk in the back row waiting for tomorrow’s contractor.',
      cleanNote: 'The cohort stands intact under a new bell—and your badge fits the podium lock without a sound.',
      scarredNote: 'With prior witnesses silenced, nobody questions why the new substitute never turns around from the board.',
      badgeLine: 'ALDERBROOK NO. 14 · STAFF ID: D. VANCE-MERCER — SUBSTITUTE ON DUTY',
    },
    CONTINUITY: {
      title: 'THE CONTINUITY',
      subtitle: 'ENDING C OF 3 · CYCLE RESET',
      epilogue:
        'Recording every missing 1994 cohort name over the forged Halcyon cipher halts the building’s clockwork. Rain taps gently against your kitchen window once more—the evening SMS from Halstead has not arrived yet, and inside your jacket pocket rests the closed November 14, 1994 attendance register, every line accounted for.',
      cleanNote: 'Your deduced links and spared witnesses broke the Continuity feedback loop without leaving a ghost in Seat 21.',
      scarredNote: 'The loop reset to twilight, though one coffee-stained margin still trembles with a witness you misjudged.',
      badgeLine: 'CONTINUITY ARCHIVE #94-21 · RESTORED — COHORT RECONCILED',
    },
  },
};

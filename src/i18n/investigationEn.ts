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
    readonly consequenceAlienated: (names: string) => string;
    readonly consequenceWitnessAltered: (name: string) => string;
    readonly consequenceUncontained: string;
    readonly profilerHeader: string;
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
      period === 2
        ? 'PERIOD 2 COMPLETE — NOBODY REMEMBERS'
        : 'PERIOD 1 COMPLETE — SOMETHING IS WRONG',
    debriefAdvanceBtn: (nextPeriod) =>
      `Advance to Period ${nextPeriod}: Nobody Remembers`,
    debriefAccuracyCorrectP2:
      'VERDICT CONFIRMED: Room 205 Seat 2 held the duplicated anomaly across both rosters.',
    debriefAccuracyWrongP2:
      'VERDICT COMPROMISED: You isolated an enrolled witness while Samuel Ortiz walked out smiling.',
    caseboardTitleForPeriod: (period) =>
      period === 2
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
    consequenceAlienated: (names) => `Witnesses Refusing Cooperation: ${names}.`,
    consequenceWitnessAltered: (name) =>
      `${name} quietly altered their earlier statement in the log after the wrong removal.`,
    consequenceUncontained:
      'Uncontained Mimicry: An unseen presence slipped across the roster during the panic.',
    profilerHeader: 'HALCYON / BEHAVIORAL OBSERVATION',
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
  },
  dslrEvidence: {
    oliverTitle: 'DSLR Distortion: Second Silhouette Behind Oliver',
    oliverDetail:
      'Camera frame captured a gaunt, unnaturally tall silhouette leaning directly behind Oliver Hayes at Seat 1.',
    samTitle: 'DSLR Distortion: Double Exposure Behind Samuel Ortiz',
    samDetail:
      'Camera frame captured a pale double-exposed silhouette towering directly behind Seat 2 in Classroom 205.',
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
};

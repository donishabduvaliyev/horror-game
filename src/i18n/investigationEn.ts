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
    readonly debriefStatsCaught: string;
    readonly debriefReplayBtn: string;
    readonly debriefExploreBtn: string;
    readonly unauthorizedPhotoCaption: string;
  };
  readonly toasts: {
    readonly evidenceLogged: (title: string) => string;
    readonly quarantineCorrect: (name: string) => string;
    readonly quarantineWrong: (name: string) => string;
    readonly escapeAlert: string;
    readonly blackoutReset: string;
    readonly dslrSubjectLogged: (name: string, anomalous: boolean) => string;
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
    readonly genericTitle: (name: string) => string;
    readonly genericDetail: (name: string) => string;
  };
  readonly contradictions: Readonly<Record<string, string>>;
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
    debriefStatsCaught: 'Blackout Resets',
    debriefReplayBtn: 'Replay Period 1',
    debriefExploreBtn: 'Continue School Shift',
    unauthorizedPhotoCaption: 'Unauthorized Frame — Timestamp 1994-11-14 (You never pressed the shutter)',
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
  },
  dslrEvidence: {
    oliverTitle: 'DSLR Distortion: Second Silhouette Behind Oliver',
    oliverDetail:
      'Camera frame captured a gaunt, unnaturally tall silhouette leaning directly behind Oliver Hayes at Seat 1.',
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
  },
};

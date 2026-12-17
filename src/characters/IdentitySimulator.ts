/** Separates hidden World Truth from Player Evidence, handles Archive/Notebook/DSLR logs & Quarantine fallout. */
import type {
  EvidenceRecord,
  InvestigationState,
  NpcRuntimeState,
  QuarantineOutcome,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { getCharacterProfile, PERIOD_1_CHARACTERS } from './CharacterDatabase.ts';
import { EvidenceManager } from '../investigation/EvidenceManager.ts';

export class IdentitySimulator {
  /** World-truth lookup; UI must never display this directly. */
  static isActualMimic(npcId: string): boolean {
    return Boolean(getCharacterProfile(npcId)?.isMimic);
  }

  static canSubmitQuarantine(state: InvestigationState): boolean {
    return state.periodPhase === 'investigate' && state.evidence.length >= 2;
  }

  static queryArchiveRecord(
    state: InvestigationState,
    recordId: string,
    lang: Language = 'en',
    now = Date.now(),
  ): { state: InvestigationState; evidenceAdded: EvidenceRecord | null } {
    const queried = state.archiveQueriedIds.includes(recordId)
      ? state.archiveQueriedIds
      : [...state.archiveQueriedIds, recordId];

    const entry = getTranslations(lang).investigation.archiveRecords[recordId];
    if (!entry) {
      return {
        state: { ...state, archiveQueriedIds: queried },
        evidenceAdded: null,
      };
    }

    const record: EvidenceRecord = {
      id: `archive_${recordId}`,
      sourceId: 'terminal_204',
      subjectId: recordId,
      category: 'archive',
      classification: recordId === 'emp_1994_daniel' ? 'disputed' : 'verified',
      title: entry.evidenceTitle,
      detail: entry.evidenceDetail,
      discoveredAt: now,
      relatedEvidenceIds: [],
    };
    const res = EvidenceManager.addEvidence({ ...state, archiveQueriedIds: queried }, record);
    return {
      state: res.state,
      evidenceAdded: res.added ? record : null,
    };
  }

  static inspectNotebook(
    state: InvestigationState,
    npcId: string,
    lang: Language = 'en',
    now = Date.now(),
  ): { state: InvestigationState; evidenceAdded: EvidenceRecord | null } {
    const nbIds = state.inspectedNotebookIds.includes(npcId)
      ? state.inspectedNotebookIds
      : [...state.inspectedNotebookIds, npcId];

    const nb = getTranslations(lang).investigation.notebooks[npcId];
    if (!nb) {
      return {
        state: { ...state, inspectedNotebookIds: nbIds },
        evidenceAdded: null,
      };
    }

    const isOliver = npcId === 'stu_204_oliver';
    const record: EvidenceRecord = {
      id: `nb_${npcId}`,
      sourceId: `desk_${npcId}`,
      subjectId: npcId,
      category: 'notebook',
      classification: isOliver ? 'disputed' : 'verified',
      title: nb.evidenceTitle,
      detail: nb.evidenceDetail,
      discoveredAt: now,
      relatedEvidenceIds: isOliver ? ['archive_stu_204_oliver'] : [],
    };
    const res = EvidenceManager.addEvidence({ ...state, inspectedNotebookIds: nbIds }, record);
    return {
      state: res.state,
      evidenceAdded: res.added ? record : null,
    };
  }

  static recordDslrSubjectEvidence(
    state: InvestigationState,
    subjectNpcId: string,
    photoDataUrl: string,
    lang: Language = 'en',
    now = Date.now(),
  ): { state: InvestigationState; evidenceAdded: EvidenceRecord | null; isAnomalous: boolean } {
    const t = getTranslations(lang).investigation;
    const isOliver = subjectNpcId === 'stu_204_oliver';
    const profile = getCharacterProfile(subjectNpcId);
    const name = profile?.name ?? subjectNpcId;

    const record: EvidenceRecord = {
      id: `dslr_${subjectNpcId}`,
      sourceId: 'dslr_camera',
      subjectId: subjectNpcId,
      category: 'dslr',
      classification: 'unverified',
      title: isOliver ? t.dslrEvidence.oliverTitle : t.dslrEvidence.genericTitle(name),
      detail: isOliver ? t.dslrEvidence.oliverDetail : t.dslrEvidence.genericDetail(name),
      discoveredAt: now,
      relatedEvidenceIds: isOliver ? ['archive_stu_204_oliver'] : [],
      photoDataUrl,
    };

    const res = EvidenceManager.addEvidence(state, record);
    return {
      state: res.state,
      evidenceAdded: res.added ? record : null,
      isAnomalous: isOliver,
    };
  }

  /**
   * Execute Quarantine order against a student/teacher and apply immediate narrative & trust fallout.
   */
  static submitQuarantine(
    state: InvestigationState,
    targetNpcId: string,
  ): {
    state: InvestigationState;
    outcome: QuarantineOutcome;
  } {
    const profile = getCharacterProfile(targetNpcId);
    const outcome: QuarantineOutcome = profile?.isMimic ? 'correct_mimic' : 'wrong_innocent';

    const updatedNpcStates: Record<string, NpcRuntimeState> = {};
    for (const [id, npc] of Object.entries(state.npcStates)) {
      if (id === targetNpcId) {
        updatedNpcStates[id] = {
          ...npc,
          quarantined: true,
          vanished: true,
          trust: 0,
        };
        continue;
      }

      if (outcome === 'wrong_innocent') {
        const friendPenalty = profile?.closeFriendIds.includes(id) ? 45 : 24;
        updatedNpcStates[id] = {
          ...npc,
          trust: Math.max(10, npc.trust - friendPenalty),
          suspicion: Math.min(100, npc.suspicion + 30),
        };
      } else {
        updatedNpcStates[id] = {
          ...npc,
          trust: Math.min(100, npc.trust + 8),
        };
      }
    }

    // Also include close friends / teacher reacting defensively if wrong innocent taken
    if (outcome === 'wrong_innocent') {
      for (const p of PERIOD_1_CHARACTERS) {
        if (p.closeFriendIds.includes(targetNpcId) && updatedNpcStates[p.id]) {
          updatedNpcStates[p.id] = {
            ...updatedNpcStates[p.id]!,
            trust: Math.max(5, updatedNpcStates[p.id]!.trust - 20),
          };
        }
      }
    }

    return {
      outcome,
      state: {
        ...state,
        periodPhase: 'quarantine_resolved',
        quarantinedNpcId: targetNpcId,
        quarantineOutcome: outcome,
        npcStates: updatedNpcStates,
        suspectMarks: {
          ...state.suspectMarks,
          [targetNpcId]: 'quarantine',
        },
      },
    };
  }
}

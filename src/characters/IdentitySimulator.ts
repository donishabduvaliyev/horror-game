/** Separates hidden World Truth from Player Evidence, handles Archive/Notebook/DSLR logs & Quarantine fallout. */
import type {
  EvidenceRecord,
  InvestigationState,
  QuarantineOutcome,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { getCharacterProfile } from './CharacterDatabase.ts';
import { EvidenceManager } from '../investigation/EvidenceManager.ts';
import { QuarantineSystem } from '../infection/QuarantineSystem.ts';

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
      subjectId:
        recordId === 'dup_206_sam'
          ? 'stu_205_sam'
          : recordId === 'photo_1994_daniel'
            ? 'tch_301_brennan'
            : recordId === 'halcyon_contract_daniel'
              ? 'emp_1994_daniel'
              : recordId,
      category: 'archive',
      classification:
        recordId === 'emp_1994_daniel' ||
        recordId === 'dup_206_sam' ||
        recordId === 'photo_1994_daniel' ||
        recordId === 'dop_401_daniel' ||
        recordId === 'halcyon_contract_daniel'
          ? 'disputed'
          : 'verified',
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

    const isDisputedNb =
      npcId === 'stu_204_oliver' ||
      npcId === 'stu_205_sam' ||
      npcId === 'stu_206_devon' ||
      npcId === 'stf_301_keller' ||
      npcId === 'stf_301_wade' ||
      npcId === 'dop_401_daniel' ||
      npcId === 'mem_401_arthur' ||
      npcId === 'mem_401_elena';
    const relatedIds =
      npcId === 'stu_204_oliver'
        ? ['archive_stu_204_oliver']
        : npcId === 'stu_205_sam'
          ? ['archive_stu_205_sam', 'archive_dup_206_sam']
          : npcId === 'stu_206_devon'
            ? ['archive_dup_206_sam']
            : npcId === 'stf_301_keller' || npcId === 'stf_301_wade'
              ? ['archive_tch_301_brennan']
              : npcId === 'dop_401_daniel' ||
                  npcId === 'mem_401_arthur' ||
                  npcId === 'mem_401_elena'
                ? ['archive_dop_401_daniel']
                : [];
    const record: EvidenceRecord = {
      id: `nb_${npcId}`,
      sourceId: `desk_${npcId}`,
      subjectId:
        npcId === 'stu_206_devon'
          ? 'stu_205_sam'
          : npcId === 'stf_301_keller' || npcId === 'stf_301_wade'
            ? 'tch_301_brennan'
            : npcId === 'mem_401_arthur' || npcId === 'mem_401_elena'
              ? 'dop_401_daniel'
              : npcId,
      category: 'notebook',
      classification: isDisputedNb ? 'disputed' : 'verified',
      title: nb.evidenceTitle,
      detail: nb.evidenceDetail,
      discoveredAt: now,
      relatedEvidenceIds: relatedIds,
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
    const profile = getCharacterProfile(subjectNpcId);
    const isAnomalous =
      state.infectionMap[subjectNpcId]?.identityStatus === 'mimic' ||
      Boolean(profile?.isMimic);
    const name = profile?.name ?? subjectNpcId;

    const title =
      subjectNpcId === 'stu_204_oliver'
        ? t.dslrEvidence.oliverTitle
        : subjectNpcId === 'stu_205_sam'
          ? t.dslrEvidence.samTitle
          : subjectNpcId === 'tch_301_brennan'
            ? t.dslrEvidence.brennanTitle
            : subjectNpcId === 'dop_401_daniel'
              ? t.dslrEvidence.danielDoubleTitle
              : isAnomalous
                ? t.dslrEvidence.oliverTitle
                : t.dslrEvidence.genericTitle(name);
    const detail =
      subjectNpcId === 'stu_204_oliver'
        ? t.dslrEvidence.oliverDetail
        : subjectNpcId === 'stu_205_sam'
          ? t.dslrEvidence.samDetail
          : subjectNpcId === 'tch_301_brennan'
            ? t.dslrEvidence.brennanDetail
            : subjectNpcId === 'dop_401_daniel'
              ? t.dslrEvidence.danielDoubleDetail
              : isAnomalous
                ? t.dslrEvidence.oliverDetail
                : t.dslrEvidence.genericDetail(name);

    const record: EvidenceRecord = {
      id: `dslr_${subjectNpcId}`,
      sourceId: 'dslr_camera',
      subjectId: subjectNpcId,
      category: 'dslr',
      classification: 'unverified',
      title,
      detail,
      discoveredAt: now,
      relatedEvidenceIds: isAnomalous ? [`archive_${subjectNpcId}`] : [],
      photoDataUrl,
    };

    const res = EvidenceManager.addEvidence(state, record);
    return {
      state: res.state,
      evidenceAdded: res.added ? record : null,
      isAnomalous,
    };
  }

  /**
   * Execute Quarantine order against a student/teacher and apply immediate narrative & trust fallout.
   */
  static submitQuarantine(
    state: InvestigationState,
    targetNpcId: string,
    lang: Language = 'en',
    now = Date.now(),
  ): {
    state: InvestigationState;
    outcome: QuarantineOutcome;
  } {
    const res = QuarantineSystem.executeQuarantine(state, targetNpcId, lang, now);
    return {
      state: res.state,
      outcome: res.outcome,
    };
  }
}

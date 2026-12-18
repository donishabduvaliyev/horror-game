/** Deterministic 3-Question Interrogation engine updating NPC trust, suspicion, dialogue log & Caseboard evidence. */
import type {
  EvidenceRecord,
  InterrogationTopic,
  InvestigationState,
  NpcRuntimeState,
} from '../core/GameState.ts';
import { getTranslations } from '../i18n/I18nManager.ts';
import type { Language } from '../i18n/types.ts';
import { EvidenceManager } from '../investigation/EvidenceManager.ts';
import { getCharacterProfile } from './CharacterDatabase.ts';

export const MAX_QUESTIONS_PER_NPC = 3;

export interface InterrogationResult {
  readonly state: InvestigationState;
  readonly reply: string;
  readonly evidenceAdded: EvidenceRecord | null;
  readonly refused: boolean;
  readonly repeatedMemoryGlitch?: boolean;
  readonly impersonatorGlitch?: boolean;
}

export class DialogueSystem {
  static getRemainingQuestions(npcState: NpcRuntimeState): number {
    return Math.max(0, MAX_QUESTIONS_PER_NPC - npcState.questionsAsked);
  }

  static askQuestion(
    state: InvestigationState,
    npcId: string,
    topic: InterrogationTopic,
    lang: Language = 'en',
    now = Date.now(),
  ): InterrogationResult {
    const npc = state.npcStates[npcId];
    const copy = getTranslations(lang).investigation.interrogations[npcId];
    if (!npc || !copy || npc.vanished || npc.quarantined) {
      return {
        state,
        reply: '...',
        evidenceAdded: null,
        refused: true,
      };
    }

    const isActualMimic =
      state.infectionMap[npcId]?.identityStatus === 'mimic' ||
      Boolean(getCharacterProfile(npcId)?.isMimic);

    // If trust dropped critically low or cooperation collapsed after an unfair quarantine, NPC refuses further questions
    const refusedFlag = Boolean(state.infectionMap[npcId]?.refusedCooperation);
    if ((npc.trust <= 25 || refusedFlag) && !isActualMimic) {
      return {
        state,
        reply: copy.refusedReply,
        evidenceAdded: null,
        refused: true,
      };
    }

    // Re-reading an already-asked topic costs 0 budget and replays the recorded answer
    const topicCopy = copy.topics[topic];
    if (npc.askedTopics.includes(topic)) {
      if (state.period >= 2 && isActualMimic) {
        const glitchPrefix = getTranslations(lang).investigation.labels.repeatGlitchPrefix;
        return {
          state,
          reply: `${topicCopy.reply} ${glitchPrefix}`,
          evidenceAdded: null,
          refused: false,
          repeatedMemoryGlitch: true,
        };
      }
      return {
        state,
        reply: topicCopy.reply,
        evidenceAdded: null,
        refused: false,
      };
    }

    if (npc.questionsAsked >= MAX_QUESTIONS_PER_NPC) {
      return {
        state,
        reply: copy.refusedReply,
        evidenceAdded: null,
        refused: true,
      };
    }

    const isImpersonated = state.activeImpersonatorNpcId === npcId;
    const impersonatorSuffix = getTranslations(lang).investigation.labels.impersonatorGlitchSuffix;
    const finalReply = isImpersonated
      ? `${topicCopy.reply}${impersonatorSuffix}`
      : topicCopy.reply;

    const updatedNpc: NpcRuntimeState = {
      ...npc,
      questionsAsked: npc.questionsAsked + 1,
      askedTopics: [...npc.askedTopics, topic],
      trust: Math.max(0, npc.trust - 3),
      suspicion:
        isActualMimic && topic !== 'peers'
          ? Math.min(100, npc.suspicion + 15)
          : npc.suspicion,
      dialogueLog: [
        ...npc.dialogueLog,
        {
          topic,
          question: topicCopy.question,
          reply: finalReply,
        },
      ],
    };

    const nextInv: InvestigationState = {
      ...state,
      npcStates: {
        ...state.npcStates,
        [npcId]: updatedNpc,
      },
    };

    const isDisputedRecord =
      (isActualMimic && (topic === 'personal' || topic === 'lesson')) ||
      (npcId === 'tch_205_hale' && topic === 'peers') ||
      (npcId === 'tch_401_mercer' && topic === 'lesson');
    const classification = isDisputedRecord
      ? 'disputed'
      : isActualMimic
        ? 'unverified'
        : 'verified';

    const subjectId =
      npcId === 'tch_204_vance' && topic === 'lesson'
        ? 'stu_204_oliver'
        : (npcId === 'tch_205_hale' ||
              npcId === 'stu_205_nora' ||
              npcId === 'stu_206_iris' ||
              npcId === 'stu_205_claire') &&
            topic === 'peers'
          ? 'stu_205_sam'
          : (npcId === 'stf_301_keller' ||
                npcId === 'stf_301_wade' ||
                npcId === 'stf_301_cross') &&
              topic === 'peers'
            ? 'tch_301_brennan'
            : (npcId === 'mem_401_clara' ||
                  npcId === 'mem_401_arthur' ||
                  npcId === 'mem_401_elena') &&
                topic === 'peers'
              ? 'dop_401_daniel'
              : npcId === 'tch_401_mercer' && topic === 'lesson'
                ? 'emp_1994_daniel'
                : npcId;

    const record: EvidenceRecord = {
      id: `talk_${npcId}_${topic}`,
      sourceId: npcId,
      subjectId,
      category: 'interrogation',
      classification,
      title: topicCopy.evidenceTitle,
      detail: topicCopy.evidenceDetail,
      discoveredAt: now,
      relatedEvidenceIds: isDisputedRecord ? [`archive_${subjectId}`] : [],
    };

    const evRes = EvidenceManager.addEvidence(nextInv, record);
    return {
      state: evRes.state,
      reply: finalReply,
      evidenceAdded: evRes.added ? record : null,
      refused: false,
      ...(isImpersonated ? { impersonatorGlitch: true } : {}),
    };
  }
}

/** Live 3D Face-to-Face Visual Interrogation Cinema Overlay (Zero opaque modal — watch NPC posture & eyes). */
import type { InterrogationTopic, InvestigationState } from '../../core/GameState.ts';
import { getCharacterProfile, getLocalizedRoleLabel } from '../../characters/CharacterDatabase.ts';
import { DialogueSystem, MAX_QUESTIONS_PER_NPC } from '../../characters/DialogueSystem.ts';
import type { Language } from '../../i18n/types.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export class InterrogationPanel {
  private readonly root: HTMLDivElement;
  private activeNpcId: string | null = null;
  private activeAskHandler: ((topic: InterrogationTopic) => void) | null = null;
  private readonly keyHandler: (e: KeyboardEvent) => void;

  constructor(parent: HTMLElement) {
    ensurePanelStyles();
    this.root = document.createElement('div');
    this.root.className = 'tla-panel-backdrop tla-talk-backdrop hidden';
    parent.appendChild(this.root);

    this.keyHandler = (e: KeyboardEvent): void => {
      if (!this.isOpen() || !this.activeAskHandler) return;
      if (e.code === 'Digit1') {
        e.preventDefault();
        this.activeAskHandler('personal');
      } else if (e.code === 'Digit2') {
        e.preventDefault();
        this.activeAskHandler('lesson');
      } else if (e.code === 'Digit3') {
        e.preventDefault();
        this.activeAskHandler('peers');
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.keyHandler);
    }
  }

  isOpen(): boolean {
    return !this.root.classList.contains('hidden');
  }

  getActiveNpcId(): string | null {
    return this.isOpen() ? this.activeNpcId : null;
  }

  close(): void {
    this.root.classList.add('hidden');
    this.activeNpcId = null;
    this.activeAskHandler = null;
  }

  open(
    npcId: string,
    inv: InvestigationState,
    lang: Language,
    callbacks: {
      onAskTopic: (npcId: string, topic: InterrogationTopic) => void;
      onClose: () => void;
    },
    lastReplyNotice?: string,
  ): void {
    this.activeNpcId = npcId;
    this.activeAskHandler = (topic: InterrogationTopic) => callbacks.onAskTopic(npcId, topic);
    this.root.classList.remove('hidden');

    const profile = getCharacterProfile(npcId);
    const npcState = inv.npcStates[npcId];
    const t = getTranslations(lang).investigation;
    const copy = t.interrogations[npcId];
    if (!profile || !npcState || !copy) {
      this.close();
      callbacks.onClose();
      return;
    }

    const remaining = DialogueSystem.getRemainingQuestions(npcState);
    const demeanor =
      npcState.trust <= 30
        ? t.labels.demeanorDefensive
        : npcState.suspicion >= 25 || npcState.trust < 55
          ? t.labels.demeanorNervous
          : t.labels.demeanorCalm;

    const topicButtons: Array<{ key: string; topic: InterrogationTopic; label: string }> = [
      { key: '1', topic: 'personal', label: t.labels.topicPersonal },
      { key: '2', topic: 'lesson', label: t.labels.topicLesson },
      { key: '3', topic: 'peers', label: t.labels.topicPeers },
    ];

    const lastLog = npcState.dialogueLog[npcState.dialogueLog.length - 1];
    const spokenLine = lastReplyNotice ?? lastLog?.reply ?? copy.intro;
    const activeQuestion = lastLog && !lastReplyNotice ? lastLog.question : null;

    this.root.innerHTML = `
      <div class="tla-talk-cinema">
        <div class="tla-talk-sub-box">
          <div class="tla-talk-meta">
            <span>${this.esc(profile.name)} · ${this.esc(profile.code)} · ${this.esc(getLocalizedRoleLabel(profile.role, lang))}</span>
            <span>${this.esc(t.labels.trustLabel)}: <b>${this.esc(demeanor)}</b> · ${this.esc(t.labels.questionsLeft(remaining, MAX_QUESTIONS_PER_NPC))}</span>
          </div>
          ${activeQuestion ? `<div style="font-size:11px;color:#b89e69;margin-bottom:4px;">&gt; ${this.esc(activeQuestion)}</div>` : ''}
          <div class="tla-talk-line">${this.esc(spokenLine)}</div>
        </div>

        <div class="tla-talk-prompts">
          ${topicButtons
            .map(({ key, topic, label }) => {
              const asked = npcState.askedTopics.includes(topic);
              return `<button class="tla-talk-choice ${asked ? 'asked' : ''}" data-topic="${topic}">
                <span>[${key}] ${this.esc(label)}</span>
                <span style="font-size:9px;opacity:0.7;">${asked ? '✓' : '▸'}</span>
              </button>`;
            })
            .join('')}
          <button id="tla-talk-close" class="tla-talk-leave">${this.esc(t.labels.closeBtn)}</button>
        </div>
      </div>
    `;

    this.root.querySelector('#tla-talk-close')?.addEventListener('click', () => {
      this.close();
      callbacks.onClose();
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const topic = btn.dataset.topic as InterrogationTopic;
        callbacks.onAskTopic(npcId, topic);
      });
    });
  }

  private esc(s: string): string {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
  }
}

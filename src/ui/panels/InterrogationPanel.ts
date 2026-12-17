/** Field Interrogation Modal (3-Question budget, trust/suspicion demeanor, deterministic evidence capture). */
import type { InterrogationTopic, InvestigationState } from '../../core/GameState.ts';
import { getCharacterProfile, getLocalizedRoleLabel } from '../../characters/CharacterDatabase.ts';
import { DialogueSystem, MAX_QUESTIONS_PER_NPC } from '../../characters/DialogueSystem.ts';
import type { Language } from '../../i18n/types.ts';
import { getTranslations } from '../../i18n/I18nManager.ts';
import { ensurePanelStyles } from './PanelStyles.ts';

export class InterrogationPanel {
  private readonly root: HTMLDivElement;
  private activeNpcId: string | null = null;

  constructor(parent: HTMLElement) {
    ensurePanelStyles();
    this.root = document.createElement('div');
    this.root.className = 'tla-panel-backdrop hidden';
    parent.appendChild(this.root);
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

    const topicButtons: Array<{ topic: InterrogationTopic; label: string }> = [
      { topic: 'personal', label: t.labels.topicPersonal },
      { topic: 'lesson', label: t.labels.topicLesson },
      { topic: 'peers', label: t.labels.topicPeers },
    ];

    this.root.innerHTML = `
      <div class="tla-panel-card tla-talk-card">
        <div class="tla-panel-hdr">
          <div>
            <div class="tla-panel-title">${t.labels.interrogationTitle} — ${this.esc(profile.name)}</div>
            <div class="tla-panel-sub">${this.esc(profile.code)} · ${this.esc(getLocalizedRoleLabel(profile.role, lang))}</div>
          </div>
          <button id="tla-talk-close" class="tla-pbtn">${t.labels.closeBtn}</button>
        </div>
        <div class="tla-talk-stats">
          <span>${this.esc(t.labels.questionsLeft(remaining, MAX_QUESTIONS_PER_NPC))}</span>
          <span>${this.esc(t.labels.trustLabel)}: <b>${this.esc(demeanor)}</b></span>
        </div>
        <div class="tla-talk-intro">${this.esc(copy.intro)}</div>
        <div class="tla-talk-topics">
          ${topicButtons
            .map(({ topic, label }) => {
              const asked = npcState.askedTopics.includes(topic);
              return `<button class="tla-pbtn ${asked ? 'active' : 'primary'}" data-topic="${topic}">${this.esc(label)}</button>`;
            })
            .join('')}
        </div>
        ${
          lastReplyNotice
            ? `<div class="tla-talk-entry" style="margin-bottom:10px;border-color:#b89e69;"><div class="tla-talk-r">${this.esc(lastReplyNotice)}</div></div>`
            : ''
        }
        <div class="tla-talk-log">
          ${npcState.dialogueLog
            .map(
              (entry) => `
            <div class="tla-talk-entry">
              <div class="tla-talk-q">${this.esc(entry.question)}</div>
              <div class="tla-talk-r">${this.esc(entry.reply)}</div>
            </div>
          `,
            )
            .join('')}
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

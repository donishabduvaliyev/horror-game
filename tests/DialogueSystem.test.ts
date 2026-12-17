import { describe, expect, it } from 'vitest';
import { DialogueSystem, MAX_QUESTIONS_PER_NPC } from '../src/characters/DialogueSystem.ts';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';

describe('DialogueSystem', () => {
  it('enforces the 3-question budget and replays asked topics without extra cost', () => {
    let inv = createDefaultInvestigationState(19941114);
    expect(MAX_QUESTIONS_PER_NPC).toBe(3);

    const q1 = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'personal', 'en', 10);
    expect(q1.refused).toBe(false);
    expect(q1.evidenceAdded?.id).toBe('talk_stu_204_oliver_personal');
    expect(DialogueSystem.getRemainingQuestions(q1.state.npcStates['stu_204_oliver']!)).toBe(2);
    inv = q1.state;

    // Replaying an already asked topic costs 0 budget and emits no duplicate evidence
    const replay = DialogueSystem.askQuestion(inv, 'stu_204_oliver', 'personal', 'en', 20);
    expect(replay.refused).toBe(false);
    expect(replay.reply).toBe(q1.reply);
    expect(replay.evidenceAdded).toBeNull();
    expect(DialogueSystem.getRemainingQuestions(replay.state.npcStates['stu_204_oliver']!)).toBe(2);

    const q2 = DialogueSystem.askQuestion(replay.state, 'stu_204_oliver', 'lesson', 'en', 30);
    const q3 = DialogueSystem.askQuestion(q2.state, 'stu_204_oliver', 'peers', 'en', 40);
    expect(q3.refused).toBe(false);
    expect(DialogueSystem.getRemainingQuestions(q3.state.npcStates['stu_204_oliver']!)).toBe(0);
    expect(q3.state.npcStates['stu_204_oliver']!.dialogueLog).toHaveLength(3);
  });

  it('causes close friends to refuse cooperation when trust drops <= 25 after wrong quarantine', () => {
    const base = createDefaultInvestigationState(19941114);
    const afterWrongVote = IdentitySimulator.submitQuarantine(base, 'stu_204_maya').state;

    const evelynAsk = DialogueSystem.askQuestion(afterWrongVote, 'stu_204_evelyn', 'personal', 'en', 50);
    expect(evelynAsk.refused).toBe(true);
    expect(evelynAsk.evidenceAdded).toBeNull();
  });
});

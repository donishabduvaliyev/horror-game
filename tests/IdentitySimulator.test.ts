import { describe, expect, it } from 'vitest';
import { IdentitySimulator } from '../src/characters/IdentitySimulator.ts';
import { createDefaultInvestigationState } from '../src/core/GameState.ts';
import { createRng, hashStringToSeed } from '../src/core/SeededRng.ts';
import { pickFarthestHuntCorner } from '../src/investigation/EscapeHuntHelper.ts';

describe('IdentitySimulator & SeededRng', () => {
  it('identifies only Oliver Hayes as the actual mimic in Period 1', () => {
    expect(IdentitySimulator.isActualMimic('stu_204_oliver')).toBe(true);
    expect(IdentitySimulator.isActualMimic('stu_204_maya')).toBe(false);
    expect(IdentitySimulator.isActualMimic('tch_204_vance')).toBe(false);
  });

  it('logs archive dossiers, unlocks quarantine at >= 2 evidence, and flags redacted 1994 entry as disputed', () => {
    let inv = createDefaultInvestigationState(19941114);
    expect(IdentitySimulator.canSubmitQuarantine(inv)).toBe(false);

    const r1 = IdentitySimulator.queryArchiveRecord(inv, 'stu_204_oliver', 'en', 100);
    expect(r1.evidenceAdded?.id).toBe('archive_stu_204_oliver');
    expect(r1.evidenceAdded?.classification).toBe('verified');
    inv = r1.state;
    expect(IdentitySimulator.canSubmitQuarantine(inv)).toBe(false);

    const r2 = IdentitySimulator.queryArchiveRecord(inv, 'emp_1994_daniel', 'en', 200);
    expect(r2.evidenceAdded?.id).toBe('archive_emp_1994_daniel');
    expect(r2.evidenceAdded?.classification).toBe('disputed');
    inv = r2.state;
    expect(IdentitySimulator.canSubmitQuarantine(inv)).toBe(true);
    expect(inv.archiveQueriedIds).toEqual(['stu_204_oliver', 'emp_1994_daniel']);
  });

  it('inspects notebooks and records DSLR subject anomaly for Oliver only', () => {
    let inv = createDefaultInvestigationState(19941114);
    const nb = IdentitySimulator.inspectNotebook(inv, 'stu_204_oliver', 'en', 300);
    expect(nb.evidenceAdded?.classification).toBe('disputed');
    inv = nb.state;
    expect(inv.inspectedNotebookIds).toContain('stu_204_oliver');

    const dslrOliver = IdentitySimulator.recordDslrSubjectEvidence(
      inv,
      'stu_204_oliver',
      'data:image/jpeg;base64,AAA',
      'en',
      400,
    );
    expect(dslrOliver.isAnomalous).toBe(true);
    expect(dslrOliver.evidenceAdded?.photoDataUrl).toBe('data:image/jpeg;base64,AAA');

    const dslrMaya = IdentitySimulator.recordDslrSubjectEvidence(
      dslrOliver.state,
      'stu_204_maya',
      'data:image/jpeg;base64,BBB',
      'en',
      500,
    );
    expect(dslrMaya.isAnomalous).toBe(false);
    expect(dslrMaya.evidenceAdded?.classification).toBe('unverified');
  });

  it('resolves quarantine correctly for Oliver vs wrongly for Maya with friend trust penalty', () => {
    const base = createDefaultInvestigationState(19941114);

    const win = IdentitySimulator.submitQuarantine(base, 'stu_204_oliver');
    expect(win.outcome).toBe('correct_mimic');
    expect(win.state.periodPhase).toBe('quarantine_resolved');
    expect(win.state.npcStates['stu_204_oliver']?.vanished).toBe(true);
    expect(win.state.npcStates['stu_204_maya']?.trust).toBeGreaterThan(base.npcStates['stu_204_maya']!.trust);

    const fail = IdentitySimulator.submitQuarantine(base, 'stu_204_maya');
    expect(fail.outcome).toBe('wrong_innocent');
    expect(fail.state.npcStates['stu_204_maya']?.quarantined).toBe(true);
    // Maya is close friend with Evelyn -> double drop brings Evelyn <= 25 (will refuse questions!)
    expect(fail.state.npcStates['stu_204_evelyn']?.trust).toBeLessThanOrEqual(25);
  });

  it('produces identical sequences for identical seeds in SeededRng', () => {
    const s1 = hashStringToSeed('alderbrook-period-1');
    const s2 = hashStringToSeed('alderbrook-period-1');
    expect(s1).toBe(s2);

    const rngA = createRng(s1);
    const rngB = createRng(s2);
    const seqA = [rngA(), rngA(), rngA(), rngA()];
    const seqB = [rngB(), rngB(), rngB(), rngB()];
    expect(seqA).toEqual(seqB);
  });

  it('picks a far-side hunt corner at least 4m away across Classroom 204 positions', () => {
    const spots: Array<readonly [number, number]> = [
      [-3.35, 2.6], // entrance
      [-2.0, -1.13], // Oliver's desk
      [-3.45, -2.55], // CRT Archive Terminal
      [0.4, -2.5], // chalkboard front
    ];
    for (const [px, pz] of spots) {
      const corner = pickFarthestHuntCorner(px, pz);
      const dist = Math.hypot(px - corner[0], pz - corner[2]);
      expect(dist).toBeGreaterThanOrEqual(4.0);
    }
  });
});

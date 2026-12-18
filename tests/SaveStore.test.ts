import { beforeEach, describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/core/GameState.ts';
import { SaveStore } from '../src/persistence/SaveStore.ts';

describe('SaveStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and restores GameStateSnapshot cleanly via LocalStorage and handles missing IndexedDB safely', async () => {
    const store = new SaveStore();
    expect(store.loadState()).toBeNull();

    const snap = createInitialGameState(5555);
    store.saveState(snap);
    const loaded = store.loadState();
    expect(loaded).toEqual(snap);

    expect(await store.loadPhotos()).toEqual([]);
    await store.clearPhotos();

    store.clearAll();
    expect(store.loadState()).toBeNull();
  });

  it('hydrates legacy v2 saves missing Milestone 2–3 investigation slices cleanly', () => {
    const store = new SaveStore();
    const full = createInitialGameState(7777);
    const {
      linkedDeductions: _ld,
      infectionMap: _im,
      quarantineConsequences: _qc,
      profiler: _pr,
      tamperedRecordIds: _tr,
      activeImpersonatorNpcId: _ai,
      periodHistory: _ph,
      ...legacyInv
    } = full.investigation;
    window.localStorage.setItem(
      'tla_save_v1',
      JSON.stringify({ ...full, investigation: legacyInv }),
    );

    const restored = store.loadState();
    expect(restored).not.toBeNull();
    expect(restored!.investigation.linkedDeductions).toEqual([]);
    expect(restored!.investigation.quarantineConsequences).toEqual([]);
    expect(restored!.investigation.profiler.countermeasure).toBe('corrupt_dslr');
    expect(restored!.investigation.infectionMap['stu_204_oliver']?.identityStatus).toBe('mimic');
    expect(restored!.investigation.tamperedRecordIds).toEqual([]);
    expect(restored!.investigation.activeImpersonatorNpcId).toBeNull();
    expect(restored!.investigation.periodHistory).toEqual([]);
  });
});

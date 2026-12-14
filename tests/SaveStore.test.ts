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
});

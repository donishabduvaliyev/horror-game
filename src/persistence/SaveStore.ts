/** Persistence layer: LocalStorage state snapshots + IndexedDB photo roll (with safe test fallbacks). */
import { createInitialGameState, type GameStateSnapshot } from '../core/GameState.ts';
import type { CapturedPhoto } from '../camera-tool/PhotoAnomalySystem.ts';

const STATE_KEY = 'tla_save_v1';
const DB_NAME = 'tla_photos_v1';
const STORE_NAME = 'photos';

export class SaveStore {
  saveState(snapshot: GameStateSnapshot): void {
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore quota/private-mode storage errors
    }
  }

  loadState(): GameStateSnapshot | null {
    try {
      const raw = window.localStorage.getItem(STATE_KEY);
      if (!raw) return null;
      const base = createInitialGameState();
      const parsed = JSON.parse(raw) as Partial<GameStateSnapshot>;
      const parsedInv = parsed.investigation;
      return {
        ...base,
        ...parsed,
        ledger: {
          ...base.ledger,
          ...(parsed.ledger ?? {}),
        },
        investigation: {
          ...base.investigation,
          ...(parsedInv ?? {}),
          npcStates: {
            ...base.investigation.npcStates,
            ...(parsedInv?.npcStates ?? {}),
          },
          suspectMarks: {
            ...base.investigation.suspectMarks,
            ...(parsedInv?.suspectMarks ?? {}),
          },
          dominantToolCounts: {
            ...base.investigation.dominantToolCounts,
            ...(parsedInv?.dominantToolCounts ?? {}),
          },
          linkedDeductions: parsedInv?.linkedDeductions ?? base.investigation.linkedDeductions,
          infectionMap: {
            ...base.investigation.infectionMap,
            ...(parsedInv?.infectionMap ?? {}),
          },
          quarantineConsequences:
            parsedInv?.quarantineConsequences ?? base.investigation.quarantineConsequences,
          profiler: parsedInv?.profiler
            ? { ...base.investigation.profiler, ...parsedInv.profiler }
            : base.investigation.profiler,
          tamperedRecordIds:
            parsedInv?.tamperedRecordIds ?? base.investigation.tamperedRecordIds,
          activeImpersonatorNpcId:
            parsedInv?.activeImpersonatorNpcId ?? base.investigation.activeImpersonatorNpcId,
          periodHistory:
            parsedInv?.periodHistory ?? base.investigation.periodHistory,
        },
      };
    } catch {
      return null;
    }
  }

  clearAll(): void {
    try {
      window.localStorage.removeItem(STATE_KEY);
    } catch {
      // Ignore
    }
    void this.clearPhotos();
  }

  async clearPhotos(): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const db = await this.openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async savePhoto(photo: CapturedPhoto): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const db = await this.openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async loadPhotos(): Promise<CapturedPhoto[]> {
    if (typeof indexedDB === 'undefined') return [];
    const db = await this.openDb();
    if (!db) return [];
    return new Promise<CapturedPhoto[]>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as CapturedPhoto[]) || []);
      req.onerror = () => resolve([]);
    });
  }

  private openDb(): Promise<IDBDatabase | null> {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
}

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Database } from '@/types';
import { createSeed, DB_VERSION } from '@/data/mock/seed';

/**
 * The "database" of the demo: a single Zustand store persisted in localStorage.
 *
 * Rules:
 *  - Components READ from this store through stable selectors, e.g. useDb((s) => s.matches)
 *    and derive filtered lists with useMemo. Never return a freshly filtered array from a selector.
 *  - Components WRITE only through the service layer (src/services), never directly.
 */
export interface DbState extends Database {
  /** Replace the whole database with a fresh seed. */
  reset: () => void;
}

export const DB_STORAGE_KEY = 'playmatch.db';

export const useDb = create<DbState>()(
  persist(
    (set) => ({
      ...createSeed(),
      reset: () => set({ ...createSeed() }),
    }),
    {
      name: DB_STORAGE_KEY,
      version: DB_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ reset: _reset, ...data }) => data,
      migrate: () => createSeed() as unknown as DbState,
    },
  ),
);

/** Low-level write access for the mock service layer only. */
export const db = {
  get: () => useDb.getState(),
  set: (partial: Partial<Database> | ((s: Database) => Partial<Database>)) =>
    useDb.setState(partial as Partial<DbState> | ((s: DbState) => Partial<DbState>)),
};

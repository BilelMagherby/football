import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SessionState {
  userId: string | null;
  setUserId: (id: string | null) => void;
}

/** Demo session — persisted in localStorage. This is NOT secure authentication. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      userId: null,
      setUserId: (userId) => set({ userId }),
    }),
    { name: 'playmatch.session' },
  ),
);

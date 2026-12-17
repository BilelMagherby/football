import { db } from '@/store/db';
import { useSession } from '@/store/session';
import type { Activity, AppNotification, ServiceResult, User } from '@/types';
import { uid, sleep } from '@/utils/cn';

/** Simulated network latency so loading states are visible. */
export const latency = (ms = 250) => sleep(ms + Math.random() * 150);

export const ok = <T>(data: T): ServiceResult<T> => ({ ok: true, data });
export const fail = <T = never>(error: string): ServiceResult<T> => ({ ok: false, error });

export const nowIso = () => new Date().toISOString();

export function currentUser(): User | undefined {
  const id = useSession.getState().userId;
  return id ? db.get().users.find((u) => u.id === id) : undefined;
}

export function requireUser(): User | null {
  const u = currentUser();
  return u && u.active ? u : null;
}

export function playerToUserId(playerId: string): string | undefined {
  return db.get().players.find((p) => p.id === playerId)?.userId;
}

export function playerName(playerId: string): string {
  return db.get().players.find((p) => p.id === playerId)?.name ?? 'Joueur';
}

export function pushNotification(
  userId: string | undefined,
  n: Omit<AppNotification, 'id' | 'userId' | 'read' | 'createdAt' | 'title' | 'message'> & {
    key: string;
    vars?: Record<string, string | number>;
  },
) {
  if (!userId) return;
  const { key, vars, ...rest } = n;
  const notification: AppNotification = {
    id: uid('n'),
    userId,
    read: false,
    createdAt: nowIso(),
    title: key,
    message: key,
    i18n: { title: `notify.${key}.title`, message: `notify.${key}.message`, vars },
    ...rest,
  };
  db.set((s) => ({ notifications: [notification, ...s.notifications] }));
}

export function logActivity(userId: string, kind: Activity['kind'], text: string) {
  db.set((s) => ({ activities: [{ id: uid('a'), userId, kind, text, createdAt: nowIso() }, ...s.activities].slice(0, 300) }));
}

/** Immutable helper: replace one item by id. */
export function replaceById<T extends { id: string }>(
  list: T[],
  id: string,
  patch: NoInfer<Partial<T>> | ((item: T) => T),
): T[] {
  return list.map((item) => (item.id === id ? (typeof patch === 'function' ? patch(item) : { ...item, ...patch }) : item));
}

/** Wraps a localStorage write that may exceed quota. */
export function safeWrite(fn: () => void): ServiceResult<void> {
  try {
    fn();
    return ok(undefined);
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') return fail('errors.storageFull');
    return fail('errors.generic');
  }
}

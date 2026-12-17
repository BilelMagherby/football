import { useMemo } from 'react';
import { useDb } from '@/store/db';
import { useSession } from '@/store/session';
import type { Role } from '@/types';

export function dashboardPathFor(role?: Role): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'stadium_owner':
      return '/owner/dashboard';
    case 'team_manager':
      return '/team/dashboard';
    default:
      return '/dashboard';
  }
}

export function useAuth() {
  const userId = useSession((s) => s.userId);
  const users = useDb((s) => s.users);
  const players = useDb((s) => s.players);
  const notifications = useDb((s) => s.notifications);
  const conversations = useDb((s) => s.conversations);

  const user = useMemo(() => (userId ? users.find((u) => u.id === userId) : undefined), [userId, users]);
  const player = useMemo(() => (user?.playerId ? players.find((p) => p.id === user.playerId) : undefined), [user, players]);

  const unreadNotifications = useMemo(
    () => (user ? notifications.filter((n) => n.userId === user.id && !n.read).length : 0),
    [user, notifications],
  );
  const unreadMessages = useMemo(
    () =>
      user
        ? conversations
            .filter((c) => c.userId === user.id)
            .reduce((acc, c) => acc + c.messages.filter((m) => m.from === 'them' && !m.read).length, 0)
        : 0,
    [user, conversations],
  );

  return {
    user,
    player,
    isAuthenticated: Boolean(user && user.active),
    dashboardPath: dashboardPathFor(user?.role),
    unreadNotifications,
    unreadMessages,
  };
}

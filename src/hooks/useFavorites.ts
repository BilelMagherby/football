import { useMemo } from 'react';
import { useDb } from '@/store/db';
import { EMPTY_FAVORITES } from '@/data/mock/seed';
import { useAuth } from './useAuth';

export function useFavorites() {
  const { user } = useAuth();
  const favMap = useDb((s) => s.favorites);
  return useMemo(() => (user ? favMap[user.id] ?? EMPTY_FAVORITES : EMPTY_FAVORITES), [user, favMap]);
}

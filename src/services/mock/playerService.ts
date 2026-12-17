import { db } from '@/store/db';
import type { Availability, City, Format, Player, Position, PreferredFoot, Review, ServiceResult, SkillLevel } from '@/types';
import { average, uid } from '@/utils/cn';
import { EMPTY_FAVORITES } from '@/data/mock/seed';
import { fail, latency, logActivity, nowIso, ok, playerToUserId, pushNotification, replaceById, requireUser } from './helpers';

export interface PlayerProfileInput {
  name?: string;
  position?: Position;
  secondaryPosition?: Position;
  city?: City;
  level?: SkillLevel;
  preferredFoot?: PreferredFoot;
  age?: number;
  height?: number;
  bio?: string;
  availability?: Availability[];
  formats?: Format[];
  available?: boolean;
  avatar?: string;
}

export const playerService = {
  async updateProfile(input: PlayerProfileInput): Promise<ServiceResult<Player>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (!me.playerId) return fail('errors.noPlayerProfile');
    db.set((s) => ({
      players: replaceById(s.players, me.playerId!, input),
      users: replaceById(s.users, me.id, {
        ...(input.name ? { name: input.name } : {}),
        ...(input.city ? { city: input.city } : {}),
        ...(input.avatar ? { avatar: input.avatar } : {}),
      }),
    }));
    logActivity(me.id, 'profile', 'Profil joueur mis à jour');
    return ok(db.get().players.find((p) => p.id === me.playerId)!);
  },

  async toggleFavorite(playerId: string): Promise<ServiceResult<boolean>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const fav = db.get().favorites[me.id] ?? EMPTY_FAVORITES;
    const saved = fav.players.includes(playerId);
    const next = { ...fav, players: saved ? fav.players.filter((x) => x !== playerId) : [...fav.players, playerId] };
    db.set((s) => ({ favorites: { ...s.favorites, [me.id]: next } }));
    return ok(!saved);
  },

  async addReview(playerId: string, rating: number, comment: string): Promise<ServiceResult<Review>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const target = db.get().players.find((p) => p.id === playerId);
    if (!target) return fail('errors.notFound');
    const review: Review = {
      id: uid('r'),
      targetType: 'player',
      targetId: playerId,
      userId: me.id,
      authorName: me.name,
      authorAvatar: me.avatar,
      rating,
      comment,
      createdAt: nowIso(),
    };
    const nextReviews = [review, ...db.get().reviews];
    const targetRatings = nextReviews.filter((r) => r.targetType === 'player' && r.targetId === playerId && !r.hidden).map((r) => r.rating);
    const avg = Math.round(average(targetRatings) * 10) / 10;
    db.set((s) => ({
      reviews: [review, ...s.reviews],
      players: replaceById(s.players, playerId, { rating: avg || target.rating }),
    }));
    pushNotification(playerToUserId(playerId), {
      type: 'review',
      key: 'newReview',
      vars: { name: me.name, rating },
      link: `/players/${playerId}`,
    });
    logActivity(me.id, 'review', `Avis laissé sur ${target.name} (${rating}★)`);
    return ok(review);
  },
};

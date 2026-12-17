import { db } from '@/store/db';
import type { City, Facility, Format, Pitch, Review, ServiceResult, Stadium, Surface } from '@/types';
import { average, uid } from '@/utils/cn';
import { IMAGES } from '@/data/mock/assets';
import { EMPTY_FAVORITES } from '@/data/mock/seed';
import { fail, latency, logActivity, nowIso, ok, pushNotification, replaceById, requireUser, safeWrite } from './helpers';

export interface StadiumInput {
  name: string;
  city: City;
  address: string;
  description: string;
  images: string[];
  facilities: Facility[];
  openingHour: number;
  closingHour: number;
  phone: string;
  cancellationHours: number;
}

export interface PitchInput {
  stadiumId: string;
  name: string;
  format: Format;
  surface: Surface;
  pricePerHour: number;
  peakPricePerHour: number;
  covered: boolean;
}

export const stadiumService = {
  async create(input: StadiumInput): Promise<ServiceResult<Stadium>> {
    await latency(350);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (me.role !== 'stadium_owner' && me.role !== 'admin') return fail('errors.forbidden');
    const status = db.get().platform.requireStadiumApproval && me.role !== 'admin' ? 'pending' : 'approved';
    const stadium: Stadium = {
      ...input,
      id: uid('s'),
      ownerId: me.id,
      images: input.images.length ? input.images : [IMAGES.pitches[0]],
      rating: 4.5,
      reviewsCount: 0,
      status,
      createdAt: nowIso(),
    };
    const res = safeWrite(() => db.set((s) => ({ stadiums: [stadium, ...s.stadiums] })));
    if (!res.ok) return res;
    logActivity(me.id, 'profile', `Stade « ${stadium.name} » ajouté`);
    return ok(stadium);
  },

  async update(id: string, input: Partial<StadiumInput>): Promise<ServiceResult<Stadium>> {
    await latency();
    const me = requireUser();
    const st = db.get().stadiums.find((s) => s.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!st) return fail('errors.notFound');
    if (st.ownerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    const res = safeWrite(() => db.set((s) => ({ stadiums: replaceById(s.stadiums, id, input) })));
    if (!res.ok) return res;
    return ok(db.get().stadiums.find((s) => s.id === id)!);
  },

  async remove(id: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    const st = db.get().stadiums.find((s) => s.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!st) return fail('errors.notFound');
    if (st.ownerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({
      stadiums: s.stadiums.filter((x) => x.id !== id),
      pitches: s.pitches.filter((p) => p.stadiumId !== id),
    }));
    return ok(undefined);
  },

  async createPitch(input: PitchInput): Promise<ServiceResult<Pitch>> {
    await latency();
    const me = requireUser();
    const st = db.get().stadiums.find((s) => s.id === input.stadiumId);
    if (!me) return fail('errors.notAuthenticated');
    if (!st) return fail('errors.notFound');
    if (st.ownerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    const pitch: Pitch = { ...input, id: uid('pt'), active: true, blockedSlots: [] };
    db.set((s) => ({ pitches: [...s.pitches, pitch] }));
    return ok(pitch);
  },

  async updatePitch(id: string, input: Partial<PitchInput & { active: boolean }>): Promise<ServiceResult<Pitch>> {
    await latency();
    const me = requireUser();
    const pt = db.get().pitches.find((p) => p.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!pt) return fail('errors.notFound');
    const st = db.get().stadiums.find((s) => s.id === pt.stadiumId);
    if (!st || (st.ownerId !== me.id && me.role !== 'admin')) return fail('errors.forbidden');
    db.set((s) => ({ pitches: replaceById(s.pitches, id, input) }));
    return ok(db.get().pitches.find((p) => p.id === id)!);
  },

  async removePitch(id: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    const pt = db.get().pitches.find((p) => p.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!pt) return fail('errors.notFound');
    const st = db.get().stadiums.find((s) => s.id === pt.stadiumId);
    if (!st || (st.ownerId !== me.id && me.role !== 'admin')) return fail('errors.forbidden');
    const today = new Date().toISOString().slice(0, 10);
    const hasUpcoming = db.get().bookings.some((b) => b.pitchId === id && b.date >= today && (b.status === 'confirmed' || b.status === 'pending'));
    if (hasUpcoming) return fail('errors.pitchHasBookings');
    db.set((s) => ({ pitches: s.pitches.filter((p) => p.id !== id) }));
    return ok(undefined);
  },

  async toggleBlockedSlot(pitchId: string, date: string, hour: number): Promise<ServiceResult<Pitch>> {
    const me = requireUser();
    const pt = db.get().pitches.find((p) => p.id === pitchId);
    if (!me) return fail('errors.notAuthenticated');
    if (!pt) return fail('errors.notFound');
    const st = db.get().stadiums.find((s) => s.id === pt.stadiumId);
    if (!st || (st.ownerId !== me.id && me.role !== 'admin')) return fail('errors.forbidden');
    const exists = pt.blockedSlots.some((b) => b.date === date && b.hour === hour);
    const next = exists ? pt.blockedSlots.filter((b) => !(b.date === date && b.hour === hour)) : [...pt.blockedSlots, { date, hour }];
    db.set((s) => ({ pitches: replaceById(s.pitches, pitchId, { blockedSlots: next }) }));
    return ok(db.get().pitches.find((p) => p.id === pitchId)!);
  },

  async addReview(stadiumId: string, rating: number, comment: string): Promise<ServiceResult<Review>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const st = db.get().stadiums.find((s) => s.id === stadiumId);
    if (!st) return fail('errors.notFound');
    const review: Review = {
      id: uid('r'),
      targetType: 'stadium',
      targetId: stadiumId,
      userId: me.id,
      authorName: me.name,
      authorAvatar: me.avatar,
      rating,
      comment,
      createdAt: nowIso(),
    };
    const nextRatings = [review, ...db.get().reviews].filter((r) => r.targetType === 'stadium' && r.targetId === stadiumId && !r.hidden).map((r) => r.rating);
    db.set((s) => ({
      reviews: [review, ...s.reviews],
      stadiums: replaceById(s.stadiums, stadiumId, { rating: Math.round(average(nextRatings) * 10) / 10, reviewsCount: st.reviewsCount + 1 }),
    }));
    pushNotification(st.ownerId, { type: 'review', key: 'newReview', vars: { name: me.name, rating }, link: '/owner/dashboard/reviews' });
    return ok(review);
  },

  async replyReview(reviewId: string, reply: string): Promise<ServiceResult<Review>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({ reviews: replaceById(s.reviews, reviewId, { reply }) }));
    return ok(db.get().reviews.find((r) => r.id === reviewId)!);
  },

  async toggleFavorite(stadiumId: string): Promise<ServiceResult<boolean>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const fav = db.get().favorites[me.id] ?? EMPTY_FAVORITES;
    const saved = fav.stadiums.includes(stadiumId);
    db.set((s) => ({ favorites: { ...s.favorites, [me.id]: { ...fav, stadiums: saved ? fav.stadiums.filter((x) => x !== stadiumId) : [...fav.stadiums, stadiumId] } } }));
    return ok(!saved);
  },
};

import { db } from '@/store/db';
import type { Booking, ServiceResult } from '@/types';
import { reference, uid } from '@/utils/cn';
import { priceFor } from '@/data/mock/bookings';
import { formatHour } from '@/utils/format';
import { fail, latency, logActivity, nowIso, ok, pushNotification, replaceById, requireUser } from './helpers';

export interface BookingInput {
  stadiumId: string;
  pitchId: string;
  date: string; // yyyy-MM-dd
  hour: number;
  duration: number;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

export function isSlotTaken(pitchId: string, date: string, hour: number, duration = 1): boolean {
  const bookings = db.get().bookings;
  for (let h = hour; h < hour + duration; h++) {
    const clash = bookings.some(
      (b) => b.pitchId === pitchId && b.date === date && (b.status === 'confirmed' || b.status === 'pending') && h >= b.hour && h < b.hour + b.duration,
    );
    if (clash) return true;
  }
  return false;
}

export function isSlotBlocked(pitchId: string, date: string, hour: number, duration = 1): boolean {
  const pitch = db.get().pitches.find((p) => p.id === pitchId);
  if (!pitch || !pitch.active) return true;
  for (let h = hour; h < hour + duration; h++) {
    if (pitch.blockedSlots.some((b) => b.date === date && b.hour === h)) return true;
  }
  return false;
}

export function isSlotPast(date: string, hour: number): boolean {
  const dt = new Date(`${date}T${String(hour).padStart(2, '0')}:00:00`);
  return dt.getTime() < Date.now();
}

export const bookingService = {
  async create(input: BookingInput): Promise<ServiceResult<Booking>> {
    await latency(400);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const stadium = db.get().stadiums.find((s) => s.id === input.stadiumId);
    const pitch = db.get().pitches.find((p) => p.id === input.pitchId);
    if (!stadium || !pitch) return fail('errors.notFound');
    if (stadium.status !== 'approved') return fail('errors.stadiumNotApproved');
    if (input.hour < stadium.openingHour || input.hour + input.duration > stadium.closingHour) return fail('errors.outsideHours');
    if (isSlotPast(input.date, input.hour)) return fail('errors.slotPast');
    if (isSlotBlocked(input.pitchId, input.date, input.hour, input.duration)) return fail('errors.slotBlocked');
    if (isSlotTaken(input.pitchId, input.date, input.hour, input.duration)) return fail('errors.slotTaken');

    let totalPrice = 0;
    for (let h = input.hour; h < input.hour + input.duration; h++) totalPrice += priceFor(pitch, h);

    const booking: Booking = {
      id: uid('b'),
      reference: reference('PM'),
      stadiumId: input.stadiumId,
      pitchId: input.pitchId,
      userId: me.id,
      customerName: input.customerName || me.name,
      customerPhone: input.customerPhone || me.phone,
      date: input.date,
      hour: input.hour,
      duration: input.duration,
      totalPrice,
      status: 'pending',
      notes: input.notes,
      createdAt: nowIso(),
    };

    db.set((s) => ({ bookings: [booking, ...s.bookings] }));
    const vars = { customer: booking.customerName, stadium: stadium.name, pitch: pitch.name, date: input.date, hour: formatHour(input.hour) };
    pushNotification(stadium.ownerId, { type: 'booking', key: 'bookingRequest', vars, link: '/owner/dashboard/reservations' });
    pushNotification(me.id, { type: 'booking', key: 'bookingCreated', vars, link: '/dashboard/bookings' });
    logActivity(me.id, 'booking', `Réservation ${booking.reference} — ${stadium.name}`);
    return ok(booking);
  },

  async cancel(id: string): Promise<ServiceResult<Booking>> {
    await latency();
    const me = requireUser();
    const booking = db.get().bookings.find((b) => b.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!booking) return fail('errors.notFound');
    const stadium = db.get().stadiums.find((s) => s.id === booking.stadiumId);
    const isOwner = stadium?.ownerId === me.id;
    if (booking.userId !== me.id && !isOwner && me.role !== 'admin') return fail('errors.forbidden');
    if (booking.status !== 'pending' && booking.status !== 'confirmed') return fail('errors.cannotCancel');

    // Enforce cancellation rule for customers on confirmed bookings
    if (booking.userId === me.id && booking.status === 'confirmed' && stadium) {
      const start = new Date(`${booking.date}T${String(booking.hour).padStart(2, '0')}:00:00`).getTime();
      const hoursLeft = (start - Date.now()) / 3600000;
      if (hoursLeft < stadium.cancellationHours) return fail(`errors.cancelTooLate|${stadium.cancellationHours}`);
    }

    db.set((s) => ({ bookings: replaceById(s.bookings, id, { status: 'cancelled' }) }));
    pushNotification(isOwner ? booking.userId : stadium?.ownerId, {
      type: 'booking',
      key: 'bookingCancelled',
      vars: { reference: booking.reference },
      link: isOwner ? '/dashboard/bookings' : '/owner/dashboard/reservations',
    });
    logActivity(me.id, 'booking', `Réservation ${booking.reference} annulée`);
    return ok(db.get().bookings.find((b) => b.id === id)!);
  },

  async setStatus(id: string, status: 'confirmed' | 'rejected'): Promise<ServiceResult<Booking>> {
    await latency();
    const me = requireUser();
    const booking = db.get().bookings.find((b) => b.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!booking) return fail('errors.notFound');
    const stadium = db.get().stadiums.find((s) => s.id === booking.stadiumId);
    if (!stadium || (stadium.ownerId !== me.id && me.role !== 'admin')) return fail('errors.forbidden');
    db.set((s) => ({ bookings: replaceById(s.bookings, id, { status }) }));
    pushNotification(booking.userId, {
      type: 'booking',
      key: status === 'confirmed' ? 'bookingConfirmed' : 'bookingRejected',
      vars: { stadium: stadium.name, date: booking.date, hour: formatHour(booking.hour) },
      link: '/dashboard/bookings',
    });
    return ok(db.get().bookings.find((b) => b.id === id)!);
  },
};

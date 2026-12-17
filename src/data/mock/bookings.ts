import type { Booking, BookingStatus, Pitch, Stadium, User } from '@/types';
import { seeded } from './assets';
import { format } from 'date-fns';

const CUSTOMER_IDS = ['u_p1', 'u_p2', 'u_p3', 'u_p5', 'u_p9', 'u_p13', 'u_p14', 'u_p15', 'u_p17', 'u_p21', 'u_p23', 'u_p26'];

export function priceFor(pitch: Pitch, hour: number) {
  return hour >= 18 ? pitch.peakPricePerHour : pitch.pricePerHour;
}

export function buildBookings(now: Date, stadiums: Stadium[], pitches: Pitch[], users: User[]): Booking[] {
  const rnd = seeded(7);
  const bookings: Booking[] = [];
  const taken = new Set<string>();
  const approved = stadiums.filter((s) => s.status === 'approved');
  let n = 0;

  const add = (userId: string, pitch: Pitch, dayOffset: number, hour: number, status: BookingStatus, duration = 1) => {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    const date = format(d, 'yyyy-MM-dd');
    const key = `${pitch.id}|${date}|${hour}`;
    if (taken.has(key)) return;
    for (let h = 0; h < duration; h++) taken.add(`${pitch.id}|${date}|${hour + h}`);
    const user = users.find((u) => u.id === userId)!;
    n++;
    bookings.push({
      id: `b${n}`,
      reference: `PM-${(100000 + n * 7919).toString(36).toUpperCase().slice(-6)}`,
      stadiumId: pitch.stadiumId,
      pitchId: pitch.id,
      userId,
      customerName: user.name,
      customerPhone: user.phone,
      date,
      hour,
      duration,
      totalPrice: priceFor(pitch, hour) * duration,
      status,
      createdAt: new Date(d.getTime() - (2 + Math.round(rnd() * 5)) * 86400000).toISOString(),
    });
  };

  // Demo player bookings
  const pt1 = pitches.find((p) => p.id === 'pt1')!;
  const pt6 = pitches.find((p) => p.id === 'pt6')!;
  const pt4 = pitches.find((p) => p.id === 'pt4')!;
  add('u_p1', pt1, 2, 20, 'confirmed');
  add('u_p1', pt6, 5, 18, 'pending');
  add('u_p1', pt4, -4, 21, 'completed');
  add('u_p1', pt1, -15, 19, 'completed');
  add('u_p2', pitches.find((p) => p.id === 'pt2')!, 3, 21, 'confirmed', 2);
  add('u_p2', pt6, 8, 19, 'pending');

  // History + upcoming for owners (revenue charts)
  for (let day = -75; day <= 12; day++) {
    for (const stadium of approved) {
      const sp = pitches.filter((p) => p.stadiumId === stadium.id);
      const perDay = stadium.ownerId === 'u_owner' ? 2 : 1;
      for (let k = 0; k < perDay; k++) {
        if (rnd() > 0.62) continue;
        const pitch = sp[Math.floor(rnd() * sp.length)];
        const hour = Math.max(stadium.openingHour, Math.min(stadium.closingHour - 1, 16 + Math.floor(rnd() * 7)));
        const customer = CUSTOMER_IDS[Math.floor(rnd() * CUSTOMER_IDS.length)];
        let status: BookingStatus;
        if (day < 0) status = rnd() > 0.9 ? 'cancelled' : 'completed';
        else status = rnd() > 0.65 ? 'pending' : 'confirmed';
        add(customer, pitch, day, hour, status);
      }
    }
  }
  return bookings;
}

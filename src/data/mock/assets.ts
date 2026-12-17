import type { City } from '@/types';

/** Local, always-available images (stored in /public/images). */
export const IMAGES = {
  hero: '/images/hero-stadium.jpg',
  premium: '/images/premium-bg.jpg',
  team: '/images/team-1.jpg',
  pitches: ['/images/pitch-1.jpg', '/images/pitch-2.jpg', '/images/pitch-3.jpg', '/images/pitch-4.jpg', '/images/pitch-5.jpg'],
  matches: ['/images/match-1.jpg', '/images/match-2.jpg', '/images/match-3.jpg'],
};

export const ALL_IMAGES = [...IMAGES.pitches, ...IMAGES.matches, IMAGES.team];

export const FALLBACK_IMAGE = '/images/match-2.jpg';

/** Portrait avatars (randomuser.me — stable URLs). Avatar component falls back to initials on error. */
export function avatar(gender: 'men' | 'women', n: number) {
  return `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
}

export const CITY_COORDS: Record<City, { lat: number; lng: number }> = {
  Tunis: { lat: 36.8065, lng: 10.1815 },
  Ariana: { lat: 36.8625, lng: 10.1956 },
  'Ben Arous': { lat: 36.7531, lng: 10.2189 },
  Manouba: { lat: 36.8081, lng: 10.0972 },
  Sousse: { lat: 35.8256, lng: 10.6084 },
  Sfax: { lat: 34.7406, lng: 10.7603 },
  Monastir: { lat: 35.7643, lng: 10.8113 },
  Hammamet: { lat: 36.4, lng: 10.6167 },
  Nabeul: { lat: 36.4561, lng: 10.7376 },
};

/** Deterministic pseudo random generator so the seed is stable. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export const DEMO_PASSWORD = 'playmatch123';

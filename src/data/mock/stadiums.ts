import type { Facility, Pitch, Stadium } from '@/types';
import { CITY_COORDS, IMAGES } from './assets';

const P = IMAGES.pitches;
const M = IMAGES.matches;

type RawStadium = Omit<Stadium, 'createdAt' | 'lat' | 'lng'>;

const RAW: RawStadium[] = [
  {
    id: 's1', ownerId: 'u_owner', name: 'Complexe Sportif El Menzah Arena', city: 'Tunis', address: 'Rue Abou Kacem Chebbi, El Menzah 6, Tunis',
    description: "Complexe moderne au cœur d'El Menzah avec trois terrains synthétiques dernière génération, éclairage LED et vestiaires rénovés. Idéal pour les matchs du soir entre amis ou les tournois d'entreprise.",
    images: [P[0], P[4], M[0]], rating: 4.8, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'cafeteria', 'lighting', 'wifi', 'equipment'],
    openingHour: 8, closingHour: 24, phone: '+216 71 234 567', status: 'approved', cancellationHours: 24, featured: true,
  },
  {
    id: 's2', ownerId: 'u_owner', name: 'Radès Five Center', city: 'Ben Arous', address: 'Avenue de la République, Radès, Ben Arous',
    description: 'Le temple du five à Ben Arous : 4 terrains couverts et indoor, parfait été comme hiver. Location de chasubles et ballons sur place.',
    images: [P[2], P[0], M[1]], rating: 4.6, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'lighting', 'equipment', 'cafeteria'],
    openingHour: 9, closingHour: 24, phone: '+216 71 445 900', status: 'approved', cancellationHours: 12, featured: true,
  },
  {
    id: 's3', ownerId: 'u_owner', name: 'La Marsa Beach Football', city: 'Tunis', address: 'Corniche de La Marsa, Tunis',
    description: 'Terrains face à la mer à La Marsa. Gazon synthétique premium, ambiance unique au coucher du soleil.',
    images: [P[4], P[1], M[2]], rating: 4.7, reviewsCount: 0, facilities: ['parking', 'showers', 'cafeteria', 'lighting', 'wifi'],
    openingHour: 10, closingHour: 23, phone: '+216 71 778 120', status: 'approved', cancellationHours: 24, featured: true,
  },
  {
    id: 's4', ownerId: 'u_owner2', name: 'Sahloul Sports Park', city: 'Sousse', address: 'Boulevard Sahloul, Sousse',
    description: 'Grand complexe sportif de Sousse avec un terrain de 11 en gazon naturel et deux terrains de 7. Tribunes et salle de prière.',
    images: [P[3], P[1], M[0]], rating: 4.5, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'stands', 'prayerRoom', 'lighting', 'firstAid'],
    openingHour: 8, closingHour: 23, phone: '+216 73 300 456', status: 'approved', cancellationHours: 48, featured: true,
  },
  {
    id: 's5', ownerId: 'u_owner2', name: 'Monastir Marina Pitch', city: 'Monastir', address: 'Route de la Marina, Monastir',
    description: 'Terrains éclairés à deux pas de la marina de Monastir. Parfait pour les matchs du soir avec une brise marine.',
    images: [P[1], P[4], M[2]], rating: 4.4, reviewsCount: 0, facilities: ['parking', 'lockers', 'lighting', 'cafeteria'],
    openingHour: 9, closingHour: 24, phone: '+216 73 466 210', status: 'approved', cancellationHours: 24,
  },
  {
    id: 's6', ownerId: 'u_owner2', name: 'Hammamet Yasmine Soccer', city: 'Hammamet', address: 'Zone touristique Yasmine Hammamet',
    description: 'Complexe premium à Yasmine Hammamet entouré de palmiers. Gazon naturel entretenu quotidiennement.',
    images: [P[1], P[3], M[1]], rating: 4.9, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'cafeteria', 'lighting', 'wifi', 'stands'],
    openingHour: 8, closingHour: 23, phone: '+216 72 280 999', status: 'approved', cancellationHours: 24, featured: true,
  },
  {
    id: 's7', ownerId: 'u_owner2', name: 'Nabeul City Five', city: 'Nabeul', address: 'Avenue Habib Bourguiba, Nabeul',
    description: 'Terrains de five en centre-ville de Nabeul, accès facile et tarifs accessibles. Idéal pour les étudiants.',
    images: [P[0], P[2], M[0]], rating: 4.2, reviewsCount: 0, facilities: ['lighting', 'lockers', 'equipment'],
    openingHour: 10, closingHour: 24, phone: '+216 72 220 330', status: 'approved', cancellationHours: 6,
  },
  {
    id: 's8', ownerId: 'u_owner3', name: 'Sfax Olympic Center', city: 'Sfax', address: 'Route de Tunis km 4, Sfax',
    description: "Le plus grand centre de football à Sfax : terrains 5, 7 et 11. Organisation de tournois et d'académies pour jeunes.",
    images: [P[3], P[0], M[2]], rating: 4.6, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'stands', 'lighting', 'firstAid', 'prayerRoom'],
    openingHour: 8, closingHour: 24, phone: '+216 74 400 800', status: 'approved', cancellationHours: 24,
  },
  {
    id: 's9', ownerId: 'u_owner3', name: 'Ariana Soukra Indoor', city: 'Ariana', address: 'Route de la Soukra, Ariana',
    description: 'Nouveau complexe indoor climatisé à La Soukra. Ouverture récente — en attente de validation par PlayMatch.',
    images: [P[2], M[1]], rating: 4.3, reviewsCount: 0, facilities: ['parking', 'showers', 'lockers', 'wifi', 'cafeteria'],
    openingHour: 9, closingHour: 23, phone: '+216 70 900 112', status: 'pending', cancellationHours: 24,
  },
  {
    id: 's10', ownerId: 'u_owner', name: 'Manouba Green Field', city: 'Manouba', address: 'Cité universitaire, Manouba',
    description: 'Terrain de 7 en gazon synthétique près du campus de la Manouba. Tarifs étudiants en journée.',
    images: [P[1], M[0]], rating: 4.1, reviewsCount: 0, facilities: ['parking', 'lighting', 'equipment'] as Facility[],
    openingHour: 8, closingHour: 22, phone: '+216 71 600 700', status: 'pending', cancellationHours: 12,
  },
];

export function buildStadiums(now: Date): Stadium[] {
  return RAW.map((s, i) => ({
    ...s,
    lat: CITY_COORDS[s.city].lat + (i % 3) * 0.01,
    lng: CITY_COORDS[s.city].lng + (i % 2) * 0.01,
    createdAt: new Date(now.getTime() - (400 - i * 30) * 86400000).toISOString(),
  }));
}

export function buildPitches(): Pitch[] {
  const list: Omit<Pitch, 'blockedSlots' | 'active'>[] = [
    { id: 'pt1', stadiumId: 's1', name: 'Terrain A', format: '5v5', surface: 'synthetic', pricePerHour: 60, peakPricePerHour: 80, covered: false },
    { id: 'pt2', stadiumId: 's1', name: 'Terrain B', format: '7v7', surface: 'synthetic', pricePerHour: 90, peakPricePerHour: 120, covered: false },
    { id: 'pt3', stadiumId: 's1', name: 'Terrain C', format: '5v5', surface: 'indoor', pricePerHour: 70, peakPricePerHour: 90, covered: true },
    { id: 'pt4', stadiumId: 's2', name: 'Indoor 1', format: '5v5', surface: 'indoor', pricePerHour: 55, peakPricePerHour: 75, covered: true },
    { id: 'pt5', stadiumId: 's2', name: 'Indoor 2', format: '5v5', surface: 'indoor', pricePerHour: 55, peakPricePerHour: 75, covered: true },
    { id: 'pt6', stadiumId: 's3', name: 'Beach Pitch', format: '7v7', surface: 'synthetic', pricePerHour: 100, peakPricePerHour: 130, covered: false },
    { id: 'pt7', stadiumId: 's3', name: 'Sunset Five', format: '5v5', surface: 'synthetic', pricePerHour: 70, peakPricePerHour: 90, covered: false },
    { id: 'pt8', stadiumId: 's4', name: 'Grand Terrain', format: '11v11', surface: 'natural', pricePerHour: 220, peakPricePerHour: 280, covered: false },
    { id: 'pt9', stadiumId: 's4', name: 'Terrain Sahloul 7', format: '7v7', surface: 'synthetic', pricePerHour: 80, peakPricePerHour: 100, covered: false },
    { id: 'pt10', stadiumId: 's5', name: 'Marina 5', format: '5v5', surface: 'synthetic', pricePerHour: 50, peakPricePerHour: 70, covered: false },
    { id: 'pt11', stadiumId: 's5', name: 'Marina 7', format: '7v7', surface: 'synthetic', pricePerHour: 75, peakPricePerHour: 95, covered: false },
    { id: 'pt12', stadiumId: 's6', name: 'Yasmine Pro', format: '11v11', surface: 'natural', pricePerHour: 250, peakPricePerHour: 320, covered: false },
    { id: 'pt13', stadiumId: 's6', name: 'Yasmine 7', format: '7v7', surface: 'natural', pricePerHour: 110, peakPricePerHour: 140, covered: false },
    { id: 'pt14', stadiumId: 's7', name: 'City 1', format: '5v5', surface: 'synthetic', pricePerHour: 40, peakPricePerHour: 55, covered: false },
    { id: 'pt15', stadiumId: 's7', name: 'City 2', format: '5v5', surface: 'synthetic', pricePerHour: 40, peakPricePerHour: 55, covered: false },
    { id: 'pt16', stadiumId: 's8', name: 'Olympic 11', format: '11v11', surface: 'natural', pricePerHour: 200, peakPricePerHour: 260, covered: false },
    { id: 'pt17', stadiumId: 's8', name: 'Olympic 7', format: '7v7', surface: 'synthetic', pricePerHour: 80, peakPricePerHour: 100, covered: false },
    { id: 'pt18', stadiumId: 's8', name: 'Olympic 5', format: '5v5', surface: 'synthetic', pricePerHour: 50, peakPricePerHour: 65, covered: false },
    { id: 'pt19', stadiumId: 's9', name: 'Soukra Indoor', format: '5v5', surface: 'indoor', pricePerHour: 65, peakPricePerHour: 85, covered: true },
    { id: 'pt20', stadiumId: 's10', name: 'Green 7', format: '7v7', surface: 'synthetic', pricePerHour: 60, peakPricePerHour: 80, covered: false },
  ];
  return list.map((p) => ({ ...p, active: true, blockedSlots: [] }));
}

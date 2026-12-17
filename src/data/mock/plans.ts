import type { Payment, PlatformSettings, Report, SubscriptionEvent, SubscriptionPlan, User } from '@/types';

export const PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    audience: 'all',
    features: ['basicProfile', 'joinPublic', 'oneTeam', 'twoMatches', 'standardSearch'],
    limits: { matchesPerMonth: 2, teams: 1, pitches: 1 },
    active: true,
  },
  {
    id: 'player_pro',
    name: 'Player Pro',
    price: 9.9,
    audience: 'player',
    features: ['unlimitedMatches', 'multipleTeams', 'advancedFilters', 'advancedStats', 'priorityVisibility', 'extendedHistory'],
    limits: { matchesPerMonth: null, teams: null, pitches: 1 },
    highlighted: true,
    active: true,
  },
  {
    id: 'stadium_pro',
    name: 'Stadium Pro',
    price: 39,
    audience: 'stadium',
    features: ['stadiumManagement', 'bookingCalendar', 'revenueAnalytics', 'customerManagement', 'promotions', 'multiplePitches'],
    limits: { matchesPerMonth: null, teams: null, pitches: null },
    active: true,
  },
];

export function buildSubscriptionData(now: Date, users: User[]) {
  const events: SubscriptionEvent[] = [];
  const payments: Payment[] = [];
  let n = 0;
  for (const u of users) {
    if (u.planId === 'free') continue;
    const plan = PLANS.find((p) => p.id === u.planId)!;
    // monthly history for the last 4 months
    for (let m = 4; m >= 0; m--) {
      n++;
      const date = new Date(now.getTime() - (m * 30 + 12) * 86400000).toISOString();
      events.push({ id: `se${n}`, userId: u.id, planId: plan.id, previousPlanId: m === 4 ? 'free' : undefined, action: m === 4 ? 'upgrade' : 'renew', amount: plan.price, createdAt: date });
      payments.push({
        id: `pay${n}`,
        reference: `SIM-${(5000 + n * 37).toString(36).toUpperCase()}`,
        userId: u.id,
        amount: plan.price,
        description: `${plan.name} — ${m === 4 ? 'Activation' : 'Renouvellement'}`,
        method: n % 3 === 0 ? 'd17' : n % 3 === 1 ? 'card' : 'flouci',
        status: n % 17 === 0 ? 'refunded' : 'succeeded',
        simulated: true,
        createdAt: date,
      });
    }
  }
  return { events, payments };
}

export function buildReports(now: Date): Report[] {
  const iso = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
  return [
    { id: 'rp1', targetType: 'player', targetId: 'p27', targetName: 'Seifeddine Arfaoui', reason: 'Comportement antisportif', details: 'Insultes répétées envers l’arbitre lors du match de samedi.', reporterName: 'Amine Bouazizi', status: 'open', createdAt: iso(14) },
    { id: 'rp2', targetType: 'match', targetId: 'm16', targetName: 'Match annulé — pluie', reason: 'Annulation tardive', details: "Match annulé moins de 2h avant le coup d'envoi.", reporterName: 'Yassine Ouertani', status: 'open', createdAt: iso(30) },
    { id: 'rp3', targetType: 'stadium', targetId: 's7', targetName: 'Nabeul City Five', reason: 'Informations incorrectes', details: 'Les douches indiquées ne sont pas disponibles.', reporterName: 'Aymen Sassi', status: 'resolved', createdAt: iso(200) },
    { id: 'rp4', targetType: 'review', targetId: 'r3', targetName: 'Avis sur El Menzah Arena', reason: 'Contenu inapproprié', details: 'Avis potentiellement faux publié par un concurrent.', reporterName: 'Sami Gharbi', status: 'open', createdAt: iso(50) },
    { id: 'rp5', targetType: 'team', targetId: 't8', targetName: 'Manouba Old Boys', reason: 'Absence au match', details: "L'équipe ne s'est pas présentée au défi accepté.", reporterName: 'Karim Trabelsi', status: 'dismissed', createdAt: iso(400) },
  ];
}

export const PLATFORM_SETTINGS: PlatformSettings = {
  platformName: 'PlayMatch',
  supportEmail: 'support@playmatch.tn',
  commissionRate: 5,
  maintenanceMode: false,
  allowRegistrations: true,
  requireStadiumApproval: true,
};

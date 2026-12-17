import type { Database, Favorites, UserSettings } from '@/types';
import { buildPlayers } from './players';
import { buildUsers } from './users';
import { buildChallenges, buildTeams } from './teams';
import { buildPitches, buildStadiums } from './stadiums';
import { addDemoRequests, buildMatches } from './matches';
import { buildBookings } from './bookings';
import { buildReviews } from './reviews';
import { buildActivities, buildConversations, buildNotifications } from './social';
import { buildReports, buildSubscriptionData, PLANS, PLATFORM_SETTINGS } from './plans';

export const DB_VERSION = 1;

export const DEFAULT_USER_SETTINGS: UserSettings = {
  emailNotifications: true,
  pushNotifications: true,
  matchReminders: true,
  publicProfile: true,
  showPhone: false,
};

export const EMPTY_FAVORITES: Favorites = { matches: [], players: [], teams: [], stadiums: [] };

/**
 * Builds the full demo database. Dates are generated relative to "now",
 * so the demo always contains upcoming matches and bookings.
 */
export function createSeed(now = new Date()): Database {
  const players = buildPlayers(now);
  const users = buildUsers(players, now);
  const teams = buildTeams(now, players);
  const stadiums = buildStadiums(now);
  const pitches = buildPitches();
  const matches = buildMatches(now, stadiums, pitches);
  addDemoRequests(matches, now);
  const bookings = buildBookings(now, stadiums, pitches, users);
  const reviews = buildReviews(
    now,
    stadiums.map((s) => s.id),
    players.map((p) => p.id),
    teams.map((t) => t.id),
  );
  for (const s of stadiums) {
    const rs = reviews.filter((r) => r.targetType === 'stadium' && r.targetId === s.id);
    s.reviewsCount = rs.length + 20 + s.id.length * 3;
  }
  const { events, payments } = buildSubscriptionData(now, users);

  return {
    version: DB_VERSION,
    users,
    players,
    teams,
    challenges: buildChallenges(now),
    stadiums,
    pitches,
    matches,
    bookings,
    reviews,
    notifications: buildNotifications(now),
    conversations: buildConversations(now),
    plans: PLANS,
    subscriptionEvents: events,
    payments,
    reports: buildReports(now),
    activities: buildActivities(now),
    favorites: {
      u_p1: { matches: ['m4', 'm7'], players: ['p3', 'p13'], teams: ['t2'], stadiums: ['s1'] },
    },
    settings: {},
    platform: PLATFORM_SETTINGS,
  };
}

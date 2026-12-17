import { db } from '@/store/db';
import type { Format, Match, Position, ServiceResult, SkillLevel, MatchVisibility } from '@/types';
import { uid } from '@/utils/cn';
import { IMAGES } from '@/data/mock/assets';
import { EMPTY_FAVORITES } from '@/data/mock/seed';
import { fail, latency, logActivity, nowIso, ok, playerName, playerToUserId, pushNotification, replaceById, requireUser } from './helpers';

export interface MatchInput {
  title: string;
  stadiumId: string;
  pitchId?: string;
  date: string; // ISO
  durationMin: number;
  format: Format;
  level: SkillLevel;
  maxPlayers: number;
  requiredPositions: Position[];
  pricePerPlayer: number;
  visibility: MatchVisibility;
  description: string;
  teamId?: string;
}

function getMatch(id: string) {
  return db.get().matches.find((m) => m.id === id);
}

function computeStatus(m: Match): Match['status'] {
  if (m.status === 'cancelled' || m.status === 'completed') return m.status;
  return m.participantIds.length >= m.maxPlayers ? 'full' : 'open';
}

function saveMatch(id: string, fn: (m: Match) => Match) {
  db.set((s) => ({ matches: replaceById(s.matches, id, (m) => { const next = fn(m); return { ...next, status: computeStatus(next) }; }) }));
}

function guardJoinable(m: Match, playerId: string): string | null {
  if (m.status === 'cancelled') return 'errors.matchCancelled';
  if (m.status === 'completed' || new Date(m.date) < new Date()) return 'errors.matchCompleted';
  if (m.participantIds.includes(playerId)) return 'errors.alreadyJoined';
  if (m.participantIds.length >= m.maxPlayers) return 'errors.matchFull';
  return null;
}

/** Number of matches created by a user's player profile in the current month. */
export function matchesCreatedThisMonth(playerId: string) {
  const now = new Date();
  return db.get().matches.filter((m) => {
    const c = new Date(m.createdAt);
    return m.organizerId === playerId && c.getMonth() === now.getMonth() && c.getFullYear() === now.getFullYear();
  }).length;
}

export const matchService = {
  async create(input: MatchInput): Promise<ServiceResult<Match>> {
    await latency(400);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (!me.playerId) return fail('errors.noPlayerProfile');
    if (me.planId === 'free' && matchesCreatedThisMonth(me.playerId) >= 2) return fail('errors.matchLimit');
    const stadium = db.get().stadiums.find((s) => s.id === input.stadiumId);
    if (!stadium) return fail('errors.notFound');
    const match: Match = {
      ...input,
      id: uid('m'),
      image: IMAGES.matches[Math.floor(Math.random() * IMAGES.matches.length)],
      organizerId: me.playerId,
      city: stadium.city,
      participantIds: [me.playerId],
      status: 'open',
      requests: [],
      invitedIds: [],
      createdAt: nowIso(),
    };
    db.set((s) => ({ matches: [match, ...s.matches] }));
    logActivity(me.id, 'match', `Match « ${match.title} » créé`);
    return ok(match);
  },

  async update(id: string, input: Partial<MatchInput>): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    const m = getMatch(id);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.organizerId !== me.playerId && me.role !== 'admin') return fail('errors.forbidden');
    saveMatch(id, (x) => ({ ...x, ...input }));
    return ok(getMatch(id)!);
  },

  async join(id: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (!me.playerId) return fail('errors.noPlayerProfile');
    const m = getMatch(id);
    if (!m) return fail('errors.notFound');
    const err = guardJoinable(m, me.playerId);
    if (err) return fail(err);
    const invited = m.invitedIds.includes(me.playerId);
    if (m.visibility === 'request' && !invited) return matchService.requestJoin(id);
    const pid = me.playerId;
    saveMatch(id, (x) => ({
      ...x,
      participantIds: [...x.participantIds, pid],
      invitedIds: x.invitedIds.filter((i) => i !== pid),
      requests: x.requests.filter((r) => r.playerId !== pid),
    }));
    pushNotification(playerToUserId(m.organizerId), { type: 'match', key: 'joinedMatch', vars: { player: me.name, match: m.title }, link: `/matches/${id}` });
    logActivity(me.id, 'match', `Vous avez rejoint « ${m.title} »`);
    return ok(getMatch(id)!);
  },

  async requestJoin(id: string, message?: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (!me.playerId) return fail('errors.noPlayerProfile');
    const m = getMatch(id);
    if (!m) return fail('errors.notFound');
    const err = guardJoinable(m, me.playerId);
    if (err) return fail(err);
    if (m.requests.some((r) => r.playerId === me.playerId && r.status === 'pending')) return fail('errors.requestPending');
    const pid = me.playerId;
    saveMatch(id, (x) => ({
      ...x,
      requests: [...x.requests.filter((r) => r.playerId !== pid), { id: uid('jr'), playerId: pid, status: 'pending', message, createdAt: nowIso() }],
    }));
    pushNotification(playerToUserId(m.organizerId), { type: 'match', key: 'joinRequest', vars: { player: me.name, match: m.title }, link: `/matches/${id}` });
    return ok(getMatch(id)!);
  },

  async cancelRequest(id: string): Promise<ServiceResult<Match>> {
    await latency(150);
    const me = requireUser();
    if (!me?.playerId) return fail('errors.notAuthenticated');
    const pid = me.playerId;
    saveMatch(id, (x) => ({ ...x, requests: x.requests.filter((r) => !(r.playerId === pid && r.status === 'pending')) }));
    return ok(getMatch(id)!);
  },

  async leave(id: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    if (!me?.playerId) return fail('errors.notAuthenticated');
    const m = getMatch(id);
    if (!m) return fail('errors.notFound');
    if (m.organizerId === me.playerId) return fail('errors.organizerCannotLeave');
    if (!m.participantIds.includes(me.playerId)) return fail('errors.notParticipant');
    if (m.status === 'completed') return fail('errors.matchCompleted');
    const pid = me.playerId;
    saveMatch(id, (x) => ({ ...x, participantIds: x.participantIds.filter((p) => p !== pid) }));
    pushNotification(playerToUserId(m.organizerId), { type: 'match', key: 'leftMatch', vars: { player: me.name, match: m.title }, link: `/matches/${id}` });
    logActivity(me.id, 'match', `Vous avez quitté « ${m.title} »`);
    return ok(getMatch(id)!);
  },

  async respondRequest(matchId: string, requestId: string, accept: boolean): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    const m = getMatch(matchId);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.organizerId !== me.playerId && me.role !== 'admin') return fail('errors.forbidden');
    const req = m.requests.find((r) => r.id === requestId);
    if (!req) return fail('errors.notFound');
    if (accept) {
      if (m.participantIds.length >= m.maxPlayers) return fail('errors.matchFull');
      if (m.status === 'cancelled') return fail('errors.matchCancelled');
    }
    saveMatch(matchId, (x) => ({
      ...x,
      requests: x.requests.map((r) => (r.id === requestId ? { ...r, status: accept ? 'accepted' : 'rejected' } : r)),
      participantIds: accept && !x.participantIds.includes(req.playerId) ? [...x.participantIds, req.playerId] : x.participantIds,
    }));
    pushNotification(playerToUserId(req.playerId), {
      type: 'match',
      key: accept ? 'requestAccepted' : 'requestRejected',
      vars: { match: m.title },
      link: `/matches/${matchId}`,
    });
    return ok(getMatch(matchId)!);
  },

  async invite(matchId: string, playerId: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    const m = getMatch(matchId);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.status === 'cancelled') return fail('errors.matchCancelled');
    if (m.status === 'completed') return fail('errors.matchCompleted');
    if (m.participantIds.includes(playerId) || m.invitedIds.includes(playerId)) return fail('errors.alreadyInvited');
    if (m.participantIds.length >= m.maxPlayers) return fail('errors.matchFull');
    saveMatch(matchId, (x) => ({ ...x, invitedIds: [...x.invitedIds, playerId] }));
    pushNotification(playerToUserId(playerId), { type: 'match', key: 'matchInvite', vars: { player: me.name, match: m.title }, link: `/matches/${matchId}` });
    return ok(getMatch(matchId)!);
  },

  async declineInvite(matchId: string): Promise<ServiceResult<Match>> {
    await latency(150);
    const me = requireUser();
    if (!me?.playerId) return fail('errors.notAuthenticated');
    const pid = me.playerId;
    saveMatch(matchId, (x) => ({ ...x, invitedIds: x.invitedIds.filter((i) => i !== pid) }));
    return ok(getMatch(matchId)!);
  },

  async cancel(id: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    const m = getMatch(id);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.organizerId !== me.playerId && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({ matches: replaceById(s.matches, id, { status: 'cancelled' }) }));
    m.participantIds
      .filter((p) => p !== m.organizerId)
      .forEach((p) => pushNotification(playerToUserId(p), { type: 'match', key: 'matchCancelled', vars: { match: m.title }, link: `/matches/${id}` }));
    return ok(getMatch(id)!);
  },

  async reopen(id: string): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    if (!me || me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({ matches: replaceById(s.matches, id, (m) => ({ ...m, status: m.participantIds.length >= m.maxPlayers ? 'full' : 'open' })) }));
    return ok(getMatch(id)!);
  },

  async remove(id: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    const m = getMatch(id);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.organizerId !== me.playerId && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({ matches: s.matches.filter((x) => x.id !== id) }));
    return ok(undefined);
  },

  /** Organizer records the final score; winners' stats are updated. */
  async complete(id: string, scoreA: number, scoreB: number, winnerIds: string[]): Promise<ServiceResult<Match>> {
    await latency();
    const me = requireUser();
    const m = getMatch(id);
    if (!me) return fail('errors.notAuthenticated');
    if (!m) return fail('errors.notFound');
    if (m.organizerId !== me.playerId && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({
      matches: replaceById(s.matches, id, { status: 'completed', result: { scoreA, scoreB, winnerIds } }),
      players: s.players.map((p) =>
        m.participantIds.includes(p.id) ? { ...p, matchesPlayed: p.matchesPlayed + 1, wins: p.wins + (winnerIds.includes(p.id) ? 1 : 0) } : p,
      ),
    }));
    logActivity(me.id, 'match', `Résultat enregistré : « ${m.title} » ${scoreA}-${scoreB}`);
    return ok(getMatch(id)!);
  },

  async toggleSave(id: string): Promise<ServiceResult<boolean>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const fav = db.get().favorites[me.id] ?? EMPTY_FAVORITES;
    const saved = fav.matches.includes(id);
    const next = { ...fav, matches: saved ? fav.matches.filter((x) => x !== id) : [...fav.matches, id] };
    db.set((s) => ({ favorites: { ...s.favorites, [me.id]: next } }));
    return ok(!saved);
  },

  playerName,
};

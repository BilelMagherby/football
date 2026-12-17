import { db } from '@/store/db';
import type { Challenge, City, Format, Position, ServiceResult, SkillLevel, Team } from '@/types';
import { uid } from '@/utils/cn';
import { IMAGES } from '@/data/mock/assets';
import { EMPTY_FAVORITES } from '@/data/mock/seed';
import { fail, latency, logActivity, nowIso, ok, playerName, playerToUserId, pushNotification, replaceById, requireUser } from './helpers';

export interface TeamInput {
  name: string;
  shortName: string;
  color: string;
  city: City;
  level: SkillLevel;
  format: Format;
  description: string;
  recruiting: boolean;
  missingPositions: Position[];
}

export const teamService = {
  async create(input: TeamInput): Promise<ServiceResult<Team>> {
    await latency(350);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const managed = db.get().teams.filter((t) => t.managerId === me.id);
    if (me.planId === 'free' && managed.length >= 1) return fail('errors.teamLimit');
    const team: Team = {
      ...input,
      id: uid('t'),
      cover: IMAGES.team,
      managerId: me.id,
      captainId: me.playerId,
      memberIds: me.playerId ? [me.playerId] : [],
      founded: new Date().getFullYear(),
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      requests: [],
      createdAt: nowIso(),
    };
    db.set((s) => ({
      teams: [team, ...s.teams],
      players: me.playerId ? replaceById(s.players, me.playerId, (p) => ({ ...p, teamIds: [...p.teamIds, team.id] })) : s.players,
    }));
    logActivity(me.id, 'team', `Équipe « ${team.name} » créée`);
    return ok(team);
  },

  async update(id: string, input: Partial<TeamInput>): Promise<ServiceResult<Team>> {
    await latency();
    const me = requireUser();
    const team = db.get().teams.find((t) => t.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!team) return fail('errors.notFound');
    if (team.managerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({ teams: replaceById(s.teams, id, input) }));
    return ok(db.get().teams.find((t) => t.id === id)!);
  },

  async remove(id: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    const team = db.get().teams.find((t) => t.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!team) return fail('errors.notFound');
    if (team.managerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({
      teams: s.teams.filter((t) => t.id !== id),
      players: s.players.map((p) => ({ ...p, teamIds: p.teamIds.filter((tid) => tid !== id) })),
      challenges: s.challenges.filter((c) => c.fromTeamId !== id && c.toTeamId !== id),
    }));
    return ok(undefined);
  },

  async requestJoin(teamId: string, message?: string): Promise<ServiceResult<Team>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (!me.playerId) return fail('errors.noPlayerProfile');
    const team = db.get().teams.find((t) => t.id === teamId);
    if (!team) return fail('errors.notFound');
    if (team.memberIds.includes(me.playerId)) return fail('errors.alreadyMember');
    if (team.requests.some((r) => r.playerId === me.playerId && r.status === 'pending')) return fail('errors.requestPending');
    const req = { id: uid('tr'), playerId: me.playerId, type: 'request' as const, status: 'pending' as const, message, createdAt: nowIso() };
    db.set((s) => ({ teams: replaceById(s.teams, teamId, (t) => ({ ...t, requests: [req, ...t.requests] })) }));
    pushNotification(team.managerId, { type: 'team', key: 'teamRequest', vars: { player: me.name, team: team.name }, link: `/teams/${teamId}` });
    return ok(db.get().teams.find((t) => t.id === teamId)!);
  },

  async invitePlayer(teamId: string, playerId: string, message?: string): Promise<ServiceResult<Team>> {
    await latency();
    const me = requireUser();
    const team = db.get().teams.find((t) => t.id === teamId);
    if (!me) return fail('errors.notAuthenticated');
    if (!team) return fail('errors.notFound');
    if (team.managerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    if (team.memberIds.includes(playerId)) return fail('errors.alreadyMember');
    if (team.requests.some((r) => r.playerId === playerId && r.status === 'pending')) return fail('errors.requestPending');
    const req = { id: uid('tr'), playerId, type: 'invite' as const, status: 'pending' as const, message, createdAt: nowIso() };
    db.set((s) => ({ teams: replaceById(s.teams, teamId, (t) => ({ ...t, requests: [req, ...t.requests] })) }));
    pushNotification(playerToUserId(playerId), { type: 'team', key: 'teamInvite', vars: { team: team.name }, link: `/teams/${teamId}` });
    return ok(db.get().teams.find((t) => t.id === teamId)!);
  },

  async respondRequest(teamId: string, requestId: string, accept: boolean): Promise<ServiceResult<Team>> {
    await latency();
    const me = requireUser();
    const team = db.get().teams.find((t) => t.id === teamId);
    if (!me) return fail('errors.notAuthenticated');
    if (!team) return fail('errors.notFound');
    const req = team.requests.find((r) => r.id === requestId);
    if (!req) return fail('errors.notFound');
    const isManager = team.managerId === me.id || me.role === 'admin';
    const isInvitedPlayer = req.type === 'invite' && req.playerId === me.playerId;
    if (!isManager && !isInvitedPlayer) return fail('errors.forbidden');
    db.set((s) => ({
      teams: replaceById(s.teams, teamId, (t) => ({
        ...t,
        requests: t.requests.map((r) => (r.id === requestId ? { ...r, status: accept ? 'accepted' : 'rejected' } : r)),
        memberIds: accept && !t.memberIds.includes(req.playerId) ? [...t.memberIds, req.playerId] : t.memberIds,
      })),
      players: accept
        ? replaceById(s.players, req.playerId, (p) => ({ ...p, teamIds: p.teamIds.includes(teamId) ? p.teamIds : [...p.teamIds, teamId] }))
        : s.players,
    }));
    const targetUser = req.type === 'request' ? playerToUserId(req.playerId) : team.managerId;
    pushNotification(targetUser, {
      type: 'team',
      key: accept ? 'teamAccepted' : 'teamRejected',
      vars: { team: team.name, player: playerName(req.playerId) },
      link: `/teams/${teamId}`,
    });
    return ok(db.get().teams.find((t) => t.id === teamId)!);
  },

  async removeMember(teamId: string, playerId: string): Promise<ServiceResult<Team>> {
    await latency();
    const me = requireUser();
    const team = db.get().teams.find((t) => t.id === teamId);
    if (!me) return fail('errors.notAuthenticated');
    if (!team) return fail('errors.notFound');
    if (team.managerId !== me.id && me.playerId !== playerId && me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({
      teams: replaceById(s.teams, teamId, (t) => ({ ...t, memberIds: t.memberIds.filter((id) => id !== playerId) })),
      players: replaceById(s.players, playerId, (p) => ({ ...p, teamIds: p.teamIds.filter((tid) => tid !== teamId) })),
    }));
    return ok(db.get().teams.find((t) => t.id === teamId)!);
  },

  async challenge(fromTeamId: string, toTeamId: string, date: string, message: string, stadiumId?: string): Promise<ServiceResult<Challenge>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (fromTeamId === toTeamId) return fail('errors.sameTeam');
    const from = db.get().teams.find((t) => t.id === fromTeamId);
    const to = db.get().teams.find((t) => t.id === toTeamId);
    if (!from || !to) return fail('errors.notFound');
    if (from.managerId !== me.id && me.role !== 'admin') return fail('errors.forbidden');
    const c: Challenge = { id: uid('c'), fromTeamId, toTeamId, date, stadiumId, message, status: 'pending', createdAt: nowIso() };
    db.set((s) => ({ challenges: [c, ...s.challenges] }));
    pushNotification(to.managerId, { type: 'team', key: 'challengeReceived', vars: { team: from.name }, link: '/team/dashboard/opponents' });
    logActivity(me.id, 'team', `Défi envoyé à ${to.name}`);
    return ok(c);
  },

  async respondChallenge(id: string, accept: boolean): Promise<ServiceResult<Challenge>> {
    await latency();
    const me = requireUser();
    const c = db.get().challenges.find((x) => x.id === id);
    if (!me) return fail('errors.notAuthenticated');
    if (!c) return fail('errors.notFound');
    const to = db.get().teams.find((t) => t.id === c.toTeamId);
    const from = db.get().teams.find((t) => t.id === c.fromTeamId);
    if (!to || (to.managerId !== me.id && me.role !== 'admin')) return fail('errors.forbidden');
    const status = accept ? 'accepted' : 'rejected';
    db.set((s) => ({ challenges: replaceById(s.challenges, id, { status }) }));
    if (from) pushNotification(from.managerId, { type: 'team', key: 'challengeAnswered', vars: { team: to.name, status }, link: '/team/dashboard/opponents' });
    return ok(db.get().challenges.find((x) => x.id === id)!);
  },

  async toggleFavorite(teamId: string): Promise<ServiceResult<boolean>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const fav = db.get().favorites[me.id] ?? EMPTY_FAVORITES;
    const saved = fav.teams.includes(teamId);
    db.set((s) => ({ favorites: { ...s.favorites, [me.id]: { ...fav, teams: saved ? fav.teams.filter((x) => x !== teamId) : [...fav.teams, teamId] } } }));
    return ok(!saved);
  },
};

import { db } from '@/store/db';
import { useSession } from '@/store/session';
import type { City, Player, Position, Role, ServiceResult, User, UserSettings } from '@/types';
import { uid } from '@/utils/cn';
import { avatar } from '@/data/mock/assets';
import { DEFAULT_USER_SETTINGS } from '@/data/mock/seed';
import { fail, latency, logActivity, nowIso, ok, pushNotification, replaceById, requireUser } from './helpers';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Exclude<Role, 'admin'>;
  city: City;
  phone: string;
  position?: Position;
}

export interface ProfileInput {
  name?: string;
  phone?: string;
  city?: City;
  avatar?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<ServiceResult<User>> {
    await latency(400);
    const user = db.get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) return fail('errors.invalidCredentials');
    if (!user.active) return fail('errors.accountDisabled');
    useSession.getState().setUserId(user.id);
    return ok(user);
  },

  async logout(): Promise<ServiceResult> {
    useSession.getState().setUserId(null);
    return ok(undefined);
  },

  async register(input: RegisterInput): Promise<ServiceResult<User>> {
    await latency(500);
    const state = db.get();
    if (state.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) return fail('errors.emailTaken');
    const userId = uid('u');
    const isPlayerLike = input.role === 'player' || input.role === 'team_manager';
    let player: Player | undefined;
    const pic = avatar('men', Math.floor(Math.random() * 99));
    if (isPlayerLike) {
      player = {
        id: uid('p'),
        userId,
        name: input.name,
        avatar: pic,
        position: input.position ?? 'MID',
        city: input.city,
        level: 'intermediate',
        rating: 0,
        matchesPlayed: 0,
        wins: 0,
        goals: 0,
        assists: 0,
        preferredFoot: 'right',
        age: 25,
        height: 175,
        bio: '',
        availability: ['evenings'],
        formats: ['5v5', '7v7'],
        available: true,
        teamIds: [],
        joinedAt: nowIso(),
      };
    }
    const user: User = {
      id: userId,
      email: input.email.trim().toLowerCase(),
      password: input.password,
      name: input.name,
      role: input.role,
      avatar: pic,
      city: input.city,
      phone: input.phone,
      active: true,
      playerId: player?.id,
      planId: 'free',
      createdAt: nowIso(),
    };
    db.set((s) => ({ users: [...s.users, user], players: player ? [...s.players, player] : s.players }));
    useSession.getState().setUserId(user.id);
    pushNotification(user.id, { type: 'system', key: 'welcome', link: '/dashboard/profile' });
    return ok(user);
  },

  async requestPasswordReset(email: string): Promise<ServiceResult> {
    await latency(600);
    const exists = db.get().users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) return fail('errors.emailNotFound');
    return ok(undefined);
  },

  async updateProfile(input: ProfileInput): Promise<ServiceResult<User>> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({
      users: replaceById(s.users, me.id, input),
      players: me.playerId
        ? replaceById(s.players, me.playerId, {
            ...(input.name ? { name: input.name } : {}),
            ...(input.city ? { city: input.city } : {}),
            ...(input.avatar ? { avatar: input.avatar } : {}),
          })
        : s.players,
    }));
    logActivity(me.id, 'profile', 'Profil mis à jour');
    return ok(db.get().users.find((u) => u.id === me.id)!);
  },

  async changePassword(current: string, next: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (me.password !== current) return fail('errors.invalidCredentials');
    db.set((s) => ({ users: replaceById(s.users, me.id, { password: next }) }));
    return ok(undefined);
  },

  async updateSettings(settings: Partial<UserSettings>): Promise<ServiceResult<UserSettings>> {
    await latency(150);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const merged = { ...DEFAULT_USER_SETTINGS, ...db.get().settings[me.id], ...settings };
    db.set((s) => ({ settings: { ...s.settings, [me.id]: merged } }));
    return ok(merged);
  },
};

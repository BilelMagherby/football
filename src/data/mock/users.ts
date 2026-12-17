import type { Player, User } from '@/types';
import { avatar, DEMO_PASSWORD } from './assets';

function slugEmail(name: string) {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z\s]/g, '')
      .trim()
      .replace(/\s+/g, '.') + '@mail.tn'
  );
}

/** Players p3..p9 manage teams t2..t8 */
export const MANAGER_PLAYER_IDS = ['p2', 'p3', 'p5', 'p6', 'p8', 'p12', 'p17', 'p28'];

export function buildUsers(players: Player[], now: Date): User[] {
  const iso = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86400000).toISOString();
  const renew = new Date(now.getTime() + 18 * 86400000).toISOString();

  const playerUsers: User[] = players.map((p, i) => {
    const isDemoPlayer = p.id === 'p1';
    const isDemoManager = p.id === 'p2';
    const isManager = MANAGER_PLAYER_IDS.includes(p.id);
    return {
      id: p.userId!,
      email: isDemoPlayer ? 'player@playmatch.tn' : isDemoManager ? 'team@playmatch.tn' : slugEmail(p.name),
      password: DEMO_PASSWORD,
      name: p.name,
      role: isManager ? 'team_manager' : 'player',
      avatar: p.avatar,
      city: p.city,
      phone: `+216 ${20 + (i % 79)} ${String(100 + i * 7).slice(0, 3)} ${String(400 + i * 13).slice(0, 3)}`,
      active: i !== 26,
      playerId: p.id,
      planId: isDemoManager || i % 6 === 3 ? 'player_pro' : 'free',
      planRenewsAt: isDemoManager || i % 6 === 3 ? renew : undefined,
      createdAt: p.joinedAt,
    };
  });

  const others: User[] = [
    {
      id: 'u_owner',
      email: 'owner@playmatch.tn',
      password: DEMO_PASSWORD,
      name: 'Sami Gharbi',
      role: 'stadium_owner',
      avatar: avatar('men', 46),
      city: 'Tunis',
      phone: '+216 98 456 123',
      active: true,
      planId: 'stadium_pro',
      planRenewsAt: renew,
      createdAt: iso(420),
    },
    {
      id: 'u_owner2',
      email: 'hichem.kefi@mail.tn',
      password: DEMO_PASSWORD,
      name: 'Hichem Kefi',
      role: 'stadium_owner',
      avatar: avatar('men', 57),
      city: 'Sousse',
      phone: '+216 97 222 310',
      active: true,
      planId: 'stadium_pro',
      planRenewsAt: renew,
      createdAt: iso(300),
    },
    {
      id: 'u_owner3',
      email: 'mouna.chebbi@mail.tn',
      password: DEMO_PASSWORD,
      name: 'Mouna Chebbi',
      role: 'stadium_owner',
      avatar: avatar('women', 33),
      city: 'Sfax',
      phone: '+216 55 870 441',
      active: true,
      planId: 'free',
      createdAt: iso(120),
    },
    {
      id: 'u_admin',
      email: 'admin@playmatch.tn',
      password: DEMO_PASSWORD,
      name: 'Leila Mansour',
      role: 'admin',
      avatar: avatar('women', 68),
      city: 'Tunis',
      phone: '+216 71 000 000',
      active: true,
      planId: 'free',
      createdAt: iso(800),
    },
  ];

  return [...playerUsers, ...others];
}

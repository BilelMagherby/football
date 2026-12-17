import type { Challenge, Player, Team } from '@/types';
import { IMAGES } from './assets';

type RawTeam = Omit<Team, 'createdAt' | 'requests' | 'cover'> & { cover?: string };

const RAW: RawTeam[] = [
  {
    id: 't1', name: 'Lions de Carthage', shortName: 'LDC', color: '#A5F04C', city: 'Tunis', level: 'advanced', format: '7v7',
    managerId: 'u_p2', captainId: 'p2', memberIds: ['p2', 'p1', 'p13', 'p14', 'p21', 'p23', 'p9'],
    description: "Équipe de Tunis fondée par des amis d'enfance du quartier El Menzah. Nous jouons chaque mardi et jeudi soir et participons au tournoi amateur du Grand Tunis.",
    founded: 2019, wins: 34, draws: 9, losses: 12, goalsFor: 142, goalsAgainst: 88, recruiting: true, missingPositions: ['GK', 'FWD'],
  },
  {
    id: 't2', name: 'Ariana United', shortName: 'ARU', color: '#4CB8F0', city: 'Ariana', level: 'pro', format: '11v11',
    managerId: 'u_p3', captainId: 'p3', memberIds: ['p3', 'p15', 'p26', 'p9'],
    description: "Club amateur compétitif d'Ariana. Entraînements structurés, matchs officiels de ligue régionale et esprit collectif.",
    founded: 2016, wins: 51, draws: 14, losses: 10, goalsFor: 188, goalsAgainst: 74, recruiting: true, missingPositions: ['DEF', 'MID'],
  },
  {
    id: 't3', name: 'Étoile du Sahel FC Amateurs', shortName: 'ESA', color: '#F0544C', city: 'Sousse', level: 'advanced', format: '7v7',
    managerId: 'u_p5', captainId: 'p8', memberIds: ['p5', 'p8', 'p24'],
    description: 'Passionnés de Sousse réunis autour du beau jeu. Matchs le vendredi soir au complexe Sahloul.',
    founded: 2020, wins: 28, draws: 7, losses: 15, goalsFor: 110, goalsAgainst: 82, recruiting: true, missingPositions: ['FWD', 'DEF'],
  },
  {
    id: 't4', name: 'Sfax Warriors', shortName: 'SFW', color: '#F5B83D', city: 'Sfax', level: 'intermediate', format: '5v5',
    managerId: 'u_p6', captainId: 'p19', memberIds: ['p6', 'p16', 'p19', 'p28'],
    description: 'Équipe de five de Sfax, ambiance familiale et compétitive. Nous défions toutes les équipes du sud !',
    founded: 2021, wins: 22, draws: 5, losses: 13, goalsFor: 131, goalsAgainst: 97, recruiting: false, missingPositions: [],
  },
  {
    id: 't5', name: 'Monastir Riviera', shortName: 'MRV', color: '#9B7BF0', city: 'Monastir', level: 'intermediate', format: '7v7',
    managerId: 'u_p8', captainId: 'p7', memberIds: ['p8', 'p7', 'p18', 'p29'],
    description: 'Une équipe mixte et bienveillante basée à Monastir. Tout le monde joue, tout le monde progresse.',
    founded: 2022, wins: 15, draws: 6, losses: 11, goalsFor: 70, goalsAgainst: 61, recruiting: true, missingPositions: ['DEF', 'FWD'],
  },
  {
    id: 't6', name: 'Cap Bon Stars', shortName: 'CBS', color: '#F07BB8', city: 'Nabeul', level: 'advanced', format: '7v7',
    managerId: 'u_p12', captainId: 'p25', memberIds: ['p12', 'p25', 'p11', 'p30'],
    description: 'Les meilleurs joueurs du Cap Bon réunis. Basés entre Nabeul et Hammamet, nous jouons sur gazon naturel.',
    founded: 2018, wins: 40, draws: 10, losses: 9, goalsFor: 160, goalsAgainst: 70, recruiting: false, missingPositions: ['GK'],
  },
  {
    id: 't7', name: 'Radès Thunder', shortName: 'RDT', color: '#72D936', city: 'Ben Arous', level: 'pro', format: '5v5',
    managerId: 'u_p17', captainId: 'p17', memberIds: ['p17', 'p4', 'p27'],
    description: 'Équipe de futsal de Ben Arous. Rapides, techniques, intransigeants. Champions du tournoi Ramadan 2025.',
    founded: 2017, wins: 46, draws: 4, losses: 8, goalsFor: 210, goalsAgainst: 102, recruiting: true, missingPositions: ['MID', 'FWD'],
  },
  {
    id: 't8', name: 'Manouba Old Boys', shortName: 'MOB', color: '#A7B5AE', city: 'Manouba', level: 'beginner', format: '11v11',
    managerId: 'u_p28', captainId: 'p10', memberIds: ['p28', 'p10', 'p22', 'p20'],
    description: 'Le foot du dimanche matin, entre anciens collègues et voisins. Convivialité garantie, café après le match.',
    founded: 2023, wins: 8, draws: 5, losses: 14, goalsFor: 45, goalsAgainst: 66, recruiting: true, missingPositions: ['GK', 'MID', 'DEF'],
  },
];

export function buildTeams(now: Date, players: Player[]): Team[] {
  const iso = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
  const teams: Team[] = RAW.map((t, i) => ({
    ...t,
    cover: i % 2 === 0 ? IMAGES.team : IMAGES.matches[i % 3],
    requests: [],
    createdAt: iso(200 + i * 40),
  }));
  // demo team requests
  teams[0].requests = [
    { id: 'tr1', playerId: 'p4', type: 'request', status: 'pending', message: 'Salut ! Je suis gardien et dispo mardi/jeudi soir.', createdAt: iso(1) },
    { id: 'tr2', playerId: 'p30', type: 'request', status: 'pending', message: 'Attaquant motivé, je peux me déplacer à Tunis.', createdAt: iso(2) },
    { id: 'tr3', playerId: 'p12', type: 'invite', status: 'pending', createdAt: iso(3) },
  ];
  teams[2].requests = [{ id: 'tr4', playerId: 'p1', type: 'invite', status: 'pending', message: 'On cherche un milieu pour vendredi, ça te dit ?', createdAt: iso(1) }];
  // sync teamIds on players
  for (const team of teams) {
    for (const pid of team.memberIds) {
      const p = players.find((x) => x.id === pid);
      if (p && !p.teamIds.includes(team.id)) p.teamIds.push(team.id);
    }
  }
  return teams;
}

export function buildChallenges(now: Date): Challenge[] {
  const at = (d: number, h: number) => {
    const x = new Date(now);
    x.setDate(x.getDate() + d);
    x.setHours(h, 0, 0, 0);
    return x.toISOString();
  };
  return [
    { id: 'c1', fromTeamId: 't7', toTeamId: 't1', date: at(5, 20), stadiumId: 's2', message: 'Un match amical à Radès ? On vous attend !', status: 'pending', createdAt: at(-1, 10) },
    { id: 'c2', fromTeamId: 't1', toTeamId: 't2', date: at(9, 19), stadiumId: 's1', message: 'Revanche du mois dernier ?', status: 'accepted', createdAt: at(-3, 12) },
    { id: 'c3', fromTeamId: 't1', toTeamId: 't8', date: at(-12, 10), stadiumId: 's3', message: 'Match amical du dimanche.', status: 'played', result: { home: 5, away: 2 }, createdAt: at(-20, 12) },
    { id: 'c4', fromTeamId: 't3', toTeamId: 't1', date: at(-25, 21), stadiumId: 's4', message: 'Match au Sahel ?', status: 'played', result: { home: 3, away: 3 }, createdAt: at(-30, 12) },
    { id: 'c5', fromTeamId: 't6', toTeamId: 't3', date: at(7, 18), stadiumId: 's7', message: 'Derby du Sahel et du Cap Bon !', status: 'pending', createdAt: at(-2, 12) },
  ];
}

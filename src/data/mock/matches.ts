import type { Match, Pitch, Position, SkillLevel, Format, Stadium, MatchVisibility } from '@/types';
import { IMAGES } from './assets';

interface RawMatch {
  title: string;
  organizerId: string;
  stadiumId: string;
  day: number; // offset from today
  hour: number;
  format: Format;
  level: SkillLevel;
  participants: string[];
  positions: Position[];
  price: number;
  visibility?: MatchVisibility;
  cancelled?: boolean;
  description: string;
  result?: { scoreA: number; scoreB: number; winnerIds: string[] };
  teamId?: string;
}

const FORMAT_MAX: Record<Format, number> = { '5v5': 10, '7v7': 14, '11v11': 22 };

const RAW: RawMatch[] = [
  { title: 'Five du mardi soir', organizerId: 'p1', stadiumId: 's1', day: 1, hour: 20, format: '5v5', level: 'intermediate', participants: ['p1', 'p13', 'p21', 'p14', 'p9', 'p23'], positions: ['GK', 'DEF'], price: 8, visibility: 'request', description: "Match convivial mais rythmé entre collègues et amis. On cherche un gardien et un défenseur. Chasubles fournies, arrivée 10 min avant." },
  { title: 'Clasico El Menzah 7v7', organizerId: 'p2', stadiumId: 's1', day: 2, hour: 21, format: '7v7', level: 'advanced', participants: ['p2', 'p1', 'p13', 'p14', 'p21', 'p17', 'p26', 'p3', 'p15'], positions: ['GK', 'MID', 'FWD'], price: 9, description: 'Match à 7 de bon niveau. Merci de respecter les horaires, on joue 90 minutes.', teamId: 't1' },
  { title: 'Futsal Radès Night', organizerId: 'p17', stadiumId: 's2', day: 1, hour: 22, format: '5v5', level: 'pro', participants: ['p17', 'p4', 'p27', 'p3', 'p13', 'p30', 'p25', 'p10', 'p21', 'p26'], positions: [], price: 7, description: 'Futsal intense, niveau élevé. Match complet — inscrivez-vous en liste pour la semaine prochaine.' },
  { title: 'Coucher de soleil à La Marsa', organizerId: 'p14', stadiumId: 's3', day: 3, hour: 18, format: '7v7', level: 'intermediate', participants: ['p14', 'p15', 'p9', 'p21'], positions: ['GK', 'DEF', 'MID', 'FWD'], price: 10, description: 'Match mixte face à la mer, ambiance détendue. Tous niveaux intermédiaires bienvenus.' },
  { title: 'Sahloul Sunday League', organizerId: 'p5', stadiumId: 's4', day: 4, hour: 10, format: '11v11', level: 'advanced', participants: ['p5', 'p8', 'p24', 'p18', 'p7', 'p29', 'p11', 'p25', 'p12', 'p19', 'p6', 'p16'], positions: ['DEF', 'MID', 'FWD'], price: 12, description: "Grand match à 11 sur gazon naturel à Sousse. Arbitre officiel présent. Prévoir crampons moulés." },
  { title: 'Marina Five Monastir', organizerId: 'p7', stadiumId: 's5', day: 2, hour: 19, format: '5v5', level: 'intermediate', participants: ['p7', 'p18', 'p29'], positions: ['DEF', 'MID', 'FWD'], price: 6, description: 'Five du soir à la marina. On cherche des joueurs motivés et ponctuels.' },
  { title: 'Yasmine Premium 11', organizerId: 'p30', stadiumId: 's6', day: 6, hour: 17, format: '11v11', level: 'pro', participants: ['p30', 'p11', 'p25', 'p12', 'p20', 'p3', 'p13', 'p17'], positions: ['GK', 'DEF', 'MID'], price: 15, description: 'Match haut niveau sur le magnifique terrain naturel de Yasmine Hammamet.' },
  { title: 'Nabeul Students Cup', organizerId: 'p12', stadiumId: 's7', day: 5, hour: 16, format: '5v5', level: 'beginner', participants: ['p12', 'p20', 'p11'], positions: ['GK', 'DEF', 'FWD'], price: 4, description: 'Match étudiant, ambiance cool, tarif réduit. Les débutants sont les bienvenus !' },
  { title: 'Sfax Friday Five', organizerId: 'p28', stadiumId: 's8', day: 3, hour: 21, format: '5v5', level: 'advanced', participants: ['p28', 'p19', 'p6', 'p16', 'p22'], positions: ['MID', 'FWD'], price: 5, description: 'Le rendez-vous hebdomadaire du vendredi à Sfax. Bon niveau requis.' },
  { title: 'Olympic 7 Sfax', organizerId: 'p19', stadiumId: 's8', day: 8, hour: 20, format: '7v7', level: 'intermediate', participants: ['p19', 'p16', 'p28', 'p6'], positions: ['GK', 'DEF', 'MID', 'FWD'], price: 7, description: 'Match à 7 au Sfax Olympic Center. Places disponibles à tous les postes.' },
  { title: 'Ariana Afterwork', organizerId: 'p15', stadiumId: 's1', day: 4, hour: 19, format: '5v5', level: 'intermediate', participants: ['p15', 'p26', 'p9', 'p1'], positions: ['GK', 'DEF', 'FWD'], price: 8, description: 'Match afterwork pour décompresser. Ambiance amicale, niveau intermédiaire.' },
  { title: 'Manouba Morning Game', organizerId: 'p10', stadiumId: 's1', day: 7, hour: 9, format: '7v7', level: 'beginner', participants: ['p10', 'p22', 'p20', 'p28'], positions: ['GK', 'MID', 'FWD'], price: 6, description: 'Match du dimanche matin tranquille. Café offert après le match !' },
  { title: 'Ben Arous Challenge', organizerId: 'p4', stadiumId: 's2', day: 9, hour: 20, format: '5v5', level: 'advanced', participants: ['p4', 'p27', 'p17'], positions: ['DEF', 'MID', 'FWD'], price: 7, visibility: 'request', description: 'Match sur demande — présentez-vous brièvement dans votre demande.' },
  { title: 'Hammamet Beach Vibes', organizerId: 'p11', stadiumId: 's6', day: 10, hour: 18, format: '7v7', level: 'intermediate', participants: ['p11', 'p20', 'p30'], positions: ['GK', 'DEF', 'MID', 'FWD'], price: 11, description: 'Match à 7 sur gazon naturel puis détente au café de la plage.' },
  { title: 'Tunis Night League', organizerId: 'p13', stadiumId: 's3', day: 12, hour: 21, format: '7v7', level: 'pro', participants: ['p13', 'p3', 'p1', 'p25'], positions: ['GK', 'DEF', 'MID'], price: 12, description: 'Rencontre de haut niveau pour joueurs expérimentés. Fair-play obligatoire.' },
  { title: 'Match annulé — pluie', organizerId: 'p21', stadiumId: 's3', day: 2, hour: 17, format: '5v5', level: 'intermediate', participants: ['p21', 'p23'], positions: ['DEF'], price: 7, cancelled: true, description: 'Match annulé en raison des intempéries prévues. Reprogrammation à venir.' },
  // completed matches
  { title: 'Five du jeudi', organizerId: 'p1', stadiumId: 's1', day: -3, hour: 20, format: '5v5', level: 'intermediate', participants: ['p1', 'p13', 'p21', 'p14', 'p9', 'p23', 'p2', 'p15', 'p26', 'p4'], positions: [], price: 8, description: 'Super match, merci à tous !', result: { scoreA: 7, scoreB: 5, winnerIds: ['p1', 'p13', 'p21', 'p14', 'p9'] } },
  { title: 'El Menzah 7 du samedi', organizerId: 'p2', stadiumId: 's1', day: -6, hour: 18, format: '7v7', level: 'advanced', participants: ['p2', 'p1', 'p13', 'p14', 'p21', 'p23', 'p9', 'p3', 'p15', 'p26', 'p17', 'p4', 'p27', 'p30'], positions: [], price: 9, description: 'Match amical entre les Lions et des invités.', result: { scoreA: 4, scoreB: 4, winnerIds: [] }, teamId: 't1' },
  { title: 'Radès Futsal Cup', organizerId: 'p17', stadiumId: 's2', day: -10, hour: 21, format: '5v5', level: 'pro', participants: ['p17', 'p4', 'p27', 'p1', 'p3', 'p13', 'p30', 'p25', 'p10', 'p21'], positions: [], price: 7, description: 'Tournoi éclair de futsal.', result: { scoreA: 3, scoreB: 6, winnerIds: ['p1', 'p3', 'p13', 'p30', 'p25'] } },
  { title: 'Sousse Derby amical', organizerId: 'p8', stadiumId: 's4', day: -8, hour: 19, format: '7v7', level: 'advanced', participants: ['p8', 'p5', 'p24', 'p7', 'p18', 'p29', 'p11', 'p12'], positions: [], price: 8, description: 'Derby amical du Sahel.', result: { scoreA: 2, scoreB: 1, winnerIds: ['p8', 'p5', 'p24', 'p7'] } },
];

export function buildMatches(now: Date, stadiums: Stadium[], pitches: Pitch[]): Match[] {
  return RAW.map((r, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() + r.day);
    date.setHours(r.hour, 0, 0, 0);
    const stadium = stadiums.find((s) => s.id === r.stadiumId)!;
    const pitch = pitches.find((p) => p.stadiumId === r.stadiumId && p.format === r.format) ?? pitches.find((p) => p.stadiumId === r.stadiumId);
    const max = FORMAT_MAX[r.format];
    const completed = r.day < 0;
    const status = r.cancelled ? 'cancelled' : completed ? 'completed' : r.participants.length >= max ? 'full' : 'open';
    const created = new Date(now.getTime() - (10 + i) * 86400000);
    return {
      id: `m${i + 1}`,
      title: r.title,
      image: i % 4 === 3 ? stadium.images[0] : IMAGES.matches[i % 3],
      organizerId: r.organizerId,
      teamId: r.teamId,
      stadiumId: r.stadiumId,
      pitchId: pitch?.id,
      city: stadium.city,
      date: date.toISOString(),
      durationMin: r.format === '11v11' ? 90 : 60,
      format: r.format,
      level: r.level,
      maxPlayers: max,
      participantIds: r.participants,
      requiredPositions: r.positions,
      pricePerPlayer: r.price,
      status,
      visibility: r.visibility ?? 'public',
      description: r.description,
      requests: [],
      invitedIds: [],
      result: r.result,
      createdAt: created.toISOString(),
    } satisfies Match;
  });
}

/** Adds demo join requests (organizer p1 can accept/reject them). */
export function addDemoRequests(matches: Match[], now: Date) {
  const iso = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
  const m1 = matches.find((m) => m.id === 'm1');
  if (m1) {
    m1.requests = [
      { id: 'jr1', playerId: 'p4', status: 'pending', message: 'Gardien dispo, je peux venir !', createdAt: iso(5) },
      { id: 'jr2', playerId: 'p10', status: 'pending', message: 'Défenseur, je joue souvent à El Menzah.', createdAt: iso(9) },
    ];
  }
  const m13 = matches.find((m) => m.id === 'm13');
  if (m13) m13.requests = [{ id: 'jr3', playerId: 'p1', status: 'pending', message: 'Milieu offensif, motivé !', createdAt: iso(20) }];
  const m14 = matches.find((m) => m.id === 'm14');
  if (m14) m14.invitedIds = ['p1'];
}

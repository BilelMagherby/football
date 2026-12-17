import type { Availability, City, Format, Player, Position, PreferredFoot, SkillLevel } from '@/types';
import { avatar, seeded } from './assets';

interface RawPlayer {
  name: string;
  g: 'men' | 'women';
  a: number;
  pos: Position;
  sec?: Position;
  city: City;
  level: SkillLevel;
  foot: PreferredFoot;
  bio: string;
}

const RAW: RawPlayer[] = [
  { name: 'Bilel Magherby', g: 'men', a: 32, pos: 'MID', sec: 'FWD', city: 'Tunis', level: 'advanced', foot: 'right', bio: "Milieu box-to-box, j'adore organiser le jeu et presser haut. Disponible le soir après le travail à Tunis et La Marsa." },
  { name: 'Karim Trabelsi', g: 'men', a: 45, pos: 'DEF', sec: 'MID', city: 'Tunis', level: 'advanced', foot: 'left', bio: "Capitaine et manager des Lions de Carthage. Défenseur central solide, bonne relance et leadership sur le terrain." },
  { name: 'Mehdi Jaziri', g: 'men', a: 11, pos: 'FWD', city: 'Ariana', level: 'pro', foot: 'right', bio: 'Ancien joueur de Ligue 2 tunisienne. Attaquant rapide, finisseur, toujours partant pour un 5 contre 5 intense.' },
  { name: 'Amine Bouazizi', g: 'men', a: 22, pos: 'GK', city: 'Ben Arous', level: 'advanced', foot: 'right', bio: 'Gardien réactif avec de bons réflexes. Je joue surtout le week-end à Ben Arous et Radès.' },
  { name: 'Skander Hamdi', g: 'men', a: 54, pos: 'MID', city: 'Sousse', level: 'intermediate', foot: 'both', bio: 'Milieu créatif, bonne vision du jeu. Je cherche une équipe régulière à Sousse pour le championnat amateur.' },
  { name: 'Rami Chaabane', g: 'men', a: 67, pos: 'DEF', city: 'Sfax', level: 'intermediate', foot: 'right', bio: 'Latéral droit endurant, aime monter et centrer. Supporter du CSS depuis toujours.' },
  { name: 'Walid Mejri', g: 'men', a: 3, pos: 'FWD', sec: 'MID', city: 'Monastir', level: 'advanced', foot: 'left', bio: "Ailier gaucher, dribbleur. Je joue au futsal depuis 10 ans, toujours motivé pour un match du soir." },
  { name: 'Nizar Khelifi', g: 'men', a: 76, pos: 'GK', city: 'Sousse', level: 'pro', foot: 'right', bio: 'Gardien expérimenté, ancien de la sélection universitaire. Excellent jeu au pied.' },
  { name: 'Hamza Riahi', g: 'men', a: 29, pos: 'MID', city: 'Ariana', level: 'beginner', foot: 'right', bio: "J'ai repris le foot récemment pour le plaisir et la forme. Ambiance conviviale avant tout !" },
  { name: 'Oussama Dridi', g: 'men', a: 85, pos: 'DEF', city: 'Manouba', level: 'advanced', foot: 'right', bio: 'Défenseur rugueux mais fair-play. Disponible en semaine et le dimanche matin.' },
  { name: 'Aymen Sassi', g: 'men', a: 41, pos: 'FWD', city: 'Hammamet', level: 'intermediate', foot: 'right', bio: 'Avant-centre de pointe, bon de la tête. Je joue souvent à Hammamet et Nabeul.' },
  { name: 'Bilel Gharsalli', g: 'men', a: 18, pos: 'MID', sec: 'DEF', city: 'Nabeul', level: 'advanced', foot: 'right', bio: 'Milieu récupérateur, gros volume de jeu. Organisateur de matchs hebdomadaires à Nabeul.' },
  { name: 'Fares Mabrouk', g: 'men', a: 61, pos: 'FWD', city: 'Tunis', level: 'pro', foot: 'left', bio: 'Numéro 10, passeur décisif. Je cherche des matchs compétitifs à Tunis le soir.' },
  { name: 'Sarra Belhadj', g: 'women', a: 44, pos: 'MID', city: 'Tunis', level: 'advanced', foot: 'right', bio: "Joueuse de l'équipe féminine universitaire. Matchs mixtes bienvenus, bonne technique." },
  { name: 'Ines Ayari', g: 'women', a: 65, pos: 'FWD', city: 'Ariana', level: 'intermediate', foot: 'right', bio: 'Attaquante rapide, je joue en 5 contre 5 deux fois par semaine.' },
  { name: 'Ghassen Toumi', g: 'men', a: 14, pos: 'GK', city: 'Sfax', level: 'intermediate', foot: 'left', bio: 'Gardien gaucher, bon sur les sorties aériennes. Toujours ponctuel !' },
  { name: 'Mohamed Ali Jebali', g: 'men', a: 36, pos: 'DEF', city: 'Ben Arous', level: 'pro', foot: 'right', bio: 'Défenseur central, ancien joueur de club formateur. Lecture du jeu et anticipation.' },
  { name: 'Anis Ferchichi', g: 'men', a: 47, pos: 'MID', city: 'Monastir', level: 'intermediate', foot: 'right', bio: 'Milieu polyvalent, je joue partout où l’équipe a besoin de moi.' },
  { name: 'Hatem Zouari', g: 'men', a: 52, pos: 'FWD', city: 'Sfax', level: 'advanced', foot: 'right', bio: 'Buteur instinctif, plus de 40 buts la saison dernière en ligue amateur.' },
  { name: 'Marwen Klai', g: 'men', a: 8, pos: 'DEF', city: 'Hammamet', level: 'beginner', foot: 'right', bio: 'Débutant motivé, je cherche des matchs détendus pour progresser.' },
  { name: 'Yassine Ouertani', g: 'men', a: 90, pos: 'MID', city: 'Tunis', level: 'intermediate', foot: 'left', bio: 'Milieu gaucher technique, fan de jeu de possession.' },
  { name: 'Achraf Saidi', g: 'men', a: 23, pos: 'FWD', city: 'Manouba', level: 'intermediate', foot: 'right', bio: 'Ailier droit percutant, disponible les soirs de semaine.' },
  { name: 'Lotfi Ben Salah', g: 'men', a: 71, pos: 'GK', city: 'Tunis', level: 'beginner', foot: 'right', bio: 'Gardien du dimanche, ambiance avant tout. Toujours partant pour dépanner.' },
  { name: 'Nour Hammami', g: 'women', a: 26, pos: 'DEF', city: 'Sousse', level: 'intermediate', foot: 'right', bio: 'Défenseure solide, je joue dans une équipe mixte à Sousse.' },
  { name: 'Wassim Labidi', g: 'men', a: 33, pos: 'MID', city: 'Nabeul', level: 'pro', foot: 'right', bio: 'Ancien espoir de l’Étoile, milieu technique, frappe lointaine redoutable.' },
  { name: 'Tarek Mzoughi', g: 'men', a: 58, pos: 'DEF', city: 'Ariana', level: 'advanced', foot: 'left', bio: 'Latéral gauche offensif, bonne endurance. Disponible le week-end.' },
  { name: 'Seifeddine Arfaoui', g: 'men', a: 79, pos: 'FWD', city: 'Ben Arous', level: 'beginner', foot: 'right', bio: 'Je découvre le foot à 7, toujours de bonne humeur sur le terrain.' },
  { name: 'Houssem Baccar', g: 'men', a: 5, pos: 'MID', city: 'Sfax', level: 'advanced', foot: 'right', bio: 'Meneur de jeu, très bon en passes longues. Organise des matchs à Sfax chaque vendredi.' },
  { name: 'Rania Gharbi', g: 'women', a: 50, pos: 'GK', city: 'Monastir', level: 'advanced', foot: 'right', bio: 'Gardienne réactive, ex-joueuse en club féminin. Matchs mixtes ou féminins.' },
  { name: 'Zied Ben Amor', g: 'men', a: 96, pos: 'FWD', sec: 'MID', city: 'Hammamet', level: 'pro', foot: 'both', bio: 'Attaquant ambidextre, rapide et technique. Toujours à la recherche de matchs de haut niveau.' },
];

const LEVEL_BASE: Record<SkillLevel, number> = { beginner: 3.2, intermediate: 3.8, advanced: 4.3, pro: 4.7 };

export function buildPlayers(now: Date): Player[] {
  const rnd = seeded(42);
  const avails: Availability[][] = [['evenings'], ['weekends'], ['evenings', 'weekends'], ['weekdays', 'evenings'], ['weekdays', 'evenings', 'weekends']];
  const formats: Format[][] = [['5v5'], ['5v5', '7v7'], ['7v7', '11v11'], ['5v5', '7v7', '11v11'], ['11v11']];
  return RAW.map((r, i) => {
    const played = Math.round(12 + rnd() * 140);
    const wins = Math.round(played * (0.35 + rnd() * 0.3));
    const goalsFactor = r.pos === 'FWD' ? 0.9 : r.pos === 'MID' ? 0.4 : r.pos === 'DEF' ? 0.12 : 0;
    const joined = new Date(now);
    joined.setDate(joined.getDate() - Math.round(60 + rnd() * 700));
    return {
      id: `p${i + 1}`,
      userId: `u_p${i + 1}`,
      name: r.name,
      avatar: avatar(r.g, r.a),
      position: r.pos,
      secondaryPosition: r.sec,
      city: r.city,
      level: r.level,
      rating: Math.min(5, Math.round((LEVEL_BASE[r.level] + rnd() * 0.4) * 10) / 10),
      matchesPlayed: played,
      wins,
      goals: Math.round(played * goalsFactor * (0.6 + rnd() * 0.8)),
      assists: Math.round(played * (r.pos === 'GK' ? 0.02 : 0.25) * (0.5 + rnd())),
      preferredFoot: r.foot,
      age: Math.round(19 + rnd() * 18),
      height: Math.round(168 + rnd() * 22),
      bio: r.bio,
      availability: avails[i % avails.length],
      formats: formats[(i * 3) % formats.length],
      available: rnd() > 0.2,
      teamIds: [],
      joinedAt: joined.toISOString(),
    } satisfies Player;
  });
}

export const PLAYER_GENDERS = RAW.map((r) => r.g);

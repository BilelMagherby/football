import type { Review } from '@/types';
import { avatar, seeded } from './assets';

const AUTHORS = [
  { name: 'Mehdi J.', a: avatar('men', 11) },
  { name: 'Sarra B.', a: avatar('women', 44) },
  { name: 'Walid M.', a: avatar('men', 3) },
  { name: 'Fares M.', a: avatar('men', 61) },
  { name: 'Ines A.', a: avatar('women', 65) },
  { name: 'Aymen S.', a: avatar('men', 41) },
  { name: 'Houssem B.', a: avatar('men', 5) },
  { name: 'Nour H.', a: avatar('women', 26) },
  { name: 'Bilel G.', a: avatar('men', 18) },
  { name: 'Tarek M.', a: avatar('men', 58) },
];

const STADIUM_COMMENTS = [
  { r: 5, c: 'Terrain impeccable, éclairage parfait pour les matchs du soir. Le personnel est très accueillant.' },
  { r: 5, c: 'Meilleur complexe de la région. Vestiaires propres et douches chaudes, rien à redire.' },
  { r: 4, c: 'Très bon gazon synthétique, juste un peu difficile de se garer le vendredi soir.' },
  { r: 4, c: 'Bon rapport qualité-prix. La réservation était simple et le terrain prêt à l’heure.' },
  { r: 3, c: 'Correct dans l’ensemble mais les filets des buts mériteraient d’être changés.' },
  { r: 5, c: 'Ambiance top, cafétéria sympa après le match. On revient chaque semaine !' },
];

const PLAYER_COMMENTS = [
  { r: 5, c: 'Excellent coéquipier, très fair-play et toujours ponctuel.' },
  { r: 4, c: 'Bon niveau technique, communique bien sur le terrain.' },
  { r: 5, c: 'Un vrai leader, il rend toute l’équipe meilleure.' },
  { r: 4, c: 'Joueur sérieux et motivé, je recommande.' },
];

const TEAM_COMMENTS = [
  { r: 5, c: 'Équipe très respectueuse, match amical de grande qualité.' },
  { r: 4, c: 'Bonne organisation, ponctuels et fair-play. À refaire !' },
  { r: 3, c: 'Match un peu tendu mais globalement correct.' },
];

export function buildReviews(now: Date, stadiumIds: string[], playerIds: string[], teamIds: string[]): Review[] {
  const rnd = seeded(99);
  const reviews: Review[] = [];
  let n = 0;
  const iso = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
  const push = (targetType: Review['targetType'], targetId: string, pool: { r: number; c: string }[], count: number) => {
    for (let i = 0; i < count; i++) {
      const author = AUTHORS[Math.floor(rnd() * AUTHORS.length)];
      const item = pool[Math.floor(rnd() * pool.length)];
      n++;
      reviews.push({
        id: `r${n}`,
        targetType,
        targetId,
        authorName: author.name,
        authorAvatar: author.a,
        rating: item.r,
        comment: item.c,
        createdAt: iso(Math.round(1 + rnd() * 120)),
      });
    }
  };
  stadiumIds.forEach((id, i) => push('stadium', id, STADIUM_COMMENTS, 3 + (i % 3)));
  playerIds.forEach((id, i) => push('player', id, PLAYER_COMMENTS, 1 + (i % 3)));
  teamIds.forEach((id) => push('team', id, TEAM_COMMENTS, 2));
  // owner reply example
  const first = reviews.find((r) => r.targetType === 'stadium' && r.targetId === 's1');
  if (first) first.reply = 'Merci beaucoup pour votre retour, à très bientôt sur nos terrains !';
  return reviews;
}

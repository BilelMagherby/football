import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, MapPin, MessageSquare, Star, Trophy, Zap } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useServiceFeedback } from '@/hooks/useError';
import { playerService, socialService } from '@/services';
import { Avatar, Badge, Button, Card, EmptyState, RatingStars, Textarea } from '@/components/common';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function PlayerDetailPage() {
  const { id } = useParams();
  const { t, lang } = useT();
  const { user } = useAuth();
  const fav = useFavorites();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const players = useDb((s) => s.players);
  const matches = useDb((s) => s.matches);
  const reviews = useDb((s) => s.reviews);
  const teams = useDb((s) => s.teams);

  const player = useMemo(() => players.find((p) => p.id === id), [players, id]);
  const playerMatches = useMemo(
    () => (player ? matches.filter((m) => m.participantIds.includes(player.id)).slice(0, 8) : []),
    [matches, player],
  );
  const playerReviews = useMemo(
    () => (player ? reviews.filter((r) => r.targetType === 'player' && r.targetId === player.id && !r.hidden) : []),
    [reviews, player],
  );
  const playerTeams = useMemo(
    () => (player ? teams.filter((tm) => tm.memberIds.includes(player.id)) : []),
    [teams, player],
  );

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  if (!player) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title={t('common.states.notFound')}
          action={<Button asChild><Link to="/players">{t('common.actions.back')}</Link></Button>}
        />
      </div>
    );
  }

  const isFav = fav.players.includes(player.id);
  const winRate = player.matchesPlayed ? Math.round((player.wins / player.matchesPlayed) * 100) : 0;

  const handleFav = async () => {
    if (!user) return navigate('/login');
    const res = await playerService.toggleFavorite(player.id);
    if (!res.ok) return showError(res.error);
    toast.success(res.data ? t('common.actions.addFavorite') : t('common.actions.removeFavorite'));
  };

  const handleMessage = async () => {
    if (!user) return navigate('/login');
    const res = await socialService.startConversation({
      name: player.name,
      avatar: player.avatar,
      role: `${t(`common.positions.${player.position}`)} · ${t(`common.cities.${player.city}`)}`,
      playerId: player.id,
    });
    if (!res.ok) return showError(res.error);
    navigate(`/dashboard/messages?c=${res.data.id}`);
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (comment.trim().length < 4) return;
    setBusy(true);
    const res = await playerService.addReview(player.id, rating, comment.trim());
    setBusy(false);
    if (!res.ok) return showError(res.error);
    setComment('');
    toast.success(t('common.states.success'));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Link to="/players" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
        <ArrowLeft className="h-4 w-4 flip-rtl" /> {t('common.actions.back')}
      </Link>

      {/* Header card */}
      <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar src={player.avatar} name={player.name} size="xl" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{player.name}</h1>
              <Badge variant="primary">{t(`common.positions.${player.position}`)}</Badge>
              <Badge variant="muted">{t(`common.levels.${player.level}`)}</Badge>
            </div>
            <p className="text-sm text-muted flex items-center gap-2 mt-2">
              <MapPin className="h-4 w-4 text-primary" /> {t(`common.cities.${player.city}`)} ·{' '}
              <Star className="h-4 w-4 fill-primary text-primary" /> {player.rating.toFixed(1)} ({playerReviews.length}{' '}
              {t('common.labels.reviews')})
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {player.formats.map((f) => (
                <Badge key={f} variant="default">{t(`common.formats.${f}`)}</Badge>
              ))}
              {player.availability.map((a) => (
                <Badge key={a} variant="info">{t(`common.availability.${a}`)}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleFav}>
            <Heart className={cn('h-4 w-4', isFav && 'fill-danger text-danger')} />
            {isFav ? t('common.actions.saved') : t('common.actions.addFavorite')}
          </Button>
          <Button onClick={handleMessage}>
            <MessageSquare className="h-4 w-4" />
            {t('pages.players.sendMessage')}
          </Button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <Trophy className="h-5 w-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-black text-white">{player.matchesPlayed}</p>
          <p className="text-xs text-muted">{t('common.labels.matchesPlayed')}</p>
        </Card>
        <Card className="p-4 text-center">
          <Zap className="h-5 w-5 text-primary mx-auto mb-1" />
          <p className="text-2xl font-black text-primary">{winRate}%</p>
          <p className="text-xs text-muted">{t('pages.players.winRate')}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-black text-white mt-6">{player.goals}</p>
          <p className="text-xs text-muted">{t('common.labels.goals')}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-black text-white mt-6">{player.assists}</p>
          <p className="text-xs text-muted">{t('common.labels.assists')}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">{t('pages.players.biography')}</h2>
            <p className="text-sm text-white/90 leading-relaxed">{player.bio || '—'}</p>
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 text-sm">
              <div>
                <p className="text-xs text-muted">{t('pages.players.preferredFoot')}</p>
                <p className="font-bold text-white">{t(`common.feet.${player.preferredFoot}`)}</p>
              </div>
              <div>
                <p className="text-xs text-muted">{t('pages.players.age')}</p>
                <p className="font-bold text-white">{player.age}</p>
              </div>
              <div>
                <p className="text-xs text-muted">{t('pages.players.height')}</p>
                <p className="font-bold text-white">{player.height} cm</p>
              </div>
            </div>
          </Card>

          {/* Match history */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">{t('pages.players.matchHistory')}</h2>
            {playerMatches.length === 0 ? (
              <p className="text-sm text-muted">{t('common.states.empty')}</p>
            ) : (
              <div className="space-y-2.5">
                {playerMatches.map((m) => (
                  <Link
                    key={m.id}
                    to={`/matches/${m.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3.5 hover:border-primary/40 border border-transparent transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{m.title}</p>
                      <p className="text-xs text-muted">{formatDate(m.date, lang, 'PP')} · {t(`common.formats.${m.format}`)}</p>
                    </div>
                    <Badge variant={m.status === 'completed' ? 'muted' : 'primary'}>
                      {m.result ? `${m.result.scoreA} - ${m.result.scoreB}` : t(`common.matchStatus.${m.status}`)}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Reviews */}
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">{t('pages.players.reviews')} ({playerReviews.length})</h2>
            <form onSubmit={handleReview} className="space-y-3 rounded-xl bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{t('pages.players.leaveReview')}</span>
                <RatingStars value={rating} size={18} interactive onChange={setRating} />
              </div>
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} placeholder="..." />
              <Button size="sm" type="submit" loading={busy}>{t('common.actions.submit')}</Button>
            </form>
            <div className="space-y-3">
              {playerReviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-surface-2 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={r.authorAvatar} name={r.authorName} size="xs" />
                      <span className="text-sm font-bold text-white">{r.authorName}</span>
                    </div>
                    <RatingStars value={r.rating} />
                  </div>
                  <p className="text-sm text-white/85">{r.comment}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Teams */}
        <div className="space-y-6">
          <Card className="p-6 space-y-3">
            <h3 className="text-base font-bold text-white">{t('common.nav.teams')}</h3>
            {playerTeams.length === 0 ? (
              <p className="text-xs text-muted">{t('common.states.empty')}</p>
            ) : (
              playerTeams.map((tm) => (
                <Link key={tm.id} to={`/teams/${tm.id}`} className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 hover:bg-surface-3 transition-colors">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center font-black text-xs text-primary-foreground" style={{ backgroundColor: tm.color }}>
                    {tm.shortName}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{tm.name}</p>
                    <p className="text-xs text-muted">{t(`common.cities.${tm.city}`)} · {t(`common.formats.${tm.format}`)}</p>
                  </div>
                </Link>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

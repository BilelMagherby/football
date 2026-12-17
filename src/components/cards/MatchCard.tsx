import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Calendar, Clock, MapPin, Share2, Users } from 'lucide-react';
import type { Match } from '@/types';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useServiceFeedback } from '@/hooks/useError';
import { matchService } from '@/services';
import { Avatar, Badge, Button, Card, SafeImage } from '@/components/common';
import { formatDayLabel, formatPrice, formatTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function MatchCard({ match }: { match: Match }) {
  const { t, lang } = useT();
  const { user, player } = useAuth();
  const fav = useFavorites();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const organizer = useDb((s) => s.players.find((p) => p.id === match.organizerId));
  const stadium = useDb((s) => s.stadiums.find((st) => st.id === match.stadiumId));

  const spotsLeft = Math.max(0, match.maxPlayers - match.participantIds.length);
  const isJoined = Boolean(player && match.participantIds.includes(player.id));
  const isSaved = fav.matches.includes(match.id);
  const canJoin = match.status === 'open' && !isJoined && spotsLeft > 0;

  const handleJoin = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    setBusy(true);
    const res = await matchService.join(match.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(match.visibility === 'request' ? t('pages.matches.requestSent') : t('common.states.success'));
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    const res = await matchService.toggleSave(match.id);
    if (!res.ok) return showError(res.error);
    toast.success(res.data ? t('common.actions.saved') : t('common.actions.removeFavorite'));
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `${window.location.origin}/matches/${match.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('common.states.linkCopied'));
    } catch {
      toast.info(url);
    }
  };

  const statusVariant =
    match.status === 'open' ? 'primary' : match.status === 'full' ? 'warning' : match.status === 'cancelled' ? 'danger' : 'muted';

  return (
    <Card className="group overflow-hidden flex flex-col hover:border-primary/40 transition-all duration-300">
      <Link to={`/matches/${match.id}`} className="relative h-44 overflow-hidden block">
        <SafeImage src={match.image} alt={match.title} className="h-full w-full group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/25 to-transparent" />
        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          <Badge variant={statusVariant}>{t(`common.matchStatus.${match.status}`)}</Badge>
          <Badge variant="default" className="bg-black/60 backdrop-blur-md">
            {t(`common.formats.${match.format}`)}
          </Badge>
        </div>
        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            aria-label={t('common.actions.save')}
            className={cn(
              'h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer',
              isSaved ? 'bg-primary text-primary-foreground' : 'bg-black/55 text-white hover:bg-black/80',
            )}
          >
            <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={t('common.actions.share')}
            className="h-8 w-8 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between gap-2">
          <div>
            <h3 className="font-bold text-white text-base line-clamp-1 group-hover:text-primary transition-colors">{match.title}</h3>
            <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5 line-clamp-1">
              <MapPin className="h-3 w-3 text-primary shrink-0" />
              {stadium?.name ?? match.city} · {t(`common.cities.${match.city}`)}
            </p>
          </div>
          <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-extrabold text-primary-foreground shrink-0">
            {formatPrice(match.pricePerPlayer, lang)}
          </span>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            {formatDayLabel(match.date, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {formatTime(match.date, lang)}
          </span>
          <Badge variant="muted">{t(`common.levels.${match.level}`)}</Badge>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-white font-medium">
            <Users className="h-3.5 w-3.5 text-primary" />
            {match.participantIds.length}/{match.maxPlayers} ·{' '}
            <span className={spotsLeft > 0 ? 'text-primary' : 'text-warning'}>
              {spotsLeft > 0 ? t('common.labels.spotsLeft', { count: spotsLeft }) : t('common.labels.full')}
            </span>
          </span>
        </div>

        {match.requiredPositions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {match.requiredPositions.map((pos) => (
              <span key={pos} className="rounded-md bg-surface-2 border border-white/10 px-2 py-0.5 text-[11px] text-muted">
                {t(`common.positions.${pos}`)}
              </span>
            ))}
          </div>
        )}

        {organizer && (
          <div className="flex items-center gap-2 pt-2 border-t border-white/10">
            <Avatar src={organizer.avatar} name={organizer.name} size="xs" />
            <span className="text-xs text-muted truncate">
              {t('common.labels.organizer')}: <strong className="text-white">{organizer.name}</strong>
            </span>
          </div>
        )}

        <div className="mt-auto pt-2 flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link to={`/matches/${match.id}`}>{t('common.actions.viewDetails')}</Link>
          </Button>
          {canJoin ? (
            <Button variant="primary" size="sm" className="flex-1" loading={busy} onClick={handleJoin}>
              {t('common.actions.join')}
            </Button>
          ) : isJoined ? (
            <Badge variant="success" className="py-2 px-3">
              {t('common.actions.saved') && t('common.matchStatus.open') ? '✓' : ''} {t('common.actions.join')}
            </Badge>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

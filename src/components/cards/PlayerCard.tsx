import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star, Trophy, UserPlus } from 'lucide-react';
import type { Player } from '@/types';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useServiceFeedback } from '@/hooks/useError';
import { playerService } from '@/services';
import { Avatar, Badge, Button, Card } from '@/components/common';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function PlayerCard({
  player,
  onInvite,
}: {
  player: Player;
  onInvite?: (player: Player) => void;
}) {
  const { t } = useT();
  const { user } = useAuth();
  const fav = useFavorites();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const isFav = fav.players.includes(player.id);

  const handleFav = async () => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    const res = await playerService.toggleFavorite(player.id);
    if (!res.ok) return showError(res.error);
    toast.success(res.data ? t('common.actions.addFavorite') : t('common.actions.removeFavorite'));
  };

  return (
    <Card className="p-5 flex flex-col gap-4 hover:border-primary/40 transition-all duration-300">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/players/${player.id}`} className="flex items-center gap-3 min-w-0 group">
          <div className="relative">
            <Avatar src={player.avatar} name={player.name} size="md" />
            <span
              className={cn(
                'absolute bottom-0 end-0 h-3 w-3 rounded-full border-2 border-surface',
                player.available ? 'bg-primary' : 'bg-muted/50',
              )}
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-white text-sm truncate group-hover:text-primary transition-colors">{player.name}</h3>
            <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3 text-primary" /> {t(`common.cities.${player.city}`)}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleFav}
          aria-label={t('common.actions.addFavorite')}
          className={cn(
            'h-8 w-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer shrink-0',
            isFav ? 'bg-danger/15 border-danger/40 text-danger' : 'border-white/10 text-muted hover:text-white',
          )}
        >
          <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="primary">{t(`common.positions.${player.position}`)}</Badge>
        <Badge variant="muted">{t(`common.levels.${player.level}`)}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-2 p-3 text-xs">
        <div className="flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          <span className="font-bold text-white">{player.rating.toFixed(1)}</span>
          <span className="text-muted">/ 5</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5 text-primary" />
          <span className="font-bold text-white">{player.matchesPlayed}</span>
          <span className="text-muted truncate">{t('common.nav.matches').toLowerCase()}</span>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-2">
        <Button variant="outline" size="sm" className="flex-1" asChild>
          <Link to={`/players/${player.id}`}>{t('common.actions.viewProfile')}</Link>
        </Button>
        {onInvite && (
          <Button variant="primary" size="sm" className="flex-1" onClick={() => onInvite(player)}>
            <UserPlus className="h-3.5 w-3.5" />
            {t('common.actions.invite')}
          </Button>
        )}
      </div>
    </Card>
  );
}

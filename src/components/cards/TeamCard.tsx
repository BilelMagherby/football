import { Link } from 'react-router-dom';
import { MapPin, Shield, Users } from 'lucide-react';
import type { Team } from '@/types';
import { useT } from '@/context/LanguageContext';
import { Badge, Button, Card, SafeImage } from '@/components/common';

export function TeamCard({ team }: { team: Team }) {
  const { t } = useT();
  const played = team.wins + team.draws + team.losses;
  const winRate = played ? Math.round((team.wins / played) * 100) : 0;

  return (
    <Card className="group overflow-hidden flex flex-col hover:border-primary/40 transition-all duration-300">
      <Link to={`/teams/${team.id}`} className="relative h-36 overflow-hidden block">
        <SafeImage src={team.cover} alt={team.name} className="h-full w-full group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/35 to-transparent" />
        <div className="absolute top-3 end-3 flex gap-1.5">
          {team.recruiting && <Badge variant="primary">{t('pages.teams.recruiting')}</Badge>}
          <Badge variant="default" className="bg-black/60">
            {t(`common.formats.${team.format}`)}
          </Badge>
        </div>
        <div className="absolute bottom-3 start-3 flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center font-black text-sm text-primary-foreground shadow-lg shrink-0"
            style={{ backgroundColor: team.color }}
          >
            {team.shortName}
          </div>
          <div>
            <h3 className="font-bold text-white text-base group-hover:text-primary transition-colors">{team.name}</h3>
            <p className="text-xs text-white/80 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-primary" /> {t(`common.cities.${team.city}`)} · {t(`common.levels.${team.level}`)}
            </p>
          </div>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <p className="text-xs text-muted line-clamp-2">{team.description}</p>
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-2 p-2.5 text-center text-xs">
          <div>
            <p className="font-bold text-white flex items-center justify-center gap-1">
              <Users className="h-3 w-3 text-primary" /> {team.memberIds.length}
            </p>
            <p className="text-[10px] text-muted">{t('common.labels.members')}</p>
          </div>
          <div>
            <p className="font-bold text-primary">
              {team.wins}-{team.draws}-{team.losses}
            </p>
            <p className="text-[10px] text-muted">V-N-D</p>
          </div>
          <div>
            <p className="font-bold text-white flex items-center justify-center gap-1">
              <Shield className="h-3 w-3 text-primary" /> {winRate}%
            </p>
            <p className="text-[10px] text-muted">{t('common.labels.wins')}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="mt-auto" asChild>
          <Link to={`/teams/${team.id}`}>{t('common.actions.viewDetails')}</Link>
        </Button>
      </div>
    </Card>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Star } from 'lucide-react';
import type { Stadium } from '@/types';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { Badge, Button, Card, SafeImage } from '@/components/common';
import { formatHour, formatPrice } from '@/utils/format';

export function StadiumCard({ stadium }: { stadium: Stadium }) {
  const { t, lang } = useT();
  const allPitches = useDb((s) => s.pitches);
  const pitches = useMemo(() => allPitches.filter((p) => p.stadiumId === stadium.id && p.active), [allPitches, stadium.id]);
  const minPrice = pitches.length ? Math.min(...pitches.map((p) => p.pricePerHour)) : 50;
  const formats = Array.from(new Set(pitches.map((p) => p.format)));

  return (
    <Card className="group overflow-hidden flex flex-col hover:border-primary/40 transition-all duration-300">
      <Link to={`/stadiums/${stadium.id}`} className="relative h-48 overflow-hidden block">
        <SafeImage src={stadium.images[0]} alt={stadium.name} className="h-full w-full group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/20 to-transparent" />
        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          {formats.map((f) => (
            <Badge key={f} variant="default" className="bg-black/65 backdrop-blur-md">
              {f}
            </Badge>
          ))}
        </div>
        <div className="absolute top-3 end-3 rounded-full bg-black/70 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          {stadium.rating.toFixed(1)}
        </div>
        <div className="absolute bottom-3 start-3 end-3">
          <h3 className="font-bold text-white text-base line-clamp-1 group-hover:text-primary transition-colors">{stadium.name}</h3>
          <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3 text-primary" /> {t(`common.cities.${stadium.city}`)}
          </p>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {stadium.facilities.slice(0, 4).map((f) => (
            <span key={f} className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-muted border border-white/5">
              {t(`common.facilities.${f}`)}
            </span>
          ))}
          {stadium.facilities.length > 4 && (
            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-primary">
              +{stadium.facilities.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted pt-2 border-t border-white/10">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {formatHour(stadium.openingHour)} – {formatHour(stadium.closingHour)}
          </span>
          <span className="text-white font-bold">
            {t('common.labels.from')} <span className="text-primary">{formatPrice(minPrice, lang)}</span>
            <span className="text-muted font-normal">{t('common.labels.perHour')}</span>
          </span>
        </div>

        <Button variant="primary" size="sm" className="mt-auto" asChild>
          <Link to={`/stadiums/${stadium.id}`}>{t('common.actions.bookNow')}</Link>
        </Button>
      </div>
    </Card>
  );
}

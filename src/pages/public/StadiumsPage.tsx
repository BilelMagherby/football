import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { CITIES, FORMATS } from '@/types';
import { Button, Card, EmptyState, Input, Select } from '@/components/common';
import { StadiumCard } from '@/components/cards/StadiumCard';

export function StadiumsPage() {
  const { t } = useT();
  const stadiums = useDb((s) => s.stadiums);
  const pitches = useDb((s) => s.pitches);

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [format, setFormat] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stadiums.filter((st) => {
      if (st.status !== 'approved') return false;
      if (city && st.city !== city) return false;
      if (minRating && st.rating < Number(minRating)) return false;
      const stPitches = pitches.filter((p) => p.stadiumId === st.id && p.active);
      if (format && !stPitches.some((p) => p.format === format)) return false;
      if (maxPrice) {
        const min = stPitches.length ? Math.min(...stPitches.map((p) => p.pricePerHour)) : 9999;
        if (min > Number(maxPrice)) return false;
      }
      if (q && !st.name.toLowerCase().includes(q) && !st.city.toLowerCase().includes(q) && !st.address.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [stadiums, pitches, query, city, format, maxPrice, minRating]);

  const reset = () => {
    setQuery('');
    setCity('');
    setFormat('');
    setMaxPrice('');
    setMinRating('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">{t('pages.stadiums.title')}</h1>
        <p className="text-sm text-muted mt-1">{t('pages.stadiums.subtitle')}</p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('pages.stadiums.searchPlaceholder')} className="ps-9" />
          </div>
          <Select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t('common.labels.allCities')}</option>
            {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
          </Select>
          <Select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">{t('common.labels.allFormats')}</option>
            {FORMATS.map((f) => <option key={f} value={f}>{t(`common.formats.${f}`)}</option>)}
          </Select>
          <Select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
            <option value="">{t('pages.stadiums.maxPrice')}</option>
            <option value="60">≤ 60 TND</option>
            <option value="90">≤ 90 TND</option>
            <option value="150">≤ 150 TND</option>
            <option value="250">≤ 250 TND</option>
          </Select>
          <div className="flex gap-2">
            <Select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
              <option value="">{t('common.labels.rating')}</option>
              <option value="4.5">4.5+</option>
              <option value="4">4.0+</option>
            </Select>
            <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={reset} aria-label={t('common.actions.reset')}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <p className="text-xs text-muted">{t('common.states.results', { count: filtered.length })}</p>

      {filtered.length === 0 ? (
        <EmptyState title={t('common.states.empty')} action={<Button variant="outline" onClick={reset}>{t('common.actions.resetFilters')}</Button>} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => <StadiumCard key={s.id} stadium={s} />)}
        </div>
      )}
    </div>
  );
}

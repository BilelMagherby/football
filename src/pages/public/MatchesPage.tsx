import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, RotateCcw, Search } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { CITIES, FORMATS, POSITIONS, SKILL_LEVELS } from '@/types';
import { Button, Card, EmptyState, Input, Select } from '@/components/common';
import { MatchCard } from '@/components/cards/MatchCard';
import { CreateMatchModal } from '@/components/modals/CreateMatchModal';
import { toast } from 'sonner';

const PAGE_SIZE = 9;

export function MatchesPage() {
  const { t } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const matches = useDb((s) => s.matches);
  const stadiums = useDb((s) => s.stadiums);

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [city, setCity] = useState(params.get('city') ?? '');
  const [date, setDate] = useState(params.get('date') ?? '');
  const [format, setFormat] = useState(params.get('format') ?? '');
  const [level, setLevel] = useState(params.get('level') ?? '');
  const [position, setPosition] = useState(params.get('position') ?? '');
  const [sort, setSort] = useState<'date' | 'price' | 'spots'>('date');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matches
      .filter((m) => {
        if (city && m.city !== city) return false;
        if (date && !m.date.startsWith(date)) return false;
        if (format && m.format !== format) return false;
        if (level && m.level !== level) return false;
        if (position && !m.requiredPositions.includes(position as never)) return false;
        if (q) {
          const stName = stadiums.find((s) => s.id === m.stadiumId)?.name.toLowerCase() ?? '';
          if (!m.title.toLowerCase().includes(q) && !m.city.toLowerCase().includes(q) && !stName.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === 'price') return a.pricePerPlayer - b.pricePerPlayer;
        if (sort === 'spots') return b.maxPlayers - b.participantIds.length - (a.maxPlayers - a.participantIds.length);
        return a.date.localeCompare(b.date);
      });
  }, [matches, stadiums, query, city, date, format, level, position, sort]);

  const resetFilters = () => {
    setQuery('');
    setCity('');
    setDate('');
    setFormat('');
    setLevel('');
    setPosition('');
    setSort('date');
    setVisible(PAGE_SIZE);
    setParams({});
  };

  const handleCreateClick = () => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    setCreateOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">{t('pages.matches.title')}</h1>
          <p className="text-sm text-muted mt-1">{t('pages.matches.subtitle')}</p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="h-4 w-4" />
          {t('pages.matches.createMatch')}
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('pages.matches.searchPlaceholder')}
              className="ps-9"
            />
          </div>
          <Select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t('common.labels.allCities')}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{t(`common.cities.${c}`)}</option>
            ))}
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">{t('common.labels.allFormats')}</option>
            {FORMATS.map((f) => (
              <option key={f} value={f}>{t(`common.formats.${f}`)}</option>
            ))}
          </Select>
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t('common.labels.allLevels')}</option>
            {SKILL_LEVELS.map((l) => (
              <option key={l} value={l}>{t(`common.levels.${l}`)}</option>
            ))}
          </Select>
          <Select value={position} onChange={(e) => setPosition(e.target.value)}>
            <option value="">{t('common.labels.allPositions')}</option>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>{t(`common.positions.${p}`)}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as 'date' | 'price' | 'spots')}>
            <option value="date">{t('pages.matches.sortDate')}</option>
            <option value="price">{t('pages.matches.sortPriceAsc')}</option>
            <option value="spots">{t('pages.matches.sortSpots')}</option>
          </Select>
          <Button variant="outline" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" />
            {t('common.actions.reset')}
          </Button>
        </div>
      </Card>

      <p className="text-xs text-muted">{t('common.states.results', { count: filtered.length })}</p>

      {filtered.length === 0 ? (
        <EmptyState
          title={t('common.states.empty')}
          hint={t('common.states.emptyHint')}
          action={<Button variant="outline" onClick={resetFilters}>{t('common.actions.resetFilters')}</Button>}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, visible).map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                {t('common.actions.loadMore')}
              </Button>
            </div>
          )}
        </>
      )}

      <CreateMatchModal open={createOpen} onOpenChange={setCreateOpen} onCreated={(id) => navigate(`/matches/${id}`)} />
    </div>
  );
}

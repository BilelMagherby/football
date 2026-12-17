import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RotateCcw, Search } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { CITIES, FORMATS, SKILL_LEVELS } from '@/types';
import { Button, Card, EmptyState, Input, Select } from '@/components/common';
import { TeamCard } from '@/components/cards/TeamCard';
import { TeamFormModal } from '@/components/modals/TeamFormModal';
import { toast } from 'sonner';

export function TeamsPage() {
  const { t } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const teams = useDb((s) => s.teams);

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [format, setFormat] = useState('');
  const [level, setLevel] = useState('');
  const [recruitingOnly, setRecruitingOnly] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teams.filter((tm) => {
      if (city && tm.city !== city) return false;
      if (format && tm.format !== format) return false;
      if (level && tm.level !== level) return false;
      if (recruitingOnly && !tm.recruiting) return false;
      if (q && !tm.name.toLowerCase().includes(q) && !tm.city.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [teams, query, city, format, level, recruitingOnly]);

  const reset = () => {
    setQuery('');
    setCity('');
    setFormat('');
    setLevel('');
    setRecruitingOnly(false);
  };

  const handleCreate = () => {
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
          <h1 className="text-3xl font-black text-white">{t('pages.teams.title')}</h1>
          <p className="text-sm text-muted mt-1">{t('pages.teams.subtitle')}</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4" />
          {t('pages.teams.createTeam')}
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.labels.search')} className="ps-9" />
          </div>
          <Select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t('common.labels.allCities')}</option>
            {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
          </Select>
          <Select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">{t('common.labels.allFormats')}</option>
            {FORMATS.map((f) => <option key={f} value={f}>{t(`common.formats.${f}`)}</option>)}
          </Select>
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t('common.labels.allLevels')}</option>
            {SKILL_LEVELS.map((l) => <option key={l} value={l}>{t(`common.levels.${l}`)}</option>)}
          </Select>
          <div className="flex gap-2">
            <Button
              variant={recruitingOnly ? 'primary' : 'outline'}
              size="sm"
              className="flex-1 h-11"
              onClick={() => setRecruitingOnly((v) => !v)}
            >
              {t('pages.teams.recruiting')}
            </Button>
            <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={reset} aria-label={t('common.actions.reset')}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title={t('common.states.empty')}
          action={<Button variant="outline" onClick={reset}>{t('common.actions.resetFilters')}</Button>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((tm) => <TeamCard key={tm.id} team={tm} />)}
        </div>
      )}

      <TeamFormModal open={createOpen} onOpenChange={setCreateOpen} onSaved={(tm) => navigate(`/teams/${tm.id}`)} />
    </div>
  );
}

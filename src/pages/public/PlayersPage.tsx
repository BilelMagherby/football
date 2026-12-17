import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { matchService } from '@/services';
import { AVAILABILITIES, CITIES, FORMATS, POSITIONS, SKILL_LEVELS, type Player } from '@/types';
import { Button, Card, EmptyState, Input, Modal, Select } from '@/components/common';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { toast } from 'sonner';

export function PlayersPage() {
  const { t } = useT();
  const { user, player: myPlayer } = useAuth();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const players = useDb((s) => s.players);
  const matches = useDb((s) => s.matches);

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [position, setPosition] = useState('');
  const [level, setLevel] = useState('');
  const [availability, setAvailability] = useState('');
  const [format, setFormat] = useState('');
  const [minRating, setMinRating] = useState('');
  const [inviteTarget, setInviteTarget] = useState<Player | null>(null);

  const myOpenMatches = useMemo(
    () => (myPlayer ? matches.filter((m) => m.organizerId === myPlayer.id && m.status === 'open') : []),
    [matches, myPlayer],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter((p) => {
      if (city && p.city !== city) return false;
      if (position && p.position !== position && p.secondaryPosition !== position) return false;
      if (level && p.level !== level) return false;
      if (availability && !p.availability.includes(availability as never)) return false;
      if (format && !p.formats.includes(format as never)) return false;
      if (minRating && p.rating < Number(minRating)) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.city.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [players, query, city, position, level, availability, format, minRating]);

  const reset = () => {
    setQuery('');
    setCity('');
    setPosition('');
    setLevel('');
    setAvailability('');
    setFormat('');
    setMinRating('');
  };

  const handleOpenInvite = (p: Player) => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    setInviteTarget(p);
  };

  const handleSendInvite = async (matchId: string) => {
    if (!inviteTarget) return;
    const res = await matchService.invite(matchId, inviteTarget.id);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    setInviteTarget(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">{t('pages.players.title')}</h1>
        <p className="text-sm text-muted mt-1">{t('pages.players.subtitle')}</p>
      </div>

      <Card className="p-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('pages.players.searchPlaceholder')} className="ps-9" />
          </div>
          <Select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t('common.labels.allCities')}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{t(`common.cities.${c}`)}</option>
            ))}
          </Select>
          <Select value={position} onChange={(e) => setPosition(e.target.value)}>
            <option value="">{t('common.labels.allPositions')}</option>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>{t(`common.positions.${p}`)}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t('common.labels.allLevels')}</option>
            {SKILL_LEVELS.map((l) => (
              <option key={l} value={l}>{t(`common.levels.${l}`)}</option>
            ))}
          </Select>
          <Select value={availability} onChange={(e) => setAvailability(e.target.value)}>
            <option value="">{t('common.labels.any')}</option>
            {AVAILABILITIES.map((a) => (
              <option key={a} value={a}>{t(`common.availability.${a}`)}</option>
            ))}
          </Select>
          <Select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">{t('common.labels.allFormats')}</option>
            {FORMATS.map((f) => (
              <option key={f} value={f}>{t(`common.formats.${f}`)}</option>
            ))}
          </Select>
          <Select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
            <option value="">{t('pages.players.minRating')}</option>
            <option value="4.5">4.5+</option>
            <option value="4">4.0+</option>
            <option value="3.5">3.5+</option>
          </Select>
          <Button variant="outline" onClick={reset}>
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
          action={<Button variant="outline" onClick={reset}>{t('common.actions.resetFilters')}</Button>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <PlayerCard key={p.id} player={p} onInvite={handleOpenInvite} />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(inviteTarget)}
        onOpenChange={(v) => !v && setInviteTarget(null)}
        title={inviteTarget ? `${t('pages.players.inviteToMatch')} — ${inviteTarget.name}` : ''}
      >
        {myOpenMatches.length === 0 ? (
          <p className="text-sm text-muted">{t('pages.players.noMatchesToInvite')}</p>
        ) : (
          <div className="space-y-2.5">
            {myOpenMatches.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{m.title}</p>
                  <p className="text-xs text-muted">{t(`common.cities.${m.city}`)} · {t(`common.formats.${m.format}`)}</p>
                </div>
                <Button size="sm" onClick={() => handleSendInvite(m.id)}>{t('common.actions.invite')}</Button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

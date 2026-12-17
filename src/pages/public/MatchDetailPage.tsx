import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  MapPin,
  Share2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useServiceFeedback } from '@/hooks/useError';
import { matchService } from '@/services';
import { Avatar, Badge, Button, Card, EmptyState, Input, Modal, SafeImage } from '@/components/common';
import { formatDate, formatPrice, formatTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function MatchDetailPage() {
  const { id } = useParams();
  const { t, lang } = useT();
  const { user, player } = useAuth();
  const fav = useFavorites();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const matches = useDb((s) => s.matches);
  const players = useDb((s) => s.players);
  const stadiums = useDb((s) => s.stadiums);

  const match = useMemo(() => matches.find((m) => m.id === id), [matches, id]);
  const stadium = useMemo(() => (match ? stadiums.find((s) => s.id === match.stadiumId) : undefined), [match, stadiums]);
  const organizer = useMemo(() => (match ? players.find((p) => p.id === match.organizerId) : undefined), [match, players]);
  const participants = useMemo(
    () => (match ? match.participantIds.map((pid) => players.find((p) => p.id === pid)).filter(Boolean) : []),
    [match, players],
  );

  const [busy, setBusy] = useState(false);
  const [reqOpen, setReqOpen] = useState(false);
  const [reqMessage, setReqMessage] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');

  if (!match) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title={t('common.states.notFound')}
          hint={t('common.states.notFoundHint')}
          action={<Button asChild><Link to="/matches">{t('common.actions.back')}</Link></Button>}
        />
      </div>
    );
  }

  const isOrganizer = Boolean(player && match.organizerId === player.id) || user?.role === 'admin';
  const isParticipant = Boolean(player && match.participantIds.includes(player.id));
  const pendingRequest = player ? match.requests.find((r) => r.playerId === player.id && r.status === 'pending') : undefined;
  const isInvited = Boolean(player && match.invitedIds.includes(player.id));
  const isSaved = fav.matches.includes(match.id);
  const spotsLeft = Math.max(0, match.maxPlayers - match.participantIds.length);
  const pendingRequests = match.requests.filter((r) => r.status === 'pending');

  const invitablePlayers = players
    .filter((p) => !match.participantIds.includes(p.id) && !match.invitedIds.includes(p.id))
    .filter((p) => p.name.toLowerCase().includes(inviteSearch.toLowerCase()))
    .slice(0, 12);

  const ensureAuth = () => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return false;
    }
    return true;
  };

  const handleJoin = async () => {
    if (!ensureAuth()) return;
    if (match.visibility === 'request' && !isInvited) {
      setReqOpen(true);
      return;
    }
    setBusy(true);
    const res = await matchService.join(match.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleSendRequest = async () => {
    if (!ensureAuth()) return;
    setBusy(true);
    const res = await matchService.requestJoin(match.id, reqMessage);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('pages.matches.requestSent'));
    setReqMessage('');
    setReqOpen(false);
  };

  const handleLeave = async () => {
    setBusy(true);
    const res = await matchService.leave(match.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleCancelRequest = async () => {
    setBusy(true);
    const res = await matchService.cancelRequest(match.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleRespond = async (requestId: string, accept: boolean) => {
    setBusy(true);
    const res = await matchService.respondRequest(match.id, requestId, accept);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleInvite = async (playerId: string) => {
    const res = await matchService.invite(match.id, playerId);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleCancelMatch = async () => {
    setBusy(true);
    const res = await matchService.cancel(match.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleSave = async () => {
    if (!ensureAuth()) return;
    const res = await matchService.toggleSave(match.id);
    if (!res.ok) return showError(res.error);
    toast.success(res.data ? t('common.actions.saved') : t('common.actions.removeFavorite'));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t('common.states.linkCopied'));
    } catch {
      toast.info(window.location.href);
    }
  };

  const statusVariant =
    match.status === 'open' ? 'primary' : match.status === 'full' ? 'warning' : match.status === 'cancelled' ? 'danger' : 'muted';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Link to="/matches" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors">
        <ArrowLeft className="h-4 w-4 flip-rtl" /> {t('common.actions.back')}
      </Link>

      {/* Banner */}
      <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-white/10">
        <SafeImage src={match.image} alt={match.title} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute top-4 start-4 flex flex-wrap gap-2">
          <Badge variant={statusVariant}>{t(`common.matchStatus.${match.status}`)}</Badge>
          <Badge variant="default" className="bg-black/60">{t(`common.formats.${match.format}`)}</Badge>
          <Badge variant="default" className="bg-black/60">{t(`common.levels.${match.level}`)}</Badge>
        </div>
        <div className="absolute top-4 end-4 flex gap-2">
          <Button variant="secondary" size="icon-sm" onClick={handleSave} aria-label={t('common.actions.save')}>
            <Bookmark className={cn('h-4 w-4', isSaved && 'fill-primary text-primary')} />
          </Button>
          <Button variant="secondary" size="icon-sm" onClick={handleShare} aria-label={t('common.actions.share')}>
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="absolute bottom-5 start-5 end-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-white">{match.title}</h1>
            <p className="text-sm text-white/80 flex items-center gap-2 mt-1">
              <MapPin className="h-4 w-4 text-primary" />
              {stadium?.name ?? match.city} · {t(`common.cities.${match.city}`)}
            </p>
          </div>
          <div className="rounded-2xl bg-primary px-4 py-2 text-primary-foreground font-black text-lg self-start sm:self-auto">
            {formatPrice(match.pricePerPlayer, lang)}{' '}
            <span className="text-xs font-semibold opacity-80">{t('common.labels.perPlayer')}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left main column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl bg-surface-2 p-3.5">
                <p className="text-xs text-muted flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-primary" /> {t('common.labels.date')}</p>
                <p className="font-bold text-white mt-1">{formatDate(match.date, lang, 'PPP')}</p>
              </div>
              <div className="rounded-xl bg-surface-2 p-3.5">
                <p className="text-xs text-muted flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> {t('common.labels.time')}</p>
                <p className="font-bold text-white mt-1">{formatTime(match.date, lang)} · {match.durationMin} {t('common.labels.minutes')}</p>
              </div>
              <div className="rounded-xl bg-surface-2 p-3.5">
                <p className="text-xs text-muted flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-primary" /> {t('pages.matches.participants')}</p>
                <p className="font-bold text-primary mt-1">{match.participantIds.length} / {match.maxPlayers}</p>
              </div>
            </div>

            <p className="text-sm text-white/90 leading-relaxed">{match.description}</p>

            {match.requiredPositions.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">{t('pages.matches.requiredPositions')}</h3>
                <div className="flex flex-wrap gap-2">
                  {match.requiredPositions.map((pos) => (
                    <Badge key={pos} variant="primary">{t(`common.positions.${pos}`)}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Participants */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {t('pages.matches.participants')} ({participants.length}/{match.maxPlayers})
              </h2>
              {match.status === 'open' && (isOrganizer || isParticipant) && (
                <Button size="sm" variant="outline" onClick={() => setInviteOpen(true)}>
                  <UserPlus className="h-4 w-4" />
                  {t('pages.matches.invitePlayers')}
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {participants.map((p) => (
                <Link
                  key={p!.id}
                  to={`/players/${p!.id}`}
                  className="flex items-center gap-3 rounded-xl bg-surface-2 border border-white/5 p-3 hover:border-primary/40 transition-colors"
                >
                  <Avatar src={p!.avatar} name={p!.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{p!.name}</p>
                    <p className="text-xs text-muted">{t(`common.positions.${p!.position}`)} · {t(`common.levels.${p!.level}`)}</p>
                  </div>
                  {p!.id === match.organizerId && <Badge variant="primary">{t('common.labels.organizer')}</Badge>}
                </Link>
              ))}
            </div>
          </Card>

          {/* Organizer join requests */}
          {isOrganizer && pendingRequests.length > 0 && (
            <Card className="p-6 space-y-4 border-primary/30">
              <h2 className="text-lg font-bold text-white">
                {t('pages.matches.joinRequests')} ({pendingRequests.length})
              </h2>
              <div className="space-y-3">
                {pendingRequests.map((req) => {
                  const rp = players.find((p) => p.id === req.playerId);
                  if (!rp) return null;
                  return (
                    <div key={req.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-surface-2 p-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar src={rp.avatar} name={rp.name} size="sm" />
                        <div>
                          <Link to={`/players/${rp.id}`} className="text-sm font-bold text-white hover:text-primary">{rp.name}</Link>
                          <p className="text-xs text-muted">{t(`common.positions.${rp.position}`)} · {t(`common.levels.${rp.level}`)}</p>
                          {req.message && <p className="text-xs text-white/80 mt-1">« {req.message} »</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="primary" loading={busy} onClick={() => handleRespond(req.id, true)}>
                          <Check className="h-3.5 w-3.5" /> {t('common.actions.accept')}
                        </Button>
                        <Button size="sm" variant="danger" loading={busy} onClick={() => handleRespond(req.id, false)}>
                          <X className="h-3.5 w-3.5" /> {t('common.actions.reject')}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Action box */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">{t('common.labels.status')}</span>
              <Badge variant={statusVariant}>{t(`common.matchStatus.${match.status}`)}</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">{t('common.labels.players')}</span>
              <span className="font-bold text-white">
                {spotsLeft > 0 ? t('common.labels.spotsLeft', { count: spotsLeft }) : t('common.labels.full')}
              </span>
            </div>

            {match.status === 'open' && !isParticipant && !pendingRequest && (
              <Button className="w-full" size="lg" loading={busy} onClick={handleJoin}>
                {match.visibility === 'request' && !isInvited ? t('pages.matches.sendRequest') : t('common.actions.join')}
              </Button>
            )}

            {pendingRequest && (
              <div className="space-y-2">
                <Badge variant="warning" className="w-full justify-center py-2">{t('pages.matches.requestSent')}</Badge>
                <Button variant="outline" className="w-full" size="sm" loading={busy} onClick={handleCancelRequest}>
                  {t('pages.matches.cancelRequest')}
                </Button>
              </div>
            )}

            {isParticipant && !isOrganizer && match.status !== 'completed' && match.status !== 'cancelled' && (
              <div className="space-y-2">
                <Badge variant="success" className="w-full justify-center py-2">{t('pages.matches.alreadyIn')}</Badge>
                <Button variant="danger" className="w-full" size="sm" loading={busy} onClick={handleLeave}>
                  {t('common.actions.leave')}
                </Button>
              </div>
            )}

            {isOrganizer && match.status !== 'cancelled' && match.status !== 'completed' && (
              <Button variant="danger" className="w-full" size="sm" loading={busy} onClick={handleCancelMatch}>
                {t('pages.matches.cancelMatch')}
              </Button>
            )}
          </Card>

          {/* Organizer card */}
          {organizer && (
            <Card className="p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">{t('common.labels.organizer')}</h3>
              <Link to={`/players/${organizer.id}`} className="flex items-center gap-3 group">
                <Avatar src={organizer.avatar} name={organizer.name} size="md" />
                <div>
                  <p className="font-bold text-white group-hover:text-primary transition-colors">{organizer.name}</p>
                  <p className="text-xs text-muted">{t(`common.positions.${organizer.position}`)} · ★ {organizer.rating.toFixed(1)}</p>
                </div>
              </Link>
            </Card>
          )}

          {/* Stadium card */}
          {stadium && (
            <Card className="overflow-hidden">
              <SafeImage src={stadium.images[0]} alt={stadium.name} className="h-36 w-full" />
              <div className="p-5 space-y-2">
                <h3 className="font-bold text-white">{stadium.name}</h3>
                <p className="text-xs text-muted">{stadium.address}</p>
                <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                  <Link to={`/stadiums/${stadium.id}`}>{t('common.actions.viewDetails')}</Link>
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Request modal */}
      <Modal open={reqOpen} onOpenChange={setReqOpen} title={t('pages.matches.sendRequest')}>
        <div className="space-y-4">
          <Input
            value={reqMessage}
            onChange={(e) => setReqMessage(e.target.value)}
            placeholder="Poste, niveau, petit mot à l'organisateur…"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReqOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button loading={busy} onClick={handleSendRequest}>{t('common.actions.send')}</Button>
          </div>
        </div>
      </Modal>

      {/* Invite modal */}
      <Modal open={inviteOpen} onOpenChange={setInviteOpen} title={t('pages.matches.invitePlayers')}>
        <div className="space-y-4">
          <Input
            value={inviteSearch}
            onChange={(e) => setInviteSearch(e.target.value)}
            placeholder={t('pages.players.searchPlaceholder')}
          />
          <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            {invitablePlayers.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar src={p.avatar} name={p.name} size="xs" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                    <p className="text-[11px] text-muted">{t(`common.positions.${p.position}`)} · {t(`common.cities.${p.city}`)}</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => handleInvite(p.id)}>{t('common.actions.invite')}</Button>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

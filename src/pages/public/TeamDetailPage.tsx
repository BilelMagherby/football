import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Edit, MapPin, Swords, UserPlus, X } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { teamService } from '@/services';
import { Avatar, Badge, Button, Card, EmptyState, Input, Modal, SafeImage, Select } from '@/components/common';
import { TeamFormModal } from '@/components/modals/TeamFormModal';
import { formatDate } from '@/utils/format';
import { toast } from 'sonner';

export function TeamDetailPage() {
  const { id } = useParams();
  const { t, lang } = useT();
  const { user, player } = useAuth();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const teams = useDb((s) => s.teams);
  const players = useDb((s) => s.players);
  const challenges = useDb((s) => s.challenges);

  const team = useMemo(() => teams.find((x) => x.id === id), [teams, id]);
  const myManagedTeams = useMemo(
    () => (user ? teams.filter((x) => x.managerId === user.id && x.id !== id) : []),
    [teams, user, id],
  );
  const members = useMemo(
    () => (team ? team.memberIds.map((pid) => players.find((p) => p.id === pid)).filter(Boolean) : []),
    [team, players],
  );
  const teamChallenges = useMemo(
    () => (team ? challenges.filter((c) => c.fromTeamId === team.id || c.toTeamId === team.id) : []),
    [challenges, team],
  );

  const [editOpen, setEditOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [fromTeamId, setFromTeamId] = useState('');
  const [challengeDate, setChallengeDate] = useState(new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10));
  const [challengeMsg, setChallengeMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!team) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState title={t('common.states.notFound')} action={<Button asChild><Link to="/teams">{t('common.actions.back')}</Link></Button>} />
      </div>
    );
  }

  const isManager = Boolean(user && (team.managerId === user.id || user.role === 'admin'));
  const isMember = Boolean(player && team.memberIds.includes(player.id));
  const myPending = player ? team.requests.find((r) => r.playerId === player.id && r.status === 'pending') : undefined;
  const pendingRequests = team.requests.filter((r) => r.status === 'pending');

  const handleRequestJoin = async () => {
    if (!user) return navigate('/login');
    setBusy(true);
    const res = await teamService.requestJoin(team.id);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleRespond = async (requestId: string, accept: boolean) => {
    setBusy(true);
    const res = await teamService.respondRequest(team.id, requestId, accept);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  const handleSendChallenge = async () => {
    const src = fromTeamId || myManagedTeams[0]?.id;
    if (!src) return;
    setBusy(true);
    const res = await teamService.challenge(src, team.id, new Date(`${challengeDate}T20:00:00`).toISOString(), challengeMsg || 'Match amical ?');
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    setChallengeOpen(false);
    setChallengeMsg('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Link to="/teams" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
        <ArrowLeft className="h-4 w-4 flip-rtl" /> {t('common.actions.back')}
      </Link>

      <div className="relative h-56 sm:h-64 rounded-3xl overflow-hidden border border-white/10">
        <SafeImage src={team.cover} alt={team.name} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-5 start-5 end-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl flex items-center justify-center font-black text-xl text-primary-foreground shadow-xl" style={{ backgroundColor: team.color }}>
              {team.shortName}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{team.name}</h1>
              <p className="text-sm text-white/80 flex items-center gap-1.5 mt-1">
                <MapPin className="h-4 w-4 text-primary" /> {t(`common.cities.${team.city}`)} · {t(`common.formats.${team.format}`)} · {t(`common.levels.${team.level}`)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {isManager && (
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4" /> {t('common.actions.edit')}
              </Button>
            )}
            {!isMember && !myPending && (
              <Button size="sm" loading={busy} onClick={handleRequestJoin}>
                <UserPlus className="h-4 w-4" /> {t('pages.teams.requestJoin')}
              </Button>
            )}
            {myPending && myPending.type === 'invite' && (
              <Button size="sm" loading={busy} onClick={() => handleRespond(myPending.id, true)}>
                <Check className="h-4 w-4" /> {t('common.actions.accept')}
              </Button>
            )}
            {myManagedTeams.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setChallengeOpen(true)}>
                <Swords className="h-4 w-4" /> {t('pages.teams.challengeTeam')}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <p className="text-sm text-white/90 leading-relaxed">{team.description}</p>
            {team.missingPositions.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase text-muted mb-2">{t('pages.teams.missingPositions')}</p>
                <div className="flex flex-wrap gap-2">
                  {team.missingPositions.map((pos) => (
                    <Badge key={pos} variant="primary">{t(`common.positions.${pos}`)}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">{t('pages.teams.members')} ({members.length})</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {members.map((p) => (
                <Link key={p!.id} to={`/players/${p!.id}`} className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 hover:border-primary/40 border border-transparent transition-colors">
                  <Avatar src={p!.avatar} name={p!.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{p!.name}</p>
                    <p className="text-xs text-muted">{t(`common.positions.${p!.position}`)} · ★ {p!.rating.toFixed(1)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {isManager && pendingRequests.length > 0 && (
            <Card className="p-6 space-y-3 border-primary/30">
              <h2 className="text-lg font-bold text-white">{t('pages.teams.requests')} ({pendingRequests.length})</h2>
              {pendingRequests.map((req) => {
                const rp = players.find((p) => p.id === req.playerId);
                if (!rp) return null;
                return (
                  <div key={req.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={rp.avatar} name={rp.name} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-white">{rp.name}</p>
                        <p className="text-xs text-muted">{t(`common.positions.${rp.position}`)}</p>
                      </div>
                    </div>
                    {req.type === 'request' ? (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleRespond(req.id, true)}><Check className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="danger" onClick={() => handleRespond(req.id, false)}><X className="h-3.5 w-3.5" /></Button>
                      </div>
                    ) : (
                      <Badge variant="info">{t('common.requestStatus.pending')}</Badge>
                    )}
                  </div>
                );
              })}
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="p-6 space-y-3">
            <h3 className="text-base font-bold text-white">{t('pages.teams.stats')}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted">{t('pages.teams.founded')}</span><strong className="text-white">{team.founded}</strong></div>
              <div className="flex justify-between"><span className="text-muted">{t('pages.teams.record')}</span><strong className="text-primary">{team.wins}-{team.draws}-{team.losses}</strong></div>
              <div className="flex justify-between"><span className="text-muted">{t('pages.teams.goalsDiff')}</span><strong className="text-white">{team.goalsFor} / {team.goalsAgainst}</strong></div>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h3 className="text-base font-bold text-white">{t('pages.teams.challenges')}</h3>
            {teamChallenges.length === 0 ? (
              <p className="text-xs text-muted">{t('common.states.empty')}</p>
            ) : (
              teamChallenges.map((c) => {
                const otherId = c.fromTeamId === team.id ? c.toTeamId : c.fromTeamId;
                const other = teams.find((x) => x.id === otherId);
                return (
                  <div key={c.id} className="rounded-xl bg-surface-2 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-white">vs {other?.name ?? 'Team'}</strong>
                      <Badge variant={c.status === 'accepted' ? 'success' : c.status === 'pending' ? 'warning' : 'muted'}>
                        {c.result ? `${c.result.home}-${c.result.away}` : c.status}
                      </Badge>
                    </div>
                    <p className="text-muted">{formatDate(c.date, lang, 'PP')}</p>
                  </div>
                );
              })
            )}
          </Card>
        </div>
      </div>

      <TeamFormModal open={editOpen} onOpenChange={setEditOpen} team={team} />

      <Modal open={challengeOpen} onOpenChange={setChallengeOpen} title={t('pages.teams.challengeTeam')}>
        <div className="space-y-4">
          <Select value={fromTeamId || myManagedTeams[0]?.id || ''} onChange={(e) => setFromTeamId(e.target.value)}>
            {myManagedTeams.map((mt) => <option key={mt.id} value={mt.id}>{mt.name}</option>)}
          </Select>
          <Input type="date" value={challengeDate} onChange={(e) => setChallengeDate(e.target.value)} />
          <Input value={challengeMsg} onChange={(e) => setChallengeMsg(e.target.value)} placeholder="Message…" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setChallengeOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button loading={busy} onClick={handleSendChallenge}>{t('common.actions.send')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

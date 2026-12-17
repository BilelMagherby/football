import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Check,
  Edit,
  History,
  LayoutDashboard,
  Plus,
  Swords,
  Target,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { teamService } from '@/services';
import { POSITIONS, type Position } from '@/types';
import { DashboardLayout, type SidebarItem } from '@/layouts/DashboardLayout';
import { Avatar, Badge, Button, Card, EmptyState, Input, Modal, Select, StatCard } from '@/components/common';
import { TeamFormModal } from '@/components/modals/TeamFormModal';
import { CreateMatchModal } from '@/components/modals/CreateMatchModal';
import { formatDate } from '@/utils/format';
import { toast } from 'sonner';

export function TeamDashboardLayout() {
  const { t } = useT();
  const items: SidebarItem[] = [
    { to: '/team/dashboard', label: t('dashboard.nav.overview'), icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/team/dashboard/members', label: t('dashboard.nav.members'), icon: <Users className="h-4 w-4" /> },
    { to: '/team/dashboard/invitations', label: t('dashboard.nav.invitations'), icon: <UserPlus className="h-4 w-4" /> },
    { to: '/team/dashboard/opponents', label: t('dashboard.nav.opponents'), icon: <Swords className="h-4 w-4" /> },
    { to: '/team/dashboard/history', label: t('dashboard.nav.history'), icon: <History className="h-4 w-4" /> },
    { to: '/team/dashboard/stats', label: t('dashboard.nav.stats'), icon: <BarChart3 className="h-4 w-4" /> },
  ];
  return <DashboardLayout title={t('common.roles.team_manager')} items={items} />;
}

function useActiveTeam() {
  const { user } = useAuth();
  const teams = useDb((s) => s.teams);
  const managed = useMemo(() => (user ? teams.filter((tm) => tm.managerId === user.id) : []), [teams, user]);
  return { managed, team: managed[0] };
}

export function TeamOverviewPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const { team } = useActiveTeam();
  const [teamModal, setTeamModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [matchModal, setMatchModal] = useState(false);

  if (!team) {
    return (
      <>
        <EmptyState
          title={t('dashboard.team.noTeam')}
          action={<Button onClick={() => setTeamModal(true)}><Plus className="h-4 w-4" /> {t('dashboard.team.createFirst')}</Button>}
        />
        <TeamFormModal open={teamModal} onOpenChange={setTeamModal} />
      </>
    );
  }

  const played = team.wins + team.draws + team.losses;
  const winRate = played ? Math.round((team.wins / played) * 100) : 0;
  const pendingReqs = team.requests.filter((r) => r.status === 'pending').length;

  const toggleMissing = async (pos: Position) => {
    const next = team.missingPositions.includes(pos)
      ? team.missingPositions.filter((p) => p !== pos)
      : [...team.missingPositions, pos];
    const res = await teamService.update(team.id, { missingPositions: next });
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl flex items-center justify-center font-black text-primary-foreground" style={{ backgroundColor: team.color }}>
            {team.shortName}
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">{team.name}</h2>
            <p className="text-xs text-muted">{t(`common.cities.${team.city}`)} · {t(`common.formats.${team.format}`)} · {t(`common.levels.${team.level}`)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditModal(true)}><Edit className="h-4 w-4" /> {t('dashboard.nav.editTeam')}</Button>
          <Button size="sm" onClick={() => setMatchModal(true)}><Plus className="h-4 w-4" /> {t('dashboard.nav.createMatch')}</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.nav.members')} value={team.memberIds.length} icon={<Users className="h-5 w-5" />} />
        <StatCard label={t('dashboard.team.winRate')} value={`${winRate}%`} sub={`${team.wins}V-${team.draws}N-${team.losses}D`} icon={<Target className="h-5 w-5" />} accent />
        <StatCard label={t('common.labels.goals')} value={`${team.goalsFor} / ${team.goalsAgainst}`} icon={<BarChart3 className="h-5 w-5" />} />
        <StatCard label={t('dashboard.nav.invitations')} value={pendingReqs} icon={<UserPlus className="h-5 w-5" />} />
      </div>

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{t('dashboard.nav.missingPositions')}</h3>
        <div className="flex flex-wrap gap-2">
          {POSITIONS.map((pos) => {
            const active = team.missingPositions.includes(pos);
            return (
              <button
                key={pos}
                type="button"
                onClick={() => toggleMissing(pos)}
                className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                  active ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface-2 text-muted border-white/10 hover:text-white'
                }`}
              >
                {t(`common.positions.${pos}`)} {active ? '✓' : '+'}
              </button>
            );
          })}
        </div>
      </Card>

      <TeamFormModal open={editModal} onOpenChange={setEditModal} team={team} />
      <CreateMatchModal open={matchModal} onOpenChange={setMatchModal} teamId={team.id} />
    </div>
  );
}

export function TeamMembersPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const { team } = useActiveTeam();
  const players = useDb((s) => s.players);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [q, setQ] = useState('');

  if (!team) return <EmptyState title={t('dashboard.team.noTeam')} />;

  const members = team.memberIds.map((id) => players.find((p) => p.id === id)).filter(Boolean);
  const candidates = players
    .filter((p) => !team.memberIds.includes(p.id))
    .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 12);

  const handleRemove = async (playerId: string) => {
    const res = await teamService.removeMember(team.id, playerId);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.deleted'));
  };

  const handleInvite = async (playerId: string) => {
    const res = await teamService.invitePlayer(team.id, playerId);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.members')} ({members.length})</h2>
        <Button size="sm" onClick={() => setInviteOpen(true)}><UserPlus className="h-4 w-4" /> {t('common.actions.invite')}</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {members.map((p) => (
          <Card key={p!.id} className="p-4 flex items-center justify-between gap-3">
            <Link to={`/players/${p!.id}`} className="flex items-center gap-3 min-w-0">
              <Avatar src={p!.avatar} name={p!.name} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{p!.name}</p>
                <p className="text-xs text-muted">{t(`common.positions.${p!.position}`)} · ★ {p!.rating.toFixed(1)}</p>
              </div>
            </Link>
            <Button size="icon-sm" variant="danger" onClick={() => handleRemove(p!.id)} aria-label={t('common.actions.delete')}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Card>
        ))}
      </div>

      <Modal open={inviteOpen} onOpenChange={setInviteOpen} title={t('common.actions.invite')}>
        <div className="space-y-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('pages.players.searchPlaceholder')} />
          <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
            {candidates.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-surface-2 p-2.5">
                <div className="flex items-center gap-2.5">
                  <Avatar src={p.avatar} name={p.name} size="xs" />
                  <div>
                    <p className="text-sm font-bold text-white">{p.name}</p>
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

export function TeamInvitationsPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const { team } = useActiveTeam();
  const players = useDb((s) => s.players);

  if (!team) return <EmptyState title={t('dashboard.team.noTeam')} />;

  const handleRespond = async (reqId: string, accept: boolean) => {
    const res = await teamService.respondRequest(team.id, reqId, accept);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.invitations')}</h2>
      {team.requests.length === 0 ? (
        <EmptyState title={t('common.states.empty')} />
      ) : (
        team.requests.map((r) => {
          const p = players.find((x) => x.id === r.playerId);
          if (!p) return null;
          return (
            <Card key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar src={p.avatar} name={p.name} size="sm" />
                <div>
                  <p className="text-sm font-bold text-white">{p.name} <Badge variant="muted" className="ms-1">{r.type}</Badge></p>
                  <p className="text-xs text-muted">{t(`common.positions.${p.position}`)} · {r.message || '—'}</p>
                </div>
              </div>
              {r.status === 'pending' && r.type === 'request' ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleRespond(r.id, true)}><Check className="h-3.5 w-3.5" /> {t('common.actions.accept')}</Button>
                  <Button size="sm" variant="danger" onClick={() => handleRespond(r.id, false)}><X className="h-3.5 w-3.5" /> {t('common.actions.reject')}</Button>
                </div>
              ) : (
                <Badge variant={r.status === 'accepted' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}>
                  {t(`common.requestStatus.${r.status}`)}
                </Badge>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
}

export function TeamOpponentsPage() {
  const { t, lang } = useT();
  const { showError } = useServiceFeedback();
  const { team } = useActiveTeam();
  const teams = useDb((s) => s.teams);
  const challenges = useDb((s) => s.challenges);

  const [targetId, setTargetId] = useState('');
  const [date, setDate] = useState(new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10));
  const [msg, setMsg] = useState('');

  if (!team) return <EmptyState title={t('dashboard.team.noTeam')} />;

  const opponents = teams.filter((x) => x.id !== team.id);
  const myChallenges = challenges.filter((c) => c.fromTeamId === team.id || c.toTeamId === team.id);

  const handleChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    const to = targetId || opponents[0]?.id;
    if (!to) return;
    const res = await teamService.challenge(team.id, to, new Date(`${date}T20:00:00`).toISOString(), msg || 'Match amical !');
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    setMsg('');
  };

  const handleAnswer = async (id: string, accept: boolean) => {
    const res = await teamService.respondChallenge(id, accept);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">{t('dashboard.team.challengeOpponent')}</h2>
        <form onSubmit={handleChallenge} className="grid gap-3 sm:grid-cols-4">
          <Select value={targetId || opponents[0]?.id || ''} onChange={(e) => setTargetId(e.target.value)}>
            {opponents.map((o) => <option key={o.id} value={o.id}>{o.name} ({t(`common.cities.${o.city}`)})</option>)}
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message…" />
          <Button type="submit"><Swords className="h-4 w-4" /> {t('common.actions.send')}</Button>
        </form>
      </Card>

      <div className="space-y-3">
        {myChallenges.map((c) => {
          const incoming = c.toTeamId === team.id;
          const other = teams.find((x) => x.id === (incoming ? c.fromTeamId : c.toTeamId));
          return (
            <Card key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-bold text-white">
                  {incoming ? '←' : '→'} {other?.name ?? 'Team'}
                </p>
                <p className="text-xs text-muted">{formatDate(c.date, lang, 'PP')} · {c.message}</p>
              </div>
              {incoming && c.status === 'pending' ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleAnswer(c.id, true)}>{t('common.actions.accept')}</Button>
                  <Button size="sm" variant="danger" onClick={() => handleAnswer(c.id, false)}>{t('common.actions.reject')}</Button>
                </div>
              ) : (
                <Badge variant={c.status === 'accepted' ? 'success' : c.status === 'rejected' ? 'danger' : 'muted'}>
                  {c.result ? `${c.result.home}-${c.result.away}` : c.status}
                </Badge>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function TeamHistoryPage() {
  const { t, lang } = useT();
  const { team } = useActiveTeam();
  const matches = useDb((s) => s.matches);
  const list = useMemo(() => (team ? matches.filter((m) => m.teamId === team.id) : []), [matches, team]);

  if (!team) return <EmptyState title={t('dashboard.team.noTeam')} />;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.history')}</h2>
      {list.length === 0 ? (
        <EmptyState title={t('common.states.empty')} />
      ) : (
        list.map((m) => (
          <Card key={m.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <Link to={`/matches/${m.id}`} className="font-bold text-white hover:text-primary">{m.title}</Link>
              <p className="text-xs text-muted">{formatDate(m.date, lang, 'PPp')} · {t(`common.formats.${m.format}`)}</p>
            </div>
            <Badge variant={m.status === 'completed' ? 'muted' : 'primary'}>
              {m.result ? `${m.result.scoreA}-${m.result.scoreB}` : t(`common.matchStatus.${m.status}`)}
            </Badge>
          </Card>
        ))
      )}
    </div>
  );
}

export function TeamStatsPage() {
  const { t } = useT();
  const { team } = useActiveTeam();
  if (!team) return <EmptyState title={t('dashboard.team.noTeam')} />;

  const data = [
    { name: 'Victoires', value: team.wins },
    { name: 'Nuls', value: team.draws },
    { name: 'Défaites', value: team.losses },
  ];

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.stats')} — {team.name}</h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" stroke="#A7B5AE" fontSize={12} />
            <YAxis stroke="#A7B5AE" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: '#1B3028', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
            <Bar dataKey="value" fill="#A5F04C" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

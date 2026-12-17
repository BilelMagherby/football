import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Compass,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  Shield,
  Star,
  Trophy,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useServiceFeedback } from '@/hooks/useError';
import { bookingService } from '@/services';
import { DashboardLayout, type SidebarItem } from '@/layouts/DashboardLayout';
import { Badge, Button, Card, DemoBanner, EmptyState, StatCard } from '@/components/common';
import { MatchCard } from '@/components/cards/MatchCard';
import { TeamCard } from '@/components/cards/TeamCard';
import { CreateMatchModal } from '@/components/modals/CreateMatchModal';
import { formatDate, formatHour, formatPrice, formatRelative } from '@/utils/format';
import { toast } from 'sonner';

export function PlayerDashboardLayout() {
  const { t } = useT();
  const { unreadMessages, unreadNotifications } = useAuth();

  const items: SidebarItem[] = [
    { to: '/dashboard', label: t('dashboard.nav.overview'), icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/matches', label: t('dashboard.nav.findMatches'), icon: <Compass className="h-4 w-4" /> },
    { to: '/players', label: t('dashboard.nav.findPlayers'), icon: <Users className="h-4 w-4" /> },
    { to: '/dashboard/matches', label: t('dashboard.nav.myMatches'), icon: <Trophy className="h-4 w-4" /> },
    { to: '/dashboard/teams', label: t('dashboard.nav.myTeams'), icon: <Shield className="h-4 w-4" /> },
    { to: '/dashboard/bookings', label: t('dashboard.nav.myBookings'), icon: <Calendar className="h-4 w-4" /> },
    { to: '/dashboard/messages', label: t('dashboard.nav.messages'), icon: <MessageSquare className="h-4 w-4" />, badge: unreadMessages },
    { to: '/dashboard/notifications', label: t('dashboard.nav.notifications'), icon: <Bell className="h-4 w-4" />, badge: unreadNotifications },
    { to: '/dashboard/profile', label: t('dashboard.nav.profile'), icon: <UserIcon className="h-4 w-4" /> },
    { to: '/dashboard/subscription', label: t('dashboard.nav.subscription'), icon: <CreditCard className="h-4 w-4" /> },
    { to: '/dashboard/settings', label: t('dashboard.nav.settings'), icon: <Settings className="h-4 w-4" /> },
  ];

  return <DashboardLayout title={t('common.nav.dashboard')} items={items} />;
}

export function PlayerOverviewPage() {
  const { t, lang } = useT();
  const { user, player } = useAuth();
  const matches = useDb((s) => s.matches);
  const bookings = useDb((s) => s.bookings);
  const stadiums = useDb((s) => s.stadiums);
  const activities = useDb((s) => s.activities);

  const upcomingMatches = useMemo(() => {
    if (!player) return [];
    const now = Date.now();
    return matches
      .filter((m) => m.participantIds.includes(player.id) && m.status !== 'cancelled' && new Date(m.date).getTime() >= now)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [matches, player]);

  const completedCount = useMemo(() => {
    if (!player) return 0;
    return player.matchesPlayed;
  }, [player]);

  const upcomingBookings = useMemo(() => {
    if (!user) return [];
    const today = new Date().toISOString().slice(0, 10);
    return bookings.filter((b) => b.userId === user.id && b.date >= today && (b.status === 'confirmed' || b.status === 'pending'));
  }, [bookings, user]);

  const recentActivities = useMemo(
    () => (user ? activities.filter((a) => a.userId === user.id).slice(0, 6) : []),
    [activities, user],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white">{t('dashboard.player.welcome', { name: user?.name ?? '' })}</h2>
          <p className="text-sm text-muted">{t('common.brand.taglineLocal')}</p>
        </div>
        <Button asChild>
          <Link to="/matches">{t('home.quickActions.findMatch')}</Link>
        </Button>
      </div>

      {/* KPI widgets (computed from store) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.player.matchesPlayed')} value={completedCount} icon={<Trophy className="h-5 w-5" />} />
        <StatCard label={t('dashboard.player.upcomingMatches')} value={upcomingMatches.length} icon={<Calendar className="h-5 w-5" />} accent />
        <StatCard label={t('dashboard.player.wins')} value={player?.wins ?? 0} icon={<Shield className="h-5 w-5" />} />
        <StatCard label={t('dashboard.player.rating')} value={`${(player?.rating ?? 0).toFixed(1)} / 5`} icon={<Star className="h-5 w-5" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming matches */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">{t('dashboard.player.upcomingMatches')}</h3>
            <Link to="/dashboard/matches" className="text-xs text-primary hover:underline">{t('common.actions.viewAll')}</Link>
          </div>
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-muted">{t('dashboard.player.noUpcoming')}</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingMatches.slice(0, 4).map((m) => (
                <Link key={m.id} to={`/matches/${m.id}`} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3.5 hover:border-primary/40 border border-transparent transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{m.title}</p>
                    <p className="text-xs text-muted">{formatDate(m.date, lang, 'PPp')} · {t(`common.formats.${m.format}`)}</p>
                  </div>
                  <Badge variant="primary">{m.participantIds.length}/{m.maxPlayers}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming bookings */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">{t('dashboard.player.upcomingBookings')}</h3>
            <Link to="/dashboard/bookings" className="text-xs text-primary hover:underline">{t('common.actions.viewAll')}</Link>
          </div>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-muted">{t('common.states.empty')}</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingBookings.slice(0, 4).map((b) => {
                const st = stadiums.find((s) => s.id === b.stadiumId);
                return (
                  <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{st?.name ?? b.stadiumId}</p>
                      <p className="text-xs text-muted">{b.date} · {formatHour(b.hour)} ({b.duration}h)</p>
                    </div>
                    <Badge variant={b.status === 'confirmed' ? 'success' : 'warning'}>{t(`common.bookingStatus.${b.status}`)}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Recent activities */}
      <Card className="p-6 space-y-3">
        <h3 className="text-base font-bold text-white">{t('dashboard.player.recentActivity')}</h3>
        {recentActivities.length === 0 ? (
          <p className="text-sm text-muted">{t('common.states.empty')}</p>
        ) : (
          <div className="divide-y divide-white/5">
            {recentActivities.map((a) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="text-white/90">{a.text}</span>
                <span className="text-xs text-muted shrink-0">{formatRelative(a.createdAt, lang)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export function PlayerMatchesPage() {
  const { t } = useT();
  const { player } = useAuth();
  const fav = useFavorites();
  const matches = useDb((s) => s.matches);
  const [tab, setTab] = useState<'joined' | 'organized' | 'saved'>('joined');
  const [createOpen, setCreateOpen] = useState(false);

  const list = useMemo(() => {
    if (tab === 'saved') return matches.filter((m) => fav.matches.includes(m.id));
    if (!player) return [];
    if (tab === 'organized') return matches.filter((m) => m.organizerId === player.id);
    return matches.filter((m) => m.participantIds.includes(player.id));
  }, [matches, player, fav.matches, tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['joined', 'organized', 'saved'] as const).map((k) => (
            <Button key={k} size="sm" variant={tab === k ? 'primary' : 'outline'} onClick={() => setTab(k)}>
              {t(`dashboard.player.${k}`)}
            </Button>
          ))}
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> {t('pages.matches.createMatch')}
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState title={t('common.states.empty')} action={<Button asChild><Link to="/matches">{t('home.quickActions.findMatch')}</Link></Button>} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      )}

      <CreateMatchModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export function PlayerTeamsPage() {
  const { t } = useT();
  const { player } = useAuth();
  const teams = useDb((s) => s.teams);

  const myTeams = useMemo(
    () => (player ? teams.filter((tm) => tm.memberIds.includes(player.id)) : []),
    [teams, player],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.myTeams')}</h2>
        <Button size="sm" asChild><Link to="/teams">{t('home.quickActions.findTeam')}</Link></Button>
      </div>
      {myTeams.length === 0 ? (
        <EmptyState title={t('common.states.empty')} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {myTeams.map((tm) => <TeamCard key={tm.id} team={tm} />)}
        </div>
      )}
    </div>
  );
}

export function PlayerBookingsPage() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const { showError } = useServiceFeedback();
  const bookings = useDb((s) => s.bookings);
  const stadiums = useDb((s) => s.stadiums);
  const pitches = useDb((s) => s.pitches);
  const [busyId, setBusyId] = useState<string | null>(null);

  const myBookings = useMemo(
    () => (user ? bookings.filter((b) => b.userId === user.id).sort((a, b) => b.date.localeCompare(a.date)) : []),
    [bookings, user],
  );

  const handleCancel = async (id: string) => {
    setBusyId(id);
    const res = await bookingService.cancel(id);
    setBusyId(null);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.myBookings')}</h2>
        <Button size="sm" asChild><Link to="/stadiums">{t('home.quickActions.reserveStadium')}</Link></Button>
      </div>
      <DemoBanner text={t('pages.stadiums.bookingDemoNotice')} />

      {myBookings.length === 0 ? (
        <EmptyState title={t('common.states.empty')} />
      ) : (
        <div className="space-y-3">
          {myBookings.map((b) => {
            const st = stadiums.find((s) => s.id === b.stadiumId);
            const pt = pitches.find((p) => p.id === b.pitchId);
            const canCancel = b.status === 'pending' || b.status === 'confirmed';
            return (
              <Card key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{st?.name ?? b.stadiumId}</span>
                    <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'pending' ? 'warning' : b.status === 'cancelled' || b.status === 'rejected' ? 'danger' : 'muted'}>
                      {t(`common.bookingStatus.${b.status}`)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted">
                    {pt?.name} · {b.date} · {formatHour(b.hour)} ({b.duration}h) · Ref: {b.reference}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-primary">{formatPrice(b.totalPrice, lang)}</span>
                  {canCancel && (
                    <Button size="sm" variant="danger" loading={busyId === b.id} onClick={() => handleCancel(b.id)}>
                      {t('common.actions.cancel')}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

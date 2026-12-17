import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CalendarCheck,
  Check,
  CreditCard,
  DollarSign,
  EyeOff,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Shield,
  Star,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { adminService, matchService, subscriptionService } from '@/services';
import { DashboardLayout, type SidebarItem } from '@/layouts/DashboardLayout';
import { Avatar, Badge, Button, Card, ConfirmModal, Input, Label, StatCard, Switch } from '@/components/common';
import { formatDate, formatPrice } from '@/utils/format';
import { toast } from 'sonner';

export function AdminDashboardLayout() {
  const { t } = useT();
  const stadiums = useDb((s) => s.stadiums);
  const reports = useDb((s) => s.reports);

  const pendingStadiums = useMemo(() => stadiums.filter((s) => s.status === 'pending').length, [stadiums]);
  const openReports = useMemo(() => reports.filter((r) => r.status === 'open').length, [reports]);

  const items: SidebarItem[] = [
    { to: '/admin', label: t('dashboard.nav.overview'), icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/admin/users', label: t('dashboard.nav.users'), icon: <Users className="h-4 w-4" /> },
    { to: '/admin/players', label: t('dashboard.nav.players'), icon: <UserCheck className="h-4 w-4" /> },
    { to: '/admin/teams', label: t('dashboard.nav.teams'), icon: <Shield className="h-4 w-4" /> },
    { to: '/admin/owners', label: t('dashboard.nav.owners'), icon: <Building2 className="h-4 w-4" /> },
    { to: '/admin/stadiums', label: t('dashboard.nav.stadiums'), icon: <Building2 className="h-4 w-4" />, badge: pendingStadiums },
    { to: '/admin/matches', label: t('dashboard.nav.matches'), icon: <Trophy className="h-4 w-4" /> },
    { to: '/admin/reservations', label: t('dashboard.nav.reservations'), icon: <CalendarCheck className="h-4 w-4" /> },
    { to: '/admin/subscriptions', label: t('dashboard.nav.subscriptions'), icon: <CreditCard className="h-4 w-4" /> },
    { to: '/admin/payments', label: t('dashboard.nav.payments'), icon: <DollarSign className="h-4 w-4" /> },
    { to: '/admin/reviews', label: t('dashboard.nav.reviews'), icon: <Star className="h-4 w-4" /> },
    { to: '/admin/reports', label: t('dashboard.nav.reports'), icon: <AlertTriangle className="h-4 w-4" />, badge: openReports },
    { to: '/admin/analytics', label: t('dashboard.nav.analytics'), icon: <BarChart3 className="h-4 w-4" /> },
    { to: '/admin/settings', label: t('dashboard.nav.settings'), icon: <Settings className="h-4 w-4" /> },
  ];

  return <DashboardLayout title={t('dashboard.admin.title')} items={items} />;
}

export function AdminOverviewPage() {
  const { t, lang } = useT();
  const users = useDb((s) => s.users);
  const matches = useDb((s) => s.matches);
  const stadiums = useDb((s) => s.stadiums);
  const payments = useDb((s) => s.payments);
  const reports = useDb((s) => s.reports);

  const revenue = payments.filter((p) => p.status === 'succeeded').reduce((a, p) => a + p.amount, 0);
  const byCity = useMemo(() => {
    const map = new Map<string, number>();
    matches.forEach((m) => map.set(m.city, (map.get(m.city) ?? 0) + 1));
    return Array.from(map.entries()).map(([city, count]) => ({ city, count }));
  }, [matches]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.admin.totalUsers')} value={users.length} icon={<Users className="h-5 w-5" />} />
        <StatCard label={t('dashboard.admin.totalMatches')} value={matches.length} icon={<Trophy className="h-5 w-5" />} />
        <StatCard label={t('dashboard.admin.totalStadiums')} value={stadiums.length} sub={`${stadiums.filter((s) => s.status === 'pending').length} ${t('common.listingStatus.pending')}`} icon={<Building2 className="h-5 w-5" />} />
        <StatCard label={t('dashboard.admin.totalRevenue')} value={formatPrice(revenue, lang)} sub={`${reports.filter((r) => r.status === 'open').length} ${t('dashboard.admin.openReports')}`} icon={<DollarSign className="h-5 w-5" />} accent />
      </div>

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{t('dashboard.nav.matches')} / {t('common.labels.city')}</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCity}>
              <XAxis dataKey="city" stroke="#A7B5AE" fontSize={12} />
              <YAxis stroke="#A7B5AE" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#1B3028', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              <Bar dataKey="count" fill="#A5F04C" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function AdminUsersPage({ roleFilter }: { roleFilter?: 'player' | 'stadium_owner' }) {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const users = useDb((s) => s.users);
  const [q, setQ] = useState('');

  const list = useMemo(
    () =>
      users.filter((u) => {
        if (roleFilter && u.role !== roleFilter) return false;
        if (q && !u.name.toLowerCase().includes(q.toLowerCase()) && !u.email.toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      }),
    [users, roleFilter, q],
  );

  const toggle = async (id: string) => {
    const res = await adminService.toggleUserActive(id);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.saved'));
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black text-white">
          {roleFilter === 'player' ? t('dashboard.nav.players') : roleFilter === 'stadium_owner' ? t('dashboard.nav.owners') : t('dashboard.nav.users')} ({list.length})
        </h2>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.labels.search')} className="max-w-xs" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs text-muted">
              <th className="py-2 text-start">{t('common.labels.name')}</th>
              <th className="py-2 text-start">{t('common.labels.email')}</th>
              <th className="py-2 text-start">Role</th>
              <th className="py-2 text-start">{t('common.labels.status')}</th>
              <th className="py-2 text-end">{t('common.labels.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {list.map((u) => (
              <tr key={u.id}>
                <td className="py-3 flex items-center gap-2.5">
                  <Avatar src={u.avatar} name={u.name} size="xs" />
                  <span className="font-semibold text-white">{u.name}</span>
                </td>
                <td className="py-3 text-muted">{u.email}</td>
                <td className="py-3"><Badge variant="muted">{t(`common.roles.${u.role}`)}</Badge></td>
                <td className="py-3"><Badge variant={u.active ? 'success' : 'danger'}>{u.active ? 'Active' : 'Disabled'}</Badge></td>
                <td className="py-3 text-end">
                  <Button size="sm" variant={u.active ? 'danger' : 'primary'} onClick={() => toggle(u.id)}>
                    {u.active ? t('common.actions.deactivate') : t('common.actions.activate')}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function AdminTeamsPage() {
  const { t } = useT();
  const teams = useDb((s) => s.teams);
  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.teams')} ({teams.length})</h2>
      <div className="space-y-2.5">
        {teams.map((tm) => (
          <div key={tm.id} className="flex items-center justify-between rounded-xl bg-surface-2 p-3.5 text-sm">
            <div>
              <p className="font-bold text-white">{tm.name}</p>
              <p className="text-xs text-muted">{t(`common.cities.${tm.city}`)} · {tm.memberIds.length} {t('common.labels.members')} · {tm.wins}V-{tm.draws}N-{tm.losses}D</p>
            </div>
            <Badge variant="primary">{tm.format}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function AdminStadiumsPage() {
  const { t } = useT();
  const stadiums = useDb((s) => s.stadiums);

  const setStatus = async (id: string, status: 'approved' | 'rejected') => {
    await adminService.setStadiumStatus(id, status);
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.stadiums')} ({stadiums.length})</h2>
      {stadiums.map((s) => (
        <Card key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{s.name}</span>
              <Badge variant={s.status === 'approved' ? 'success' : s.status === 'pending' ? 'warning' : 'danger'}>
                {t(`common.listingStatus.${s.status}`)}
              </Badge>
            </div>
            <p className="text-xs text-muted">{t(`common.cities.${s.city}`)} · {s.address}</p>
          </div>
          <div className="flex gap-2">
            {s.status !== 'approved' && (
              <Button size="sm" onClick={() => setStatus(s.id, 'approved')}><Check className="h-3.5 w-3.5" /> {t('common.actions.approve')}</Button>
            )}
            {s.status !== 'rejected' && (
              <Button size="sm" variant="danger" onClick={() => setStatus(s.id, 'rejected')}><X className="h-3.5 w-3.5" /> {t('common.actions.reject')}</Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

export function AdminMatchesPage() {
  const { t, lang } = useT();
  const matches = useDb((s) => s.matches);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.matches')} ({matches.length})</h2>
      {matches.map((m) => (
        <Card key={m.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{m.title}</span>
              <Badge variant={m.status === 'open' ? 'primary' : m.status === 'cancelled' ? 'danger' : 'muted'}>{t(`common.matchStatus.${m.status}`)}</Badge>
            </div>
            <p className="text-xs text-muted">{t(`common.cities.${m.city}`)} · {formatDate(m.date, lang, 'PPp')} · {m.participantIds.length}/{m.maxPlayers}</p>
          </div>
          <div className="flex gap-2">
            {m.status === 'cancelled' ? (
              <Button size="sm" variant="outline" onClick={() => matchService.reopen(m.id)}>Reopen</Button>
            ) : m.status !== 'completed' ? (
              <Button size="sm" variant="outline" onClick={() => matchService.cancel(m.id)}>{t('common.actions.cancel')}</Button>
            ) : null}
            <Button size="sm" variant="danger" onClick={() => matchService.remove(m.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function AdminReservationsPage() {
  const { t, lang } = useT();
  const bookings = useDb((s) => s.bookings);
  const stadiums = useDb((s) => s.stadiums);

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.reservations')} ({bookings.length})</h2>
      <div className="space-y-2.5 max-h-[65vh] overflow-y-auto scrollbar-thin">
        {bookings.slice(0, 40).map((b) => {
          const st = stadiums.find((s) => s.id === b.stadiumId);
          return (
            <div key={b.id} className="flex items-center justify-between rounded-xl bg-surface-2 p-3 text-sm">
              <div>
                <p className="font-bold text-white">{b.customerName} — {st?.name}</p>
                <p className="text-xs text-muted">{b.reference} · {b.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-primary">{formatPrice(b.totalPrice, lang)}</span>
                <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'pending' ? 'warning' : 'muted'}>{t(`common.bookingStatus.${b.status}`)}</Badge>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function AdminSubscriptionsPage() {
  const { t } = useT();
  const plans = useDb((s) => s.plans);
  const [prices, setPrices] = useState<Record<string, number>>({});

  const save = async (id: 'free' | 'player_pro' | 'stadium_pro', price: number) => {
    await subscriptionService.updatePlan(id, { price });
    toast.success(t('common.states.saved'));
  };

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.subscriptions')}</h2>
      {plans.map((p) => {
        const val = prices[p.id] ?? p.price;
        return (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-4">
            <div>
              <p className="font-bold text-white">{p.name}</p>
              <p className="text-xs text-muted">{p.features.length} features</p>
            </div>
            <div className="flex items-center gap-2">
              <Input type="number" step="0.1" value={val} onChange={(e) => setPrices({ ...prices, [p.id]: Number(e.target.value) })} className="w-28" />
              <Button size="sm" onClick={() => save(p.id, val)}>{t('common.actions.save')}</Button>
            </div>
          </div>
        );
      })}
    </Card>
  );
}

export function AdminPaymentsPage() {
  const { t, lang } = useT();
  const payments = useDb((s) => s.payments);
  const users = useDb((s) => s.users);

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.payments')} ({payments.length} — {t('common.labels.simulated')})</h2>
      <div className="space-y-2.5 max-h-[65vh] overflow-y-auto scrollbar-thin">
        {payments.map((p) => {
          const u = users.find((x) => x.id === p.userId);
          return (
            <div key={p.id} className="flex items-center justify-between rounded-xl bg-surface-2 p-3 text-sm">
              <div>
                <p className="font-bold text-white">{u?.name ?? p.userId} · {p.description}</p>
                <p className="text-xs text-muted">{p.reference} · {p.method.toUpperCase()} · {formatDate(p.createdAt, lang, 'PP')}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-primary">{formatPrice(p.amount, lang)}</span>
                <Badge variant={p.status === 'succeeded' ? 'success' : 'warning'}>{p.status}</Badge>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function AdminReviewsPage() {
  const { t } = useT();
  const reviews = useDb((s) => s.reviews);

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.reviews')} ({reviews.length})</h2>
      {reviews.slice(0, 30).map((r) => (
        <Card key={r.id} className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-white">
              {r.authorName} ({r.rating}★) {r.hidden && <Badge variant="warning">Hidden</Badge>}
            </p>
            <p className="text-xs text-muted">{r.comment}</p>
          </div>
          <div className="flex gap-2">
            <Button size="icon-sm" variant="outline" onClick={() => adminService.toggleReviewHidden(r.id)} aria-label="Toggle hide">
              <EyeOff className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon-sm" variant="danger" onClick={() => adminService.deleteReview(r.id)} aria-label="Delete">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function AdminReportsPage() {
  const { t } = useT();
  const reports = useDb((s) => s.reports);

  const act = async (id: string, status: 'resolved' | 'dismissed') => {
    await adminService.setReportStatus(id, status);
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.reports')} ({reports.length})</h2>
      {reports.map((rp) => (
        <Card key={rp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{rp.targetName}</span>
              <Badge variant={rp.status === 'open' ? 'danger' : rp.status === 'resolved' ? 'success' : 'muted'}>{rp.status}</Badge>
            </div>
            <p className="text-xs text-warning mt-0.5">{rp.reason}</p>
            <p className="text-xs text-muted">{rp.details}</p>
          </div>
          {rp.status === 'open' && (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => act(rp.id, 'resolved')}>Resolve</Button>
              <Button size="sm" variant="outline" onClick={() => act(rp.id, 'dismissed')}>Dismiss</Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

export function AdminSettingsPage() {
  const { t } = useT();
  const platform = useDb((s) => s.platform);
  const resetDb = useDb((s) => s.reset);
  const [confirmReset, setConfirmReset] = useState(false);

  const update = async (patch: Partial<typeof platform>) => {
    await adminService.updatePlatformSettings(patch);
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.settings')}</h2>
        <div>
          <Label>Support Email</Label>
          <Input value={platform.supportEmail} onChange={(e) => update({ supportEmail: e.target.value })} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
          <span className="text-sm text-white">Allow registrations</span>
          <Switch checked={platform.allowRegistrations} onCheckedChange={(v) => update({ allowRegistrations: v })} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
          <span className="text-sm text-white">Require stadium approval</span>
          <Switch checked={platform.requireStadiumApproval} onCheckedChange={(v) => update({ requireStadiumApproval: v })} />
        </div>
      </Card>

      <Card className="p-6 border-danger/30 space-y-3">
        <h3 className="text-base font-bold text-danger">{t('dashboard.admin.resetDemo')}</h3>
        <p className="text-xs text-muted">{t('dashboard.admin.resetConfirm')}</p>
        <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="h-4 w-4" /> {t('dashboard.admin.resetDemo')}
        </Button>
      </Card>

      <ConfirmModal
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title={t('dashboard.admin.resetDemo')}
        message={t('dashboard.admin.resetConfirm')}
        confirmLabel={t('common.actions.confirm')}
        cancelLabel={t('common.actions.cancel')}
        danger
        onConfirm={() => {
          resetDb();
          setConfirmReset(false);
          toast.success(t('common.states.success'));
        }}
      />
    </div>
  );
}

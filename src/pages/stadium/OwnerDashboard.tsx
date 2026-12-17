import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  CreditCard,
  DollarSign,
  Edit,
  Grid3X3,
  LayoutDashboard,
  Plus,
  Settings,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { bookingService, isSlotBlocked, isSlotTaken, stadiumService } from '@/services';
import { CITIES, FACILITIES, FORMATS, type City, type Facility, type Format, type Pitch, type Stadium, type Surface } from '@/types';
import { DashboardLayout, type SidebarItem } from '@/layouts/DashboardLayout';
import { Avatar, Badge, Button, Card, EmptyState, Input, Label, Modal, RatingStars, SafeImage, Select, StatCard, Textarea } from '@/components/common';
import { formatHour, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function OwnerDashboardLayout() {
  const { t } = useT();
  const { user } = useAuth();
  const stadiums = useDb((s) => s.stadiums);
  const bookings = useDb((s) => s.bookings);

  const pendingCount = useMemo(() => {
    if (!user) return 0;
    const ids = new Set(stadiums.filter((s) => s.ownerId === user.id).map((s) => s.id));
    return bookings.filter((b) => ids.has(b.stadiumId) && b.status === 'pending').length;
  }, [user, stadiums, bookings]);

  const items: SidebarItem[] = [
    { to: '/owner/dashboard', label: t('dashboard.nav.overview'), icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/owner/dashboard/stadiums', label: t('dashboard.nav.stadiums'), icon: <Building2 className="h-4 w-4" /> },
    { to: '/owner/dashboard/pitches', label: t('dashboard.nav.pitches'), icon: <Grid3X3 className="h-4 w-4" /> },
    { to: '/owner/dashboard/calendar', label: t('dashboard.nav.calendar'), icon: <Calendar className="h-4 w-4" /> },
    { to: '/owner/dashboard/reservations', label: t('dashboard.nav.reservations'), icon: <CalendarCheck className="h-4 w-4" />, badge: pendingCount },
    { to: '/owner/dashboard/pricing', label: t('dashboard.nav.pricing'), icon: <DollarSign className="h-4 w-4" /> },
    { to: '/owner/dashboard/customers', label: t('dashboard.nav.customers'), icon: <Users className="h-4 w-4" /> },
    { to: '/owner/dashboard/reviews', label: t('dashboard.nav.reviews'), icon: <Star className="h-4 w-4" /> },
    { to: '/owner/dashboard/revenue', label: t('dashboard.nav.revenue'), icon: <TrendingUp className="h-4 w-4" /> },
    { to: '/owner/dashboard/subscription', label: t('dashboard.nav.subscription'), icon: <CreditCard className="h-4 w-4" /> },
    { to: '/owner/dashboard/settings', label: t('dashboard.nav.settings'), icon: <Settings className="h-4 w-4" /> },
  ];

  return <DashboardLayout title={t('common.roles.stadium_owner')} items={items} />;
}

function useOwnerData() {
  const { user } = useAuth();
  const stadiums = useDb((s) => s.stadiums);
  const pitches = useDb((s) => s.pitches);
  const bookings = useDb((s) => s.bookings);
  const reviews = useDb((s) => s.reviews);

  const myStadiums = useMemo(() => (user ? stadiums.filter((s) => s.ownerId === user.id) : []), [stadiums, user]);
  const stadiumIds = useMemo(() => new Set(myStadiums.map((s) => s.id)), [myStadiums]);
  const myPitches = useMemo(() => pitches.filter((p) => stadiumIds.has(p.stadiumId)), [pitches, stadiumIds]);
  const myBookings = useMemo(() => bookings.filter((b) => stadiumIds.has(b.stadiumId)), [bookings, stadiumIds]);
  const myReviews = useMemo(
    () => reviews.filter((r) => r.targetType === 'stadium' && stadiumIds.has(r.targetId)),
    [reviews, stadiumIds],
  );
  return { myStadiums, myPitches, myBookings, myReviews };
}

export function OwnerOverviewPage() {
  const { t, lang } = useT();
  const { myStadiums, myBookings } = useOwnerData();

  const totalRev = myBookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((acc, b) => acc + b.totalPrice, 0);
  const pending = myBookings.filter((b) => b.status === 'pending').length;
  const avgRating = myStadiums.length
    ? (myStadiums.reduce((a, s) => a + s.rating, 0) / myStadiums.length).toFixed(1)
    : '0.0';

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    myBookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .forEach((b) => {
        const key = b.date.slice(0, 7);
        map.set(key, (map.get(key) ?? 0) + b.totalPrice);
      });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, revenue]) => ({ month, revenue }));
  }, [myBookings]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.owner.monthlyRevenue')} value={formatPrice(totalRev, lang)} icon={<TrendingUp className="h-5 w-5" />} accent />
        <StatCard label={t('dashboard.owner.totalBookings')} value={myBookings.length} icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label={t('dashboard.owner.pendingRequests')} value={pending} icon={<Calendar className="h-5 w-5" />} />
        <StatCard label={t('dashboard.owner.avgRating')} value={`${avgRating} / 5`} icon={<Star className="h-5 w-5" />} />
      </div>

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{t('dashboard.nav.revenue')}</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <XAxis dataKey="month" stroke="#A7B5AE" fontSize={12} />
              <YAxis stroke="#A7B5AE" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#1B3028', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#A5F04C" fill="#A5F04C" fillOpacity={0.2} strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function OwnerStadiumsPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const { myStadiums } = useOwnerData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Stadium | null>(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState<City>('Tunis');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('+216 71 000 000');
  const [description, setDescription] = useState('');
  const [openingHour, setOpeningHour] = useState(8);
  const [closingHour, setClosingHour] = useState(23);
  const [cancellationHours, setCancellationHours] = useState(24);
  const [facilities, setFacilities] = useState<Facility[]>(['parking', 'lighting', 'lockers']);
  const [previewImg, setPreviewImg] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const openForm = (st?: Stadium) => {
    setEditing(st ?? null);
    setName(st?.name ?? '');
    setCity(st?.city ?? 'Tunis');
    setAddress(st?.address ?? '');
    setPhone(st?.phone ?? '+216 71 000 000');
    setDescription(st?.description ?? '');
    setOpeningHour(st?.openingHour ?? 8);
    setClosingHour(st?.closingHour ?? 23);
    setCancellationHours(st?.cancellationHours ?? 24);
    setFacilities(st?.facilities ?? ['parking', 'lighting']);
    setPreviewImg(st?.images[0] ?? '');
    setModalOpen(true);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewImg(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      name,
      city,
      address,
      phone,
      description,
      openingHour: Number(openingHour),
      closingHour: Number(closingHour),
      cancellationHours: Number(cancellationHours),
      facilities,
      images: previewImg ? [previewImg] : editing?.images ?? [],
    };
    const res = editing ? await stadiumService.update(editing.id, payload) : await stadiumService.create(payload);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.saved'));
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    const res = await stadiumService.remove(id);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.deleted'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.stadiums')} ({myStadiums.length})</h2>
        <Button size="sm" onClick={() => openForm()}><Plus className="h-4 w-4" /> {t('dashboard.owner.addStadium')}</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {myStadiums.map((s) => (
          <Card key={s.id} className="overflow-hidden">
            <SafeImage src={s.images[0]} alt={s.name} className="h-44 w-full" />
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white">{s.name}</h3>
                  <p className="text-xs text-muted">{t(`common.cities.${s.city}`)} · {s.address}</p>
                </div>
                <Badge variant={s.status === 'approved' ? 'success' : s.status === 'pending' ? 'warning' : 'danger'}>
                  {t(`common.listingStatus.${s.status}`)}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openForm(s)}>
                  <Edit className="h-3.5 w-3.5" /> {t('common.actions.edit')}
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(s.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onOpenChange={setModalOpen} title={editing ? t('dashboard.owner.editStadium') : t('dashboard.owner.addStadium')} className="max-w-xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>{t('common.labels.name')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div>
              <Label>{t('common.labels.city')}</Label>
              <Select value={city} onChange={(e) => setCity(e.target.value as City)}>
                {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
              </Select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label>{t('common.labels.address')}</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} required /></div>
            <div><Label>{t('common.labels.phone')}</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Ouverture (h)</Label><Input type="number" min={6} max={22} value={openingHour} onChange={(e) => setOpeningHour(Number(e.target.value))} /></div>
            <div><Label>Fermeture (h)</Label><Input type="number" min={12} max={24} value={closingHour} onChange={(e) => setClosingHour(Number(e.target.value))} /></div>
            <div><Label>Annulation (h)</Label><Input type="number" min={0} max={72} value={cancellationHours} onChange={(e) => setCancellationHours(Number(e.target.value))} /></div>
          </div>
          <div>
            <Label>{t('pages.stadiums.facilities')}</Label>
            <div className="flex flex-wrap gap-1.5">
              {FACILITIES.map((f) => {
                const active = facilities.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFacilities(active ? facilities.filter((x) => x !== f) : [...facilities, f])}
                    className={`rounded-lg px-2.5 py-1 text-xs border cursor-pointer ${
                      active ? 'bg-primary text-primary-foreground border-primary font-semibold' : 'bg-surface-2 text-muted border-white/10'
                    }`}
                  >
                    {t(`common.facilities.${f}`)}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <Label>Image ({t('common.actions.upload')})</Label>
            <label className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-surface-2 p-3 text-xs text-muted cursor-pointer hover:border-primary/50">
              <Upload className="h-4 w-4 text-primary" />
              <span>Choisir une image (aperçu local)</span>
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
            {previewImg && <img src={previewImg} alt="Preview" className="mt-2 h-28 w-full object-cover rounded-xl" />}
          </div>
          <div><Label>{t('common.labels.description')}</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} required /></div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button type="submit" loading={busy}>{t('common.actions.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function OwnerPitchesPage() {
  const { t, lang } = useT();
  const { showError } = useServiceFeedback();
  const { myStadiums, myPitches } = useOwnerData();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Pitch | null>(null);
  const [stadiumId, setStadiumId] = useState(myStadiums[0]?.id ?? '');
  const [name, setName] = useState('');
  const [format, setFormat] = useState<Format>('5v5');
  const [surface, setSurface] = useState<Surface>('synthetic');
  const [price, setPrice] = useState(60);
  const [peak, setPeak] = useState(80);
  const [covered, setCovered] = useState(false);

  const openModal = (p?: Pitch) => {
    setEditing(p ?? null);
    setStadiumId(p?.stadiumId ?? myStadiums[0]?.id ?? '');
    setName(p?.name ?? '');
    setFormat(p?.format ?? '5v5');
    setSurface(p?.surface ?? 'synthetic');
    setPrice(p?.pricePerHour ?? 60);
    setPeak(p?.peakPricePerHour ?? 80);
    setCovered(p?.covered ?? false);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { stadiumId, name, format, surface, pricePerHour: Number(price), peakPricePerHour: Number(peak), covered };
    const res = editing ? await stadiumService.updatePitch(editing.id, payload) : await stadiumService.createPitch(payload);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.saved'));
    setOpen(false);
  };

  const handleDelete = async (id: string) => {
    const res = await stadiumService.removePitch(id);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.deleted'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.pitches')} ({myPitches.length})</h2>
        <Button size="sm" onClick={() => openModal()} disabled={!myStadiums.length}><Plus className="h-4 w-4" /> {t('dashboard.owner.addPitch')}</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {myPitches.map((p) => {
          const st = myStadiums.find((s) => s.id === p.stadiumId);
          return (
            <Card key={p.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white">{p.name}</h3>
                <Badge variant="primary">{p.format}</Badge>
              </div>
              <p className="text-xs text-muted">{st?.name} · {t(`common.surfaces.${p.surface}`)}</p>
              <div className="text-xs flex justify-between pt-2 border-t border-white/10">
                <span>{t('pages.stadiums.dayPrice')}: <strong>{formatPrice(p.pricePerHour, lang)}</strong></span>
                <span>18h+: <strong className="text-primary">{formatPrice(p.peakPricePerHour, lang)}</strong></span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openModal(p)}>{t('common.actions.edit')}</Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={open} onOpenChange={setOpen} title={editing ? t('common.actions.edit') : t('dashboard.owner.addPitch')}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label>{t('dashboard.nav.stadiums')}</Label>
            <Select value={stadiumId} onChange={(e) => setStadiumId(e.target.value)} disabled={Boolean(editing)}>
              {myStadiums.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </div>
          <div><Label>{t('common.labels.name')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t('common.labels.format')}</Label>
              <Select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </div>
            <div>
              <Label>Surface</Label>
              <Select value={surface} onChange={(e) => setSurface(e.target.value as Surface)}>
                <option value="synthetic">{t('common.surfaces.synthetic')}</option>
                <option value="natural">{t('common.surfaces.natural')}</option>
                <option value="indoor">{t('common.surfaces.indoor')}</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>{t('pages.stadiums.dayPrice')} (TND)</Label><Input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></div>
            <div><Label>{t('pages.stadiums.peakPrice')} (TND)</Label><Input type="number" value={peak} onChange={(e) => setPeak(Number(e.target.value))} /></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button type="submit">{t('common.actions.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function OwnerCalendarPage() {
  const { t } = useT();
  const { myStadiums, myPitches } = useOwnerData();
  const [pitchId, setPitchId] = useState(myPitches[0]?.id ?? '');
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));

  const pitch = myPitches.find((p) => p.id === pitchId) ?? myPitches[0];
  const stadium = myStadiums.find((s) => s.id === pitch?.stadiumId);

  if (!pitch || !stadium) return <EmptyState title={t('common.states.empty')} />;

  const hours = Array.from({ length: stadium.closingHour - stadium.openingHour }, (_, i) => stadium.openingHour + i);

  const toggle = async (h: number) => {
    await stadiumService.toggleBlockedSlot(pitch.id, date, h);
    toast.success(t('common.states.saved'));
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">{t('dashboard.nav.calendar')}</h2>
          <p className="text-xs text-muted">{t('dashboard.owner.toggleBlockHint')}</p>
        </div>
        <div className="flex gap-2">
          <Select value={pitch.id} onChange={(e) => setPitchId(e.target.value)} className="w-48">
            {myPitches.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-40" />
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {hours.map((h) => {
          const taken = isSlotTaken(pitch.id, date, h);
          const blocked = isSlotBlocked(pitch.id, date, h);
          return (
            <button
              key={h}
              type="button"
              disabled={taken}
              onClick={() => toggle(h)}
              className={cn(
                'rounded-xl p-3 border text-center text-xs font-semibold transition-all',
                taken
                  ? 'bg-info/15 border-info/40 text-info cursor-not-allowed'
                  : blocked
                    ? 'bg-danger/15 border-danger/40 text-danger cursor-pointer'
                    : 'bg-surface-2 border-white/10 text-white hover:border-primary cursor-pointer',
              )}
            >
              <div>{formatHour(h)}</div>
              <div className="text-[10px] mt-1">
                {taken ? t('pages.stadiums.slotTaken') : blocked ? t('pages.stadiums.slotBlocked') : t('pages.stadiums.slotAvailable')}
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function OwnerReservationsPage() {
  const { t, lang } = useT();
  const { showError } = useServiceFeedback();
  const { myStadiums, myPitches, myBookings } = useOwnerData();
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed'>('all');

  const list = useMemo(
    () =>
      myBookings
        .filter((b) => (filter === 'all' ? true : b.status === filter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [myBookings, filter],
  );

  const handleStatus = async (id: string, status: 'confirmed' | 'rejected') => {
    const res = await bookingService.setStatus(id, status);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black text-white">{t('dashboard.nav.reservations')}</h2>
        <div className="flex gap-2">
          {(['all', 'pending', 'confirmed'] as const).map((f) => (
            <Button key={f} size="sm" variant={filter === f ? 'primary' : 'outline'} onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.labels.any') : t(`common.bookingStatus.${f}`)}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {list.slice(0, 30).map((b) => {
          const st = myStadiums.find((s) => s.id === b.stadiumId);
          const pt = myPitches.find((p) => p.id === b.pitchId);
          return (
            <Card key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{b.customerName}</span>
                  <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'pending' ? 'warning' : b.status === 'rejected' || b.status === 'cancelled' ? 'danger' : 'muted'}>
                    {t(`common.bookingStatus.${b.status}`)}
                  </Badge>
                </div>
                <p className="text-xs text-muted mt-0.5">
                  {st?.name} · {pt?.name} · {b.date} à {formatHour(b.hour)} ({b.duration}h) · {b.customerPhone}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black text-primary me-2">{formatPrice(b.totalPrice, lang)}</span>
                {b.status === 'pending' && (
                  <>
                    <Button size="sm" onClick={() => handleStatus(b.id, 'confirmed')}><Check className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="danger" onClick={() => handleStatus(b.id, 'rejected')}><X className="h-3.5 w-3.5" /></Button>
                  </>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function OwnerPricingPage() {
  const { t } = useT();
  const { myPitches, myStadiums } = useOwnerData();
  const [edits, setEdits] = useState<Record<string, { day: number; peak: number }>>({});

  const savePrice = async (p: Pitch) => {
    const e = edits[p.id];
    if (!e) return;
    await stadiumService.updatePitch(p.id, { pricePerHour: e.day, peakPricePerHour: e.peak });
    toast.success(t('common.states.saved'));
  };

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.pricing')}</h2>
      <div className="space-y-3">
        {myPitches.map((p) => {
          const st = myStadiums.find((s) => s.id === p.stadiumId);
          const val = edits[p.id] ?? { day: p.pricePerHour, peak: p.peakPricePerHour };
          return (
            <div key={p.id} className="grid sm:grid-cols-4 gap-3 items-end rounded-xl bg-surface-2 p-4">
              <div>
                <p className="font-bold text-white text-sm">{p.name}</p>
                <p className="text-xs text-muted">{st?.name} ({p.format})</p>
              </div>
              <div>
                <Label>{t('pages.stadiums.dayPrice')} (TND)</Label>
                <Input type="number" value={val.day} onChange={(e) => setEdits({ ...edits, [p.id]: { ...val, day: Number(e.target.value) } })} />
              </div>
              <div>
                <Label>{t('pages.stadiums.peakPrice')} (TND)</Label>
                <Input type="number" value={val.peak} onChange={(e) => setEdits({ ...edits, [p.id]: { ...val, peak: Number(e.target.value) } })} />
              </div>
              <Button size="sm" onClick={() => savePrice(p)}>{t('common.actions.save')}</Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function OwnerCustomersPage() {
  const { t, lang } = useT();
  const { myBookings } = useOwnerData();

  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; count: number; spent: number }>();
    myBookings.forEach((b) => {
      const cur = map.get(b.userId) ?? { name: b.customerName, phone: b.customerPhone, count: 0, spent: 0 };
      cur.count += 1;
      if (b.status === 'confirmed' || b.status === 'completed') cur.spent += b.totalPrice;
      map.set(b.userId, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  }, [myBookings]);

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.customers')} ({customers.length})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs text-muted">
              <th className="py-2 text-start">{t('common.labels.name')}</th>
              <th className="py-2 text-start">{t('common.labels.phone')}</th>
              <th className="py-2 text-end">{t('dashboard.nav.reservations')}</th>
              <th className="py-2 text-end">{t('common.labels.total')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {customers.map((c) => (
              <tr key={c.name + c.phone}>
                <td className="py-3 font-semibold text-white">{c.name}</td>
                <td className="py-3 text-muted">{c.phone}</td>
                <td className="py-3 text-end text-white">{c.count}</td>
                <td className="py-3 text-end font-bold text-primary">{formatPrice(c.spent, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function OwnerReviewsPage() {
  const { t } = useT();
  const { myReviews, myStadiums } = useOwnerData();
  const [replies, setReplies] = useState<Record<string, string>>({});

  const sendReply = async (id: string) => {
    const txt = replies[id]?.trim();
    if (!txt) return;
    await stadiumService.replyReview(id, txt);
    setReplies({ ...replies, [id]: '' });
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-black text-white">{t('dashboard.nav.reviews')} ({myReviews.length})</h2>
      {myReviews.map((r) => {
        const st = myStadiums.find((s) => s.id === r.targetId);
        return (
          <Card key={r.id} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Avatar src={r.authorAvatar} name={r.authorName} size="xs" />
                <div>
                  <p className="text-sm font-bold text-white">{r.authorName}</p>
                  <p className="text-xs text-muted">{st?.name}</p>
                </div>
              </div>
              <RatingStars value={r.rating} />
            </div>
            <p className="text-sm text-white/90">{r.comment}</p>
            {r.reply ? (
              <p className="text-xs text-primary bg-surface-2 rounded-lg p-3">{r.reply}</p>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={replies[r.id] ?? ''}
                  onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })}
                  placeholder={t('dashboard.owner.replyPlaceholder')}
                />
                <Button size="sm" onClick={() => sendReply(r.id)}>{t('common.actions.send')}</Button>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

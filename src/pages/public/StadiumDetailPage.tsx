import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, Phone, Star } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { bookingService, isSlotBlocked, isSlotPast, isSlotTaken, stadiumService } from '@/services';
import { priceFor } from '@/data/mock/bookings';
import type { Booking } from '@/types';
import { Avatar, Badge, Button, Card, DemoBanner, EmptyState, Input, Label, Modal, RatingStars, SafeImage, Select, Textarea } from '@/components/common';
import { formatHour, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function StadiumDetailPage() {
  const { id } = useParams();
  const { t, lang } = useT();
  const { user } = useAuth();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const stadiums = useDb((s) => s.stadiums);
  const allPitches = useDb((s) => s.pitches);
  const allReviews = useDb((s) => s.reviews);
  // Subscribe to bookings so slot availability updates reactively
  useDb((s) => s.bookings);

  const stadium = useMemo(() => stadiums.find((s) => s.id === id), [stadiums, id]);
  const pitches = useMemo(() => allPitches.filter((p) => p.stadiumId === id && p.active), [allPitches, id]);
  const reviews = useMemo(
    () => allReviews.filter((r) => r.targetType === 'stadium' && r.targetId === id && !r.hidden),
    [allReviews, id],
  );

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [activeImage, setActiveImage] = useState(0);
  const [pitchId, setPitchId] = useState('');
  const [date, setDate] = useState(tomorrow);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [duration, setDuration] = useState(1);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  if (!stadium) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState title={t('common.states.notFound')} action={<Button asChild><Link to="/stadiums">{t('common.actions.back')}</Link></Button>} />
      </div>
    );
  }

  const activePitch = pitches.find((p) => p.id === pitchId) ?? pitches[0];

  const hours = Array.from({ length: Math.max(0, stadium.closingHour - stadium.openingHour) }, (_, i) => stadium.openingHour + i);

  const totalPrice = useMemo(() => {
    if (!activePitch || selectedHour === null) return 0;
    let sum = 0;
    for (let h = selectedHour; h < selectedHour + duration; h++) sum += priceFor(activePitch, h);
    return sum;
  }, [activePitch, selectedHour, duration]);

  const handleBook = async () => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    if (!activePitch || selectedHour === null) return;
    setBusy(true);
    const res = await bookingService.create({
      stadiumId: stadium.id,
      pitchId: activePitch.id,
      date,
      hour: selectedHour,
      duration,
      notes: notes.trim() || undefined,
    });
    setBusy(false);
    if (!res.ok) return showError(res.error);
    setConfirmedBooking(res.data);
    setSelectedHour(null);
    setNotes('');
    toast.success(t('pages.stadiums.bookingConfirmed'));
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (revComment.trim().length < 4) return;
    const res = await stadiumService.addReview(stadium.id, revRating, revComment.trim());
    if (!res.ok) return showError(res.error);
    setRevComment('');
    toast.success(t('common.states.success'));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <Link to="/stadiums" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
        <ArrowLeft className="h-4 w-4 flip-rtl" /> {t('common.actions.back')}
      </Link>

      {/* Gallery + summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-3">
            <div className="h-72 sm:h-96 rounded-3xl overflow-hidden border border-white/10">
              <SafeImage src={stadium.images[activeImage] ?? stadium.images[0]} alt={stadium.name} className="h-full w-full" />
            </div>
            {stadium.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {stadium.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      'h-16 w-24 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer',
                      activeImage === i ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100',
                    )}
                  >
                    <SafeImage src={img} alt="" className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">{stadium.name}</h1>
                <p className="text-sm text-muted flex items-center gap-2 mt-1">
                  <MapPin className="h-4 w-4 text-primary" /> {stadium.address}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-surface-2 px-3 py-2 text-sm font-bold">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span>{stadium.rating.toFixed(1)}</span>
                <span className="text-xs text-muted">({stadium.reviewsCount})</span>
              </div>
            </div>

            <p className="text-sm text-white/90 leading-relaxed">{stadium.description}</p>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-surface-2 p-3.5 flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted">{t('pages.stadiums.openingHours')}</p>
                  <p className="font-bold text-white">{formatHour(stadium.openingHour)} – {formatHour(stadium.closingHour)}</p>
                </div>
              </div>
              <div className="rounded-xl bg-surface-2 p-3.5 flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted">{t('common.labels.phone')}</p>
                  <p className="font-bold text-white">{stadium.phone}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5">{t('pages.stadiums.facilities')}</h3>
              <div className="flex flex-wrap gap-2">
                {stadium.facilities.map((f) => (
                  <Badge key={f} variant="muted">{t(`common.facilities.${f}`)}</Badge>
                ))}
              </div>
            </div>

            <p className="text-xs text-primary bg-primary/10 border border-primary/25 rounded-xl px-3.5 py-2.5">
              {t('pages.stadiums.cancellationPolicy', { hours: stadium.cancellationHours })}
            </p>
          </Card>

          {/* Pitches list */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">{t('pages.stadiums.pitches')} ({pitches.length})</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {pitches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPitchId(p.id);
                    setSelectedHour(null);
                  }}
                  className={cn(
                    'text-start rounded-xl p-4 border transition-all cursor-pointer',
                    activePitch?.id === p.id ? 'bg-primary/10 border-primary' : 'bg-surface-2 border-white/10 hover:border-white/25',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{p.name}</span>
                    <Badge variant="primary">{p.format}</Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">{t(`common.surfaces.${p.surface}`)}</p>
                  <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-white/10">
                    <span className="text-muted">{t('pages.stadiums.dayPrice')}: <strong className="text-white">{formatPrice(p.pricePerHour, lang)}</strong></span>
                    <span className="text-muted">18h+: <strong className="text-primary">{formatPrice(p.peakPricePerHour, lang)}</strong></span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Reviews */}
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">{t('pages.players.reviews')} ({reviews.length})</h2>
            <form onSubmit={handleReview} className="space-y-3 rounded-xl bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{t('pages.players.leaveReview')}</span>
                <RatingStars value={revRating} size={18} interactive onChange={setRevRating} />
              </div>
              <Textarea value={revComment} onChange={(e) => setRevComment(e.target.value)} rows={2} placeholder="..." />
              <Button size="sm" type="submit">{t('common.actions.submit')}</Button>
            </form>
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-surface-2 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={r.authorAvatar} name={r.authorName} size="xs" />
                      <span className="text-sm font-bold text-white">{r.authorName}</span>
                    </div>
                    <RatingStars value={r.rating} />
                  </div>
                  <p className="text-sm text-white/85">{r.comment}</p>
                  {r.reply && (
                    <div className="rounded-lg bg-surface-3 p-3 text-xs text-muted border-s-2 border-primary">
                      <strong className="text-primary">{stadium.name}:</strong> {r.reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sticky Booking Panel */}
        <div className="lg:sticky lg:top-20 self-start">
          <Card className="p-6 space-y-4 border-primary/30">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              {t('pages.stadiums.bookingTitle')}
            </h2>

            <DemoBanner text={t('pages.stadiums.bookingDemoNotice')} />

            <div>
              <Label>{t('pages.stadiums.selectPitch')}</Label>
              <Select
                value={activePitch?.id ?? ''}
                onChange={(e) => {
                  setPitchId(e.target.value);
                  setSelectedHour(null);
                }}
              >
                {pitches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.format} · {formatPrice(p.pricePerHour, lang)})
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('pages.stadiums.selectDate')}</Label>
                <Input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSelectedHour(null);
                  }}
                />
              </div>
              <div>
                <Label>{t('pages.stadiums.duration')}</Label>
                <Select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                  <option value={1}>1 {t('pages.stadiums.hourUnit')}</option>
                  <option value={2}>2 {t('pages.stadiums.hourUnit')}</option>
                </Select>
              </div>
            </div>

            <div>
              <Label>{t('pages.stadiums.selectSlot')}</Label>
              <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto scrollbar-thin pe-1">
                {hours.map((h) => {
                  const past = isSlotPast(date, h);
                  const blocked = activePitch ? isSlotBlocked(activePitch.id, date, h, duration) : true;
                  const taken = activePitch ? isSlotTaken(activePitch.id, date, h, duration) : true;
                  const outOfRange = h + duration > stadium.closingHour;
                  const disabled = past || blocked || taken || outOfRange;
                  const selected = selectedHour === h;
                  const slotPrice = activePitch ? priceFor(activePitch, h) : 0;
                  return (
                    <button
                      key={h}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedHour(h)}
                      className={cn(
                        'rounded-xl py-2 px-1 text-center border text-xs transition-all',
                        selected
                          ? 'bg-primary text-primary-foreground border-primary font-bold'
                          : disabled
                            ? 'bg-surface-2/40 border-white/5 text-muted/40 line-through cursor-not-allowed'
                            : 'bg-surface-2 border-white/10 text-white hover:border-primary/60 cursor-pointer',
                      )}
                    >
                      <div>{formatHour(h)}</div>
                      {!disabled && <div className="text-[10px] opacity-80">{slotPrice} TND</div>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>Notes ({t('common.labels.optional')})</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ballon, chasubles…" />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-sm text-muted">{t('common.labels.total')}</span>
              <span className="text-xl font-black text-primary">{formatPrice(totalPrice, lang)}</span>
            </div>

            <Button className="w-full" size="lg" disabled={selectedHour === null || !activePitch} loading={busy} onClick={handleBook}>
              {t('pages.stadiums.confirmBooking')}
            </Button>
          </Card>
        </div>
      </div>

      {/* Confirmation modal */}
      <Modal
        open={Boolean(confirmedBooking)}
        onOpenChange={(v) => !v && setConfirmedBooking(null)}
        title={t('pages.stadiums.bookingConfirmed')}
      >
        {confirmedBooking && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <CheckCircle2 className="h-8 w-8 shrink-0" />
              <div>
                <p className="font-bold text-white">{stadium.name}</p>
                <p className="text-xs text-muted">Ref: {confirmedBooking.reference}</p>
              </div>
            </div>
            <div className="rounded-xl bg-surface-2 p-4 text-sm space-y-1.5">
              <div className="flex justify-between"><span className="text-muted">{t('common.labels.date')}</span><strong className="text-white">{confirmedBooking.date}</strong></div>
              <div className="flex justify-between"><span className="text-muted">{t('common.labels.time')}</span><strong className="text-white">{formatHour(confirmedBooking.hour)} ({confirmedBooking.duration}h)</strong></div>
              <div className="flex justify-between"><span className="text-muted">{t('common.labels.total')}</span><strong className="text-primary">{formatPrice(confirmedBooking.totalPrice, lang)}</strong></div>
            </div>
            <DemoBanner text={t('pages.stadiums.bookingDemoNotice')} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmedBooking(null)}>{t('common.actions.close')}</Button>
              <Button asChild onClick={() => setConfirmedBooking(null)}>
                <Link to="/dashboard/bookings">{t('dashboard.nav.myBookings')}</Link>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

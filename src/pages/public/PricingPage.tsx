import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Sparkles } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { subscriptionService } from '@/services';
import type { Payment, PlanId } from '@/types';
import { Badge, Button, Card, DemoBanner, Input, Label, Modal, Select } from '@/components/common';
import { formatDate, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function PricingPage() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const plans = useDb((s) => s.plans);
  const events = useDb((s) => s.subscriptionEvents);

  const myHistory = useMemo(
    () => (user ? events.filter((e) => e.userId === user.id) : []),
    [events, user],
  );

  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);
  const [method, setMethod] = useState<Payment['method']>('card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [busy, setBusy] = useState(false);

  const handleSelectPlan = (planId: PlanId) => {
    if (!user) {
      toast.info(t('common.states.loginRequired'));
      navigate('/login');
      return;
    }
    if (user.planId === planId) return;
    setCheckoutPlan(planId);
  };

  const handleConfirm = async () => {
    if (!checkoutPlan) return;
    const digits = cardNumber.replace(/\D/g, '');
    setBusy(true);
    const res = await subscriptionService.changePlan(checkoutPlan, {
      method,
      cardLast4: digits.slice(-4),
    });
    setBusy(false);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    setCheckoutPlan(null);
  };

  const selectedPlanObj = plans.find((p) => p.id === checkoutPlan);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="primary">
          <Sparkles className="h-3.5 w-3.5" /> PlayMatch Freemium
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-white">{t('pages.pricing.title')}</h1>
        <p className="text-sm sm:text-base text-muted">{t('pages.pricing.subtitle')}</p>
      </div>

      <DemoBanner text={t('pages.pricing.demoWarning')} className="max-w-3xl mx-auto" />

      {/* Plans grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = user?.planId === plan.id;
          return (
            <Card
              key={plan.id}
              className={cn(
                'p-7 flex flex-col relative',
                plan.highlighted && 'border-primary shadow-[0_0_40px_-12px_rgba(165,240,76,0.35)]',
              )}
            >
              {plan.highlighted && (
                <Badge variant="primary" className="absolute -top-3 start-6">
                  {t('pages.pricing.popular')}
                </Badge>
              )}
              <div className="mb-6">
                <h2 className="text-xl font-black text-white">{plan.name}</h2>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-primary">
                    {plan.price === 0 ? t('common.plans.free') : formatPrice(plan.price, lang)}
                  </span>
                  {plan.price > 0 && <span className="text-sm text-muted">{t('common.labels.perMonth')}</span>}
                </div>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/90">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>{t(`pages.pricing.features.${f}`)}</span>
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <Button variant="secondary" disabled className="w-full">
                  {t('pages.pricing.currentPlan')}
                </Button>
              ) : (
                <Button
                  variant={plan.highlighted ? 'primary' : 'outline'}
                  className="w-full"
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  {user && plan.price < (plans.find((x) => x.id === user.planId)?.price ?? 0)
                    ? t('common.actions.downgrade')
                    : t('pages.pricing.choosePlan')}
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      {/* History for logged in user */}
      {user && myHistory.length > 0 && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">{t('pages.pricing.history')}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-muted text-start">
                  <th className="py-2 text-start">{t('common.labels.date')}</th>
                  <th className="py-2 text-start">Plan</th>
                  <th className="py-2 text-start">Action</th>
                  <th className="py-2 text-end">{t('common.labels.price')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {myHistory.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-3 text-muted">{formatDate(ev.createdAt, lang, 'PP')}</td>
                    <td className="py-3 font-semibold text-white">{t(`common.plans.${ev.planId}`)}</td>
                    <td className="py-3"><Badge variant="muted">{ev.action}</Badge></td>
                    <td className="py-3 text-end font-bold text-primary">{formatPrice(ev.amount, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Simulated checkout modal */}
      <Modal
        open={Boolean(checkoutPlan)}
        onOpenChange={(v) => !v && setCheckoutPlan(null)}
        title={t('pages.pricing.checkoutTitle')}
      >
        {selectedPlanObj && (
          <div className="space-y-4">
            <DemoBanner text={t('pages.pricing.demoWarning')} />
            <div className="rounded-xl bg-surface-2 p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">{selectedPlanObj.name}</p>
                <p className="text-xs text-muted">{t('common.labels.simulated')}</p>
              </div>
              <p className="text-xl font-black text-primary">{formatPrice(selectedPlanObj.price, lang)}</p>
            </div>

            {selectedPlanObj.price > 0 && (
              <>
                <div>
                  <Label>Mode de paiement (Simulé)</Label>
                  <Select value={method} onChange={(e) => setMethod(e.target.value as Payment['method'])}>
                    <option value="card">Carte bancaire (Simulée)</option>
                    <option value="d17">D17 (Simulé)</option>
                    <option value="flouci">Flouci (Simulé)</option>
                  </Select>
                </div>
                {method === 'card' && (
                  <div>
                    <Label>Numéro de carte test</Label>
                    <div className="relative">
                      <CreditCard className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      <Input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} className="ps-9" />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCheckoutPlan(null)}>{t('common.actions.cancel')}</Button>
              <Button loading={busy} onClick={handleConfirm}>{t('pages.pricing.payNow')}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

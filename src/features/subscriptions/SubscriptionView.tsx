import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { Badge, Button, Card, DemoBanner } from '@/components/common';
import { formatDate, formatPrice } from '@/utils/format';

export function SubscriptionView() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const plans = useDb((s) => s.plans);
  const events = useDb((s) => s.subscriptionEvents);

  const plan = useMemo(() => plans.find((p) => p.id === user?.planId), [plans, user]);
  const myEvents = useMemo(() => (user ? events.filter((e) => e.userId === user.id) : []), [events, user]);

  return (
    <div className="space-y-6">
      <DemoBanner text={t('pages.pricing.demoWarning')} />
      <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-primary/35">
        <div className="space-y-1">
          <Badge variant="primary">
            <Sparkles className="h-3.5 w-3.5" /> {t('pages.pricing.currentPlan')}
          </Badge>
          <h2 className="text-2xl font-black text-white mt-2">{plan?.name ?? 'Free'}</h2>
          <p className="text-sm text-muted">
            {plan && plan.price > 0 ? `${formatPrice(plan.price, lang)} ${t('common.labels.perMonth')}` : t('common.plans.free')}
            {user?.planRenewsAt && ` · ${formatDate(user.planRenewsAt, lang, 'PP')}`}
          </p>
        </div>
        <Button asChild>
          <Link to="/pricing">{t('common.actions.upgrade')}</Link>
        </Button>
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{t('pages.pricing.history')}</h3>
        {myEvents.length === 0 ? (
          <p className="text-sm text-muted">{t('common.states.empty')}</p>
        ) : (
          <div className="space-y-2.5">
            {myEvents.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between rounded-xl bg-surface-2 p-3.5 text-sm">
                <div>
                  <p className="font-bold text-white">{t(`common.plans.${ev.planId}`)} · <span className="text-xs text-muted">{ev.action}</span></p>
                  <p className="text-xs text-muted">{formatDate(ev.createdAt, lang, 'PP')}</p>
                </div>
                <span className="font-bold text-primary">{formatPrice(ev.amount, lang)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

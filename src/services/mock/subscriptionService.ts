import { db } from '@/store/db';
import type { Payment, PlanId, ServiceResult, SubscriptionEvent, SubscriptionPlan } from '@/types';
import { reference, uid } from '@/utils/cn';
import { fail, latency, logActivity, nowIso, ok, pushNotification, replaceById, requireUser } from './helpers';

export const subscriptionService = {
  /** Simulated payment & plan switch. Card ending in 0000 simulates a declined payment. */
  async changePlan(
    planId: PlanId,
    payment?: { method: Payment['method']; cardLast4?: string },
  ): Promise<ServiceResult<{ event: SubscriptionEvent; payment?: Payment }>> {
    await latency(550);
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    if (me.planId === planId) return fail('errors.samePlan');
    const plan = db.get().plans.find((p) => p.id === planId);
    if (!plan) return fail('errors.notFound');
    if (plan.price > 0 && payment?.cardLast4 === '0000') return fail('errors.paymentDeclined');

    const prevPlan = db.get().plans.find((p) => p.id === me.planId);
    const action = plan.price > (prevPlan?.price ?? 0) ? 'upgrade' : 'downgrade';
    const renewsAt = plan.price > 0 ? new Date(Date.now() + 30 * 86400000).toISOString() : undefined;

    const event: SubscriptionEvent = {
      id: uid('se'),
      userId: me.id,
      planId,
      previousPlanId: me.planId,
      action,
      amount: plan.price,
      createdAt: nowIso(),
    };

    let pay: Payment | undefined;
    if (plan.price > 0) {
      pay = {
        id: uid('pay'),
        reference: reference('SIM'),
        userId: me.id,
        amount: plan.price,
        description: `${plan.name} — ${action === 'upgrade' ? 'Upgrade' : 'Change'} (Démo)`,
        method: payment?.method ?? 'card',
        status: 'succeeded',
        simulated: true,
        createdAt: nowIso(),
      };
    }

    db.set((s) => ({
      users: replaceById(s.users, me.id, { planId, planRenewsAt: renewsAt }),
      subscriptionEvents: [event, ...s.subscriptionEvents],
      payments: pay ? [pay, ...s.payments] : s.payments,
    }));

    pushNotification(me.id, { type: 'subscription', key: 'planChanged', vars: { plan: plan.name }, link: '/pricing' });
    logActivity(me.id, 'subscription', `Plan changé vers ${plan.name} (simulé)`);
    return ok({ event, payment: pay });
  },

  async updatePlan(planId: PlanId, patch: Partial<SubscriptionPlan>): Promise<ServiceResult<SubscriptionPlan>> {
    await latency();
    const me = requireUser();
    if (!me || me.role !== 'admin') return fail('errors.forbidden');
    db.set((s) => ({ plans: replaceById(s.plans, planId, patch) }));
    return ok(db.get().plans.find((p) => p.id === planId)!);
  },
};

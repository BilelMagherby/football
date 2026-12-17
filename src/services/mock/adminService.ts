import { db } from '@/store/db';
import type { ListingStatus, PlatformSettings, ReportStatus, Role, ServiceResult } from '@/types';
import { uid } from '@/utils/cn';
import { fail, latency, nowIso, ok, pushNotification, replaceById, requireUser } from './helpers';

function requireAdmin() {
  const me = requireUser();
  return me && me.role === 'admin' ? me : null;
}

export const adminService = {
  async toggleUserActive(userId: string): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    if (admin.id === userId) return fail('errors.cannotDeleteSelf');
    db.set((s) => ({ users: replaceById(s.users, userId, (u) => ({ ...u, active: !u.active })) }));
    return ok(undefined);
  },

  async changeUserRole(userId: string, role: Role): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    if (admin.id === userId) return fail('errors.cannotDeleteSelf');
    db.set((s) => ({ users: replaceById(s.users, userId, { role }) }));
    return ok(undefined);
  },

  async setStadiumStatus(stadiumId: string, status: ListingStatus): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    const st = db.get().stadiums.find((s) => s.id === stadiumId);
    if (!st) return fail('errors.notFound');
    db.set((s) => ({ stadiums: replaceById(s.stadiums, stadiumId, { status }) }));
    if (status === 'approved' || status === 'rejected') {
      pushNotification(st.ownerId, {
        type: 'system',
        key: status === 'approved' ? 'stadiumApproved' : 'stadiumRejected',
        vars: { stadium: st.name },
        link: '/owner/dashboard/stadiums',
      });
    }
    return ok(undefined);
  },

  async setReportStatus(reportId: string, status: ReportStatus): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    db.set((s) => ({ reports: replaceById(s.reports, reportId, { status }) }));
    return ok(undefined);
  },

  async createReport(targetType: 'player' | 'match' | 'stadium' | 'team' | 'review', targetId: string, targetName: string, reason: string, details: string): Promise<ServiceResult> {
    await latency();
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({
      reports: [{ id: uid('rp'), targetType, targetId, targetName, reason, details, reporterName: me.name, status: 'open', createdAt: nowIso() }, ...s.reports],
    }));
    return ok(undefined);
  },

  async toggleReviewHidden(reviewId: string): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    db.set((s) => ({ reviews: replaceById(s.reviews, reviewId, (r) => ({ ...r, hidden: !r.hidden })) }));
    return ok(undefined);
  },

  async deleteReview(reviewId: string): Promise<ServiceResult> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    db.set((s) => ({ reviews: s.reviews.filter((r) => r.id !== reviewId) }));
    return ok(undefined);
  },

  async updatePlatformSettings(patch: Partial<PlatformSettings>): Promise<ServiceResult<PlatformSettings>> {
    await latency();
    const admin = requireAdmin();
    if (!admin) return fail('errors.forbidden');
    const next = { ...db.get().platform, ...patch };
    db.set({ platform: next });
    return ok(next);
  },
};

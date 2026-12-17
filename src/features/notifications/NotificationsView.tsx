import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { socialService } from '@/services';
import { Badge, Button, Card, EmptyState } from '@/components/common';
import { formatRelative } from '@/utils/format';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function NotificationsView() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const notifications = useDb((s) => s.notifications);

  const list = useMemo(
    () => (user ? notifications.filter((n) => n.userId === user.id) : []),
    [notifications, user],
  );

  const handleMarkAll = async () => {
    await socialService.markAllNotificationsRead();
    toast.success(t('common.states.success'));
  };

  const handleClear = async () => {
    await socialService.clearNotifications();
    toast.success(t('common.states.deleted'));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black text-white">{t('dashboard.notifications.title')}</h2>
        {list.length > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" /> {t('common.actions.markAllRead')}
            </Button>
            <Button size="sm" variant="danger" onClick={handleClear}>
              <Trash2 className="h-4 w-4" /> {t('common.actions.clearAll')}
            </Button>
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<Bell className="h-6 w-6" />} title={t('dashboard.notifications.empty')} />
      ) : (
        <div className="space-y-2.5">
          {list.map((n) => {
            const title = n.i18n ? t(n.i18n.title, n.i18n.vars) : n.title;
            const message = n.i18n ? t(n.i18n.message, n.i18n.vars) : n.message;
            return (
              <Card
                key={n.id}
                className={cn(
                  'p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors',
                  !n.read && 'border-primary/40 bg-primary/5',
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                    <p className="text-sm font-bold text-white">{title}</p>
                    <Badge variant="muted">{n.type}</Badge>
                  </div>
                  <p className="text-xs text-muted">{message}</p>
                  <p className="text-[11px] text-muted/70">{formatRelative(n.createdAt, lang)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.link && (
                    <Button size="sm" variant="outline" asChild onClick={() => socialService.markNotificationRead(n.id)}>
                      <Link to={n.link}>{t('common.actions.viewDetails')}</Link>
                    </Button>
                  )}
                  {!n.read && (
                    <Button size="sm" variant="ghost" onClick={() => socialService.markNotificationRead(n.id)}>
                      {t('common.actions.markRead')}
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

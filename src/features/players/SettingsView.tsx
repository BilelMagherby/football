import { useState } from 'react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { authService } from '@/services';
import { DEFAULT_USER_SETTINGS } from '@/data/mock/seed';
import { Button, Card, Input, Label, Switch } from '@/components/common';
import { toast } from 'sonner';

export function SettingsView() {
  const { t } = useT();
  const { user } = useAuth();
  const { showError } = useServiceFeedback();
  const allSettings = useDb((s) => s.settings);
  const current = user ? { ...DEFAULT_USER_SETTINGS, ...allSettings[user.id] } : DEFAULT_USER_SETTINGS;

  const [currPwd, setCurrPwd] = useState('');
  const [nextPwd, setNextPwd] = useState('');
  const [busy, setBusy] = useState(false);

  const toggle = async (key: keyof typeof DEFAULT_USER_SETTINGS, value: boolean) => {
    await authService.updateSettings({ [key]: value });
    toast.success(t('common.states.saved'));
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nextPwd.length < 6) return;
    setBusy(true);
    const res = await authService.changePassword(currPwd, nextPwd);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    setCurrPwd('');
    setNextPwd('');
    toast.success(t('common.states.saved'));
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">{t('dashboard.nav.settings')}</h2>
        {(
          [
            ['emailNotifications', 'Notifications par e-mail'],
            ['pushNotifications', 'Notifications push'],
            ['matchReminders', 'Rappels de matchs'],
            ['publicProfile', 'Profil visible dans l’annuaire'],
            ['showPhone', 'Afficher mon numéro de téléphone'],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
            <span className="text-sm text-white">{label}</span>
            <Switch checked={current[key]} onCheckedChange={(v) => toggle(key, v)} />
          </div>
        ))}
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold text-white">{t('common.labels.password')}</h3>
        <form onSubmit={handlePassword} className="space-y-3">
          <div>
            <Label>Mot de passe actuel</Label>
            <Input type="password" value={currPwd} onChange={(e) => setCurrPwd(e.target.value)} required />
          </div>
          <div>
            <Label>Nouveau mot de passe</Label>
            <Input type="password" value={nextPwd} onChange={(e) => setNextPwd(e.target.value)} required minLength={6} />
          </div>
          <Button type="submit" loading={busy}>{t('common.actions.save')}</Button>
        </form>
      </Card>
    </div>
  );
}

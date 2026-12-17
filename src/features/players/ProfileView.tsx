import { useState } from 'react';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useServiceFeedback } from '@/hooks/useError';
import { authService, playerService } from '@/services';
import { CITIES, POSITIONS, SKILL_LEVELS, type City, type Position, type PreferredFoot, type SkillLevel } from '@/types';
import { Avatar, Button, Card, Input, Label, Select, Switch, Textarea } from '@/components/common';
import { toast } from 'sonner';

export function ProfileView() {
  const { t } = useT();
  const { user, player } = useAuth();
  const { showError } = useServiceFeedback();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [city, setCity] = useState<City>(user?.city ?? 'Tunis');
  const [position, setPosition] = useState<Position>(player?.position ?? 'MID');
  const [level, setLevel] = useState<SkillLevel>(player?.level ?? 'intermediate');
  const [foot, setFoot] = useState<PreferredFoot>(player?.preferredFoot ?? 'right');
  const [bio, setBio] = useState(player?.bio ?? '');
  const [available, setAvailable] = useState(player?.available ?? true);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r1 = await authService.updateProfile({ name, phone, city });
    if (!r1.ok) {
      setBusy(false);
      return showError(r1.error);
    }
    if (player) {
      const r2 = await playerService.updateProfile({ name, city, position, level, preferredFoot: foot, bio, available });
      if (!r2.ok) {
        setBusy(false);
        return showError(r2.error);
      }
    }
    setBusy(false);
    toast.success(t('common.states.saved'));
  };

  return (
    <Card className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={user.avatar} name={user.name} size="lg" />
        <div>
          <h2 className="text-xl font-black text-white">{user.name}</h2>
          <p className="text-xs text-muted">{user.email} · {t(`common.roles.${user.role}`)}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>{t('common.labels.name')}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label>{t('common.labels.phone')}</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>{t('common.labels.city')}</Label>
            <Select value={city} onChange={(e) => setCity(e.target.value as City)}>
              {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
            </Select>
          </div>
          {player && (
            <div>
              <Label>{t('common.labels.position')}</Label>
              <Select value={position} onChange={(e) => setPosition(e.target.value as Position)}>
                {POSITIONS.map((p) => <option key={p} value={p}>{t(`common.positions.${p}`)}</option>)}
              </Select>
            </div>
          )}
        </div>

        {player && (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>{t('common.labels.level')}</Label>
                <Select value={level} onChange={(e) => setLevel(e.target.value as SkillLevel)}>
                  {SKILL_LEVELS.map((l) => <option key={l} value={l}>{t(`common.levels.${l}`)}</option>)}
                </Select>
              </div>
              <div>
                <Label>{t('pages.players.preferredFoot')}</Label>
                <Select value={foot} onChange={(e) => setFoot(e.target.value as PreferredFoot)}>
                  <option value="right">{t('common.feet.right')}</option>
                  <option value="left">{t('common.feet.left')}</option>
                  <option value="both">{t('common.feet.both')}</option>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
              <span className="text-sm text-white">{t('pages.players.availableOnly')}</span>
              <Switch checked={available} onCheckedChange={setAvailable} />
            </div>
            <div>
              <Label>{t('pages.players.biography')}</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
            </div>
          </>
        )}

        <Button type="submit" loading={busy}>{t('common.actions.save')}</Button>
      </form>
    </Card>
  );
}

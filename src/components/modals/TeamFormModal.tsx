import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { teamService } from '@/services';
import { CITIES, FORMATS, POSITIONS, SKILL_LEVELS, type Position, type Team } from '@/types';
import { Button, FieldError, Input, Label, Modal, Select, Switch, Textarea } from '@/components/common';
import { toast } from 'sonner';

const schema = z.object({
  name: z.string().min(3),
  shortName: z.string().min(2).max(4),
  color: z.string().min(4),
  city: z.enum(CITIES),
  level: z.enum(SKILL_LEVELS),
  format: z.enum(FORMATS),
  description: z.string().min(5),
  recruiting: z.boolean(),
});

type Values = z.infer<typeof schema> & { missingPositions: Position[] };

export function TeamFormModal({
  open,
  onOpenChange,
  team,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  team?: Team;
  onSaved?: (t: Team) => void;
}) {
  const { t } = useT();
  const { showError } = useServiceFeedback();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: team?.name ?? '',
      shortName: team?.shortName ?? '',
      color: team?.color ?? '#A5F04C',
      city: team?.city ?? 'Tunis',
      level: team?.level ?? 'intermediate',
      format: team?.format ?? '7v7',
      description: team?.description ?? '',
      recruiting: team?.recruiting ?? true,
      missingPositions: team?.missingPositions ?? ['GK'],
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: team?.name ?? '',
        shortName: team?.shortName ?? '',
        color: team?.color ?? '#A5F04C',
        city: team?.city ?? 'Tunis',
        level: team?.level ?? 'intermediate',
        format: team?.format ?? '7v7',
        description: team?.description ?? '',
        recruiting: team?.recruiting ?? true,
        missingPositions: team?.missingPositions ?? ['GK'],
      });
    }
  }, [open, team, reset]);

  const missing = watch('missingPositions') ?? [];
  const recruiting = watch('recruiting');

  const togglePos = (pos: Position) => {
    setValue('missingPositions', missing.includes(pos) ? missing.filter((p) => p !== pos) : [...missing, pos]);
  };

  const onSubmit = async (values: Values) => {
    const payload = { ...values, shortName: values.shortName.toUpperCase(), missingPositions: missing };
    const res = team ? await teamService.update(team.id, payload) : await teamService.create(payload);
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.saved'));
    onOpenChange(false);
    onSaved?.(res.data);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={team ? t('dashboard.nav.editTeam') : t('pages.teams.createTeam')}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Label>{t('common.labels.name')}</Label>
            <Input {...register('name')} placeholder="Carthage FC" />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <Label>Tag (3-4)</Label>
            <Input {...register('shortName')} placeholder="CFC" maxLength={4} />
            <FieldError message={errors.shortName?.message} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>{t('common.labels.city')}</Label>
            <Select {...register('city')}>
              {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('common.labels.format')}</Label>
            <Select {...register('format')}>
              {FORMATS.map((f) => <option key={f} value={f}>{t(`common.formats.${f}`)}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('common.labels.level')}</Label>
            <Select {...register('level')}>
              {SKILL_LEVELS.map((l) => <option key={l} value={l}>{t(`common.levels.${l}`)}</option>)}
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-3.5 py-2.5">
          <span className="text-sm font-medium text-white">{t('pages.teams.recruiting')}</span>
          <Switch checked={Boolean(recruiting)} onCheckedChange={(v) => setValue('recruiting', v)} />
        </div>

        <div>
          <Label>{t('pages.teams.missingPositions')}</Label>
          <div className="flex flex-wrap gap-2">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => togglePos(pos)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  missing.includes(pos) ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface-2 text-muted border-white/10'
                }`}
              >
                {t(`common.positions.${pos}`)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>{t('common.labels.description')}</Label>
          <Textarea {...register('description')} rows={3} />
          <FieldError message={errors.description?.message} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('common.actions.cancel')}</Button>
          <Button type="submit" loading={isSubmitting}>{team ? t('common.actions.save') : t('common.actions.create')}</Button>
        </div>
      </form>
    </Modal>
  );
}

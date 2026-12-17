import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { matchService } from '@/services';
import { FORMATS, POSITIONS, SKILL_LEVELS, type Format, type Position, type SkillLevel } from '@/types';
import { Button, FieldError, Input, Label, Modal, Select, Textarea } from '@/components/common';
import { toast } from 'sonner';

const schema = z.object({
  title: z.string().min(3),
  stadiumId: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  format: z.enum(FORMATS),
  level: z.enum(SKILL_LEVELS),
  pricePerPlayer: z.coerce.number().min(0).max(200),
  visibility: z.enum(['public', 'request']),
  description: z.string().min(5),
});

type FormValues = z.infer<typeof schema>;

const FORMAT_MAX: Record<Format, number> = { '5v5': 10, '7v7': 14, '11v11': 22 };

export function CreateMatchModal({
  open,
  onOpenChange,
  teamId,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  teamId?: string;
  onCreated?: (id: string) => void;
}) {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const stadiums = useDb((s) => s.stadiums);
  const approvedStadiums = useMemo(() => stadiums.filter((s) => s.status === 'approved'), [stadiums]);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues & { requiredPositions: Position[] }>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      title: '',
      stadiumId: approvedStadiums[0]?.id ?? '',
      date: tomorrow,
      time: '20:00',
      format: '5v5',
      level: 'intermediate',
      pricePerPlayer: 8,
      visibility: 'public',
      description: '',
      requiredPositions: ['GK', 'DEF'],
    },
  });

  const selectedPositions = watch('requiredPositions') ?? [];

  const togglePos = (pos: Position) => {
    const next = selectedPositions.includes(pos)
      ? selectedPositions.filter((p) => p !== pos)
      : [...selectedPositions, pos];
    setValue('requiredPositions', next);
  };

  const onSubmit = async (values: FormValues & { requiredPositions?: Position[] }) => {
    const iso = new Date(`${values.date}T${values.time}:00`).toISOString();
    const res = await matchService.create({
      title: values.title,
      stadiumId: values.stadiumId,
      date: iso,
      durationMin: values.format === '11v11' ? 90 : 60,
      format: values.format,
      level: values.level as SkillLevel,
      maxPlayers: FORMAT_MAX[values.format],
      requiredPositions: values.requiredPositions ?? selectedPositions,
      pricePerPlayer: Number(values.pricePerPlayer),
      visibility: values.visibility,
      description: values.description,
      teamId,
    });
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    reset();
    onOpenChange(false);
    onCreated?.(res.data.id);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={t('pages.matches.createMatch')} className="max-w-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label>{t('common.labels.name')}</Label>
          <Input {...register('title')} placeholder="Five du soir El Menzah" />
          <FieldError message={errors.title?.message} />
        </div>

        <div>
          <Label>{t('pages.matches.stadiumInfo')}</Label>
          <Select {...register('stadiumId')}>
            {approvedStadiums.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({t(`common.cities.${s.city}`)})
              </option>
            ))}
          </Select>
          <FieldError message={errors.stadiumId?.message} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>{t('common.labels.date')}</Label>
            <Input type="date" {...register('date')} />
            <FieldError message={errors.date?.message} />
          </div>
          <div>
            <Label>{t('common.labels.time')}</Label>
            <Input type="time" {...register('time')} />
            <FieldError message={errors.time?.message} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>{t('common.labels.format')}</Label>
            <Select {...register('format')}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {t(`common.formats.${f}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>{t('common.labels.level')}</Label>
            <Select {...register('level')}>
              {SKILL_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {t(`common.levels.${l}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>{t('common.labels.price')} (TND)</Label>
            <Input type="number" min={0} step={1} {...register('pricePerPlayer')} />
          </div>
        </div>

        <div>
          <Label>{t('pages.matches.requiredPositions')}</Label>
          <div className="flex flex-wrap gap-2">
            {POSITIONS.map((pos) => {
              const active = selectedPositions.includes(pos);
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => togglePos(pos)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface-2 text-muted border-white/10 hover:text-white'
                  }`}
                >
                  {t(`common.positions.${pos}`)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label>{t('common.labels.status')}</Label>
          <Select {...register('visibility')}>
            <option value="public">{t('pages.matches.publicMatch')}</option>
            <option value="request">{t('pages.matches.requestMatch')}</option>
          </Select>
        </div>

        <div>
          <Label>{t('common.labels.description')}</Label>
          <Textarea {...register('description')} rows={3} />
          <FieldError message={errors.description?.message} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {t('common.actions.create')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { dashboardPathFor } from '@/hooks/useAuth';
import { authService } from '@/services';
import { CITIES, POSITIONS } from '@/types';
import { Button, Card, DemoBanner, FieldError, Input, Label, Logo, Select } from '@/components/common';
import { toast } from 'sonner';

const schema = z
  .object({
    name: z.string().min(3),
    email: z.string().email(),
    phone: z.string().min(8),
    city: z.enum(CITIES),
    role: z.enum(['player', 'team_manager', 'stadium_owner']),
    position: z.enum(POSITIONS).optional(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Mismatch' });

type Values = z.infer<typeof schema>;

export function RegisterPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { city: 'Tunis', role: 'player', position: 'MID', phone: '+216 20 000 000' },
  });

  const role = watch('role');

  const onSubmit = async (v: Values) => {
    const res = await authService.register({
      name: v.name,
      email: v.email,
      password: v.password,
      role: v.role,
      city: v.city,
      phone: v.phone,
      position: v.position,
    });
    if (!res.ok) return showError(res.error);
    toast.success(t('common.states.success'));
    navigate(dashboardPathFor(res.data.role), { replace: true });
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 space-y-6">
      <div className="text-center space-y-3">
        <Link to="/" className="inline-block"><Logo /></Link>
        <h1 className="text-2xl font-black text-white">{t('auth.registerTitle')}</h1>
        <p className="text-sm text-muted">{t('auth.registerSub')}</p>
      </div>

      <DemoBanner text={t('auth.demoNotice')} />

      <Card className="p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>{t('common.labels.name')}</Label>
              <Input {...register('name')} placeholder="Ali Ben Salem" />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label>{t('common.labels.email')}</Label>
              <Input type="email" {...register('email')} placeholder="ali@mail.tn" />
              <FieldError message={errors.email?.message} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>{t('common.labels.phone')}</Label>
              <Input {...register('phone')} />
              <FieldError message={errors.phone?.message} />
            </div>
            <div>
              <Label>{t('common.labels.city')}</Label>
              <Select {...register('city')}>
                {CITIES.map((c) => <option key={c} value={c}>{t(`common.cities.${c}`)}</option>)}
              </Select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>{t('auth.roleLabel')}</Label>
              <Select {...register('role')}>
                <option value="player">{t('common.roles.player')}</option>
                <option value="team_manager">{t('common.roles.team_manager')}</option>
                <option value="stadium_owner">{t('common.roles.stadium_owner')}</option>
              </Select>
            </div>
            {role !== 'stadium_owner' && (
              <div>
                <Label>{t('common.labels.position')}</Label>
                <Select {...register('position')}>
                  {POSITIONS.map((p) => <option key={p} value={p}>{t(`common.positions.${p}`)}</option>)}
                </Select>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>{t('common.labels.password')}</Label>
              <Input type="password" {...register('password')} />
              <FieldError message={errors.password?.message} />
            </div>
            <div>
              <Label>{t('auth.confirmPassword')}</Label>
              <Input type="password" {...register('confirmPassword')} />
              <FieldError message={errors.confirmPassword ? t('auth.passwordMismatch') : undefined} />
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            <UserPlus className="h-4 w-4" />
            {t('common.nav.register')}
          </Button>
        </form>

        <p className="text-center text-xs text-muted">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            {t('common.nav.login')}
          </Link>
        </p>
      </Card>
    </div>
  );
}

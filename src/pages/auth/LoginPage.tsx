import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogIn, ShieldCheck } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { dashboardPathFor } from '@/hooks/useAuth';
import { authService } from '@/services';
import { DEMO_PASSWORD } from '@/data/mock/assets';
import { Button, Card, DemoBanner, FieldError, Input, Label, Logo } from '@/components/common';
import { toast } from 'sonner';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});
type Values = z.infer<typeof schema>;

const DEMO_ACCOUNTS = [
  { email: 'player@playmatch.tn', roleKey: 'player' },
  { email: 'team@playmatch.tn', roleKey: 'team_manager' },
  { email: 'owner@playmatch.tn', roleKey: 'stadium_owner' },
  { email: 'admin@playmatch.tn', roleKey: 'admin' },
] as const;

export function LoginPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const navigate = useNavigate();
  const location = useLocation();
  const [quickLoading, setQuickLoading] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'player@playmatch.tn', password: DEMO_PASSWORD },
  });

  const doLogin = async (email: string, password: string) => {
    const res = await authService.login(email, password);
    if (!res.ok) return showError(res.error);
    toast.success(`${t('common.states.success')} — ${res.data.name}`);
    const from = (location.state as { from?: string } | null)?.from;
    navigate(from || dashboardPathFor(res.data.role), { replace: true });
  };

  const onSubmit = async (v: Values) => {
    await doLogin(v.email, v.password);
  };

  const handleQuick = async (email: string) => {
    setQuickLoading(email);
    await doLogin(email, DEMO_PASSWORD);
    setQuickLoading(null);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 space-y-6">
      <div className="text-center space-y-3">
        <Link to="/" className="inline-block"><Logo /></Link>
        <h1 className="text-2xl font-black text-white">{t('auth.loginTitle')}</h1>
        <p className="text-sm text-muted">{t('auth.loginSub')}</p>
      </div>

      <DemoBanner text={t('auth.demoNotice')} />

      <Card className="p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>{t('common.labels.email')}</Label>
            <Input type="email" {...register('email')} />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="mb-0">{t('common.labels.password')}</Label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                {t('auth.forgotLink')}
              </Link>
            </div>
            <Input type="password" {...register('password')} />
            <FieldError message={errors.password?.message} />
          </div>
          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            <LogIn className="h-4 w-4" />
            {t('common.nav.login')}
          </Button>
        </form>

        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <p className="text-xs font-semibold text-muted flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {t('auth.quickAccounts')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <Button
                key={acc.email}
                type="button"
                variant="outline"
                size="sm"
                loading={quickLoading === acc.email}
                onClick={() => handleQuick(acc.email)}
                className="justify-start text-xs truncate"
              >
                {t(`common.roles.${acc.roleKey}`)}
              </Button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-muted">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">
            {t('common.nav.register')}
          </Link>
        </p>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { useServiceFeedback } from '@/hooks/useError';
import { authService } from '@/services';
import { Button, Card, DemoBanner, Input, Label, Logo } from '@/components/common';

export function ForgotPasswordPage() {
  const { t } = useT();
  const { showError } = useServiceFeedback();
  const [email, setEmail] = useState('player@playmatch.tn');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await authService.requestPasswordReset(email);
    setBusy(false);
    if (!res.ok) return showError(res.error);
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 space-y-6">
      <div className="text-center space-y-3">
        <Link to="/" className="inline-block"><Logo /></Link>
        <h1 className="text-2xl font-black text-white">{t('auth.forgotTitle')}</h1>
        <p className="text-sm text-muted">{t('auth.forgotSub')}</p>
      </div>

      <DemoBanner text={t('auth.demoNotice')} />

      <Card className="p-6 space-y-5">
        {sent ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
            <p className="text-sm text-white">{t('auth.resetSent', { email })}</p>
            <Button asChild className="w-full"><Link to="/login">{t('common.nav.login')}</Link></Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t('common.labels.email')}</Label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg" loading={busy}>
              <Mail className="h-4 w-4" />
              {t('common.actions.send')}
            </Button>
            <p className="text-center text-xs">
              <Link to="/login" className="text-primary hover:underline">{t('common.actions.back')}</Link>
            </p>
          </form>
        )}
      </Card>
    </div>
  );
}

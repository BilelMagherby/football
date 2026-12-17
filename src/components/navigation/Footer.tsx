import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Send } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { Button, Input, Logo } from '@/components/common';
import { toast } from 'sonner';

export function Footer() {
  const { t } = useT();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    toast.success(t('common.footer.newsletterSuccess'));
    setEmail('');
  };

  return (
    <footer className="border-t border-white/10 bg-surface-2/80 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-muted leading-relaxed">{t('common.footer.description')}</p>
            <div className="flex flex-col gap-1.5 text-xs text-muted">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary" /> Tunis, Tunisie
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary" /> support@playmatch.tn
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">{t('common.footer.product')}</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              <li><Link to="/matches" className="hover:text-primary transition-colors">{t('common.nav.matches')}</Link></li>
              <li><Link to="/players" className="hover:text-primary transition-colors">{t('common.nav.players')}</Link></li>
              <li><Link to="/teams" className="hover:text-primary transition-colors">{t('common.nav.teams')}</Link></li>
              <li><Link to="/stadiums" className="hover:text-primary transition-colors">{t('common.nav.stadiums')}</Link></li>
              <li><Link to="/pricing" className="hover:text-primary transition-colors">{t('common.nav.pricing')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">{t('common.footer.company')}</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              <li><Link to="/about" className="hover:text-primary transition-colors">{t('common.nav.about')}</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">{t('common.nav.contact')}</Link></li>
              <li><Link to="/login" className="hover:text-primary transition-colors">{t('common.nav.login')}</Link></li>
              <li><Link to="/register" className="hover:text-primary transition-colors">{t('common.nav.register')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-2">{t('common.footer.newsletter')}</h4>
            <p className="text-xs text-muted mb-3">{t('common.footer.newsletterHint')}</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('common.footer.newsletterPlaceholder')}
                className="h-10"
              />
              <Button type="submit" size="icon" aria-label={t('common.actions.send')}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} PlayMatch. {t('common.footer.rights')}</p>
          <p className="text-warning/90">{t('common.footer.demo')}</p>
        </div>
      </div>
    </footer>
  );
}

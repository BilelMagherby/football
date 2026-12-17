import { Link } from 'react-router-dom';
import { useT } from '@/context/LanguageContext';
import { Button } from '@/components/common';

export function NotFoundPage() {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-5">
      <p className="text-7xl font-black text-primary">404</p>
      <h1 className="text-2xl font-black text-white">{t('common.states.notFound')}</h1>
      <p className="text-sm text-muted">{t('common.states.notFoundHint')}</p>
      <Button asChild size="lg">
        <Link to="/">{t('common.states.goHome')}</Link>
      </Button>
    </div>
  );
}

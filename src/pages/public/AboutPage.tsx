import { Link } from 'react-router-dom';
import { Globe, ShieldCheck, Users } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { IMAGES } from '@/data/mock/assets';
import { Button, Card } from '@/components/common';

export function AboutPage() {
  const { t } = useT();
  const values = [
    { icon: <ShieldCheck className="h-6 w-6" />, title: t('pages.about.v1Title'), desc: t('pages.about.v1Desc') },
    { icon: <Globe className="h-6 w-6" />, title: t('pages.about.v2Title'), desc: t('pages.about.v2Desc') },
    { icon: <Users className="h-6 w-6" />, title: t('pages.about.v3Title'), desc: t('pages.about.v3Desc') },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-black text-white">{t('pages.about.title')}</h1>
        <p className="text-base text-muted mt-3">{t('pages.about.subtitle')}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 items-center">
        <img src={IMAGES.team} alt="PlayMatch Community" className="rounded-3xl border border-white/10 h-80 w-full object-cover" />
        <div className="space-y-4">
          <h2 className="text-2xl font-black text-white">{t('pages.about.missionTitle')}</h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">{t('pages.about.missionText')}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild><Link to="/matches">{t('home.quickActions.findMatch')}</Link></Button>
            <Button variant="outline" asChild><Link to="/contact">{t('common.nav.contact')}</Link></Button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-black text-white text-center mb-8">{t('pages.about.valuesTitle')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <Card key={v.title} className="p-6 space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">{v.icon}</div>
              <h3 className="text-lg font-bold text-white">{v.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{v.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Users,
  Building2,
} from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { CITIES, FORMATS } from '@/types';
import { IMAGES } from '@/data/mock/assets';
import { Avatar, Badge, Button, Card, Input, Select } from '@/components/common';
import { MatchCard } from '@/components/cards/MatchCard';
import { StadiumCard } from '@/components/cards/StadiumCard';
import { PlayerCard } from '@/components/cards/PlayerCard';
import { cn } from '@/utils/cn';

const TESTIMONIALS = [
  {
    name: 'Amine K.',
    role: 'Joueur · Tunis',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
    quote: 'Avant PlayMatch, on annulait 1 match sur 3 faute de gardien. Maintenant on complète notre 7v7 en moins de 20 minutes !',
  },
  {
    name: 'Karim T.',
    role: 'Capitaine · Lions de Carthage',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    quote: 'La gestion de notre effectif et des défis contre d’autres équipes de Tunis est devenue ultra fluide.',
  },
  {
    name: 'Sami G.',
    role: 'Propriétaire · El Menzah Arena',
    avatar: 'https://randomuser.me/api/portraits/men/46.jpg',
    quote: 'Nos créneaux de soirée sont remplis toute la semaine grâce au calendrier de réservation et aux statistiques.',
  },
];

export function HomePage() {
  const { t } = useT();
  const navigate = useNavigate();
  const matches = useDb((s) => s.matches);
  const stadiums = useDb((s) => s.stadiums);
  const players = useDb((s) => s.players);

  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [format, setFormat] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const openMatches = useMemo(
    () =>
      matches
        .filter((m) => m.status === 'open')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 6),
    [matches],
  );

  const popularStadiums = useMemo(
    () =>
      stadiums
        .filter((s) => s.status === 'approved')
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4),
    [stadiums],
  );

  const featuredPlayers = useMemo(
    () => [...players].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [players],
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (date) params.set('date', date);
    if (format) params.set('format', format);
    navigate(`/matches${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const quickActions = [
    { to: '/matches', title: t('home.quickActions.findMatch'), desc: t('home.quickActions.findMatchDesc'), icon: <Trophy className="h-6 w-6" /> },
    { to: '/stadiums', title: t('home.quickActions.reserveStadium'), desc: t('home.quickActions.reserveStadiumDesc'), icon: <Building2 className="h-6 w-6" /> },
    { to: '/players', title: t('home.quickActions.findPlayers'), desc: t('home.quickActions.findPlayersDesc'), icon: <Users className="h-6 w-6" /> },
    { to: '/teams', title: t('home.quickActions.findTeam'), desc: t('home.quickActions.findTeamDesc'), icon: <Shield className="h-6 w-6" /> },
  ];

  const steps = [
    { n: '01', title: t('home.sections.step1Title'), desc: t('home.sections.step1Desc') },
    { n: '02', title: t('home.sections.step2Title'), desc: t('home.sections.step2Desc') },
    { n: '03', title: t('home.sections.step3Title'), desc: t('home.sections.step3Desc') },
    { n: '04', title: t('home.sections.step4Title'), desc: t('home.sections.step4Desc') },
  ];

  const faqs = [1, 2, 3, 4].map((i) => ({ q: t(`home.faqItems.q${i}`), a: t(`home.faqItems.a${i}`) }));

  return (
    <div className="space-y-20 pb-10">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10">
        <img
          src={IMAGES.hero}
          alt="PlayMatch Stadium"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/75 via-background/65 to-background" />
        <div className="absolute inset-0 grid-pattern opacity-40" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl"
          >
            <Badge variant="primary" className="mb-5 px-3.5 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {t('home.hero.badge')}
            </Badge>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.06] text-white">
              {t('home.hero.title')}{' '}
              <span className="text-gradient block sm:inline">{t('home.hero.subtitle')}</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
              {t('home.hero.description')}
            </p>
          </motion.div>

          {/* Search bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onSubmit={handleSearch}
            className="mt-8 rounded-2xl glass border border-white/15 p-3 sm:p-4 shadow-2xl max-w-4xl"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <MapPin className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                <Select value={city} onChange={(e) => setCity(e.target.value)} className="ps-9" aria-label={t('common.labels.city')}>
                  <option value="">{t('home.hero.locationPlaceholder')}</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {t(`common.cities.${c}`)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="relative">
                <Calendar className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="ps-9"
                  aria-label={t('common.labels.date')}
                />
              </div>
              <div className="relative">
                <Users className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                <Select value={format} onChange={(e) => setFormat(e.target.value)} className="ps-9" aria-label={t('common.labels.format')}>
                  <option value="">{t('home.hero.playersPlaceholder')}</option>
                  {FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {t(`common.formats.${f}`)}
                    </option>
                  ))}
                </Select>
              </div>
              <Button type="submit" size="lg" className="h-11 rounded-xl w-full">
                <Search className="h-4 w-4" />
                {t('home.hero.searchBtn')}
              </Button>
            </div>
          </motion.form>

          {/* Hero stats */}
          <div className="mt-8 flex flex-wrap gap-8 text-sm">
            <div>
              <p className="text-2xl font-black text-primary">{matches.length}+</p>
              <p className="text-xs text-muted">{t('home.hero.statsMatches')}</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{players.length * 40}+</p>
              <p className="text-xs text-muted">{t('home.hero.statsPlayers')}</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{stadiums.filter((s) => s.status === 'approved').length}+</p>
              <p className="text-xs text-muted">{t('home.hero.statsStadiums')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((item) => (
            <Link key={item.to} to={item.to} className="group">
              <Card className="p-5 h-full hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 bg-surface/95">
                <div className="h-12 w-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {item.icon}
                </div>
                <h3 className="font-bold text-white text-base flex items-center justify-between">
                  {item.title}
                  <ArrowRight className="h-4 w-4 text-primary flip-rtl group-hover:translate-x-1 transition-transform" />
                </h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{item.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* OPEN MATCHES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.openMatches')}</h2>
            <p className="text-sm text-muted mt-1">{t('home.sections.openMatchesSub')}</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/matches">
              {t('common.actions.viewAll')} <ArrowRight className="h-4 w-4 flip-rtl" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {openMatches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* POPULAR STADIUMS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.popularStadiums')}</h2>
            <p className="text-sm text-muted mt-1">{t('home.sections.popularStadiumsSub')}</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/stadiums">
              {t('common.actions.viewAll')} <ArrowRight className="h-4 w-4 flip-rtl" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularStadiums.map((s) => (
            <StadiumCard key={s.id} stadium={s} />
          ))}
        </div>
      </section>

      {/* FEATURED PLAYERS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.featuredPlayers')}</h2>
            <p className="text-sm text-muted mt-1">{t('home.sections.featuredPlayersSub')}</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/players">
              {t('common.actions.viewAll')} <ArrowRight className="h-4 w-4 flip-rtl" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPlayers.map((p) => (
            <PlayerCard key={p.id} player={p} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.howItWorks')}</h2>
          <p className="text-sm text-muted mt-2">{t('home.sections.howItWorksSub')}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <Card key={s.n} className="p-6 relative overflow-hidden">
              <span className="text-4xl font-black text-primary/20">{s.n}</span>
              <h3 className="text-base font-bold text-white mt-3">{s.title}</h3>
              <p className="text-xs text-muted mt-2 leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* PREMIUM PROMO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-surface p-8 sm:p-12">
          <img
            src={IMAGES.premium}
            alt="PlayMatch Pro"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/75 to-transparent" />
          <div className="relative max-w-xl">
            <Badge variant="primary" className="mb-4">
              <Sparkles className="h-3.5 w-3.5" /> {t('home.sections.premiumBadge')}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-white">{t('home.sections.premiumTitle')}</h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">{t('home.sections.premiumDesc')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/pricing">
                  {t('home.sections.premiumCta')} <ArrowRight className="h-4 w-4 flip-rtl" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/register">{t('common.actions.getStarted')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.testimonials')}</h2>
          <p className="text-sm text-muted mt-2">{t('home.sections.testimonialsSub')}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <Card key={item.name} className="p-6 flex flex-col gap-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm text-white/90 leading-relaxed flex-1">« {item.quote} »</p>
              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <Avatar src={item.avatar} name={item.name} size="sm" />
                <div>
                  <p className="text-sm font-bold text-white">{item.name}</p>
                  <p className="text-xs text-muted">{item.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-white">{t('home.sections.faq')}</h2>
          <p className="text-sm text-muted mt-2">{t('home.sections.faqSub')}</p>
        </div>
        <div className="space-y-3">
          {faqs.map((f, idx) => (
            <Card key={f.q} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-4 p-5 text-start cursor-pointer"
              >
                <span className="font-bold text-sm sm:text-base text-white">{f.q}</span>
                <ChevronDown
                  className={cn('h-4 w-4 text-primary shrink-0 transition-transform', openFaq === idx && 'rotate-180')}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-sm text-muted leading-relaxed border-t border-white/5 pt-3">{f.a}</div>
              )}
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

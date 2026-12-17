import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Bell, Globe, LayoutDashboard, LogOut, Menu, MessageSquare, Settings, User as UserIcon, X } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { LANGUAGES } from '@/i18n/types';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services';
import { Avatar, Button, Logo } from '@/components/common';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export function Navbar() {
  const { t, lang, setLang } = useT();
  const { user, isAuthenticated, dashboardPath, unreadNotifications, unreadMessages } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/matches', label: t('common.nav.matches') },
    { to: '/players', label: t('common.nav.players') },
    { to: '/teams', label: t('common.nav.teams') },
    { to: '/stadiums', label: t('common.nav.stadiums') },
    { to: '/pricing', label: t('common.nav.pricing') },
  ];

  const handleLogout = async () => {
    await authService.logout();
    toast.success(t('common.nav.logout'));
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary/15 text-primary' : 'text-muted hover:text-white hover:bg-white/5',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Language switcher */}
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={t('common.nav.language')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-xs font-semibold text-white hover:border-primary/40 transition-colors cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>{lang.toUpperCase()}</span>
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-[140px] rounded-xl border border-white/15 bg-surface p-1.5 shadow-xl"
              >
                {LANGUAGES.map((l) => (
                  <DropdownMenu.Item
                    key={l.code}
                    onSelect={() => setLang(l.code)}
                    className={cn(
                      'flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium cursor-pointer outline-none',
                      lang === l.code ? 'bg-primary/15 text-primary' : 'text-white hover:bg-white/5',
                    )}
                  >
                    <span>{l.label}</span>
                    <span className="text-[10px] text-muted">{l.flag}</span>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          {isAuthenticated && user ? (
            <>
              <Link
                to="/dashboard/messages"
                aria-label={t('dashboard.nav.messages')}
                className="relative hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-surface-2 text-muted hover:text-white hover:border-primary/40 transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unreadMessages}
                  </span>
                )}
              </Link>
              <Link
                to="/dashboard/notifications"
                aria-label={t('dashboard.nav.notifications')}
                className="relative hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-surface-2 text-muted hover:text-white hover:border-primary/40 transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unreadNotifications}
                  </span>
                )}
              </Link>

              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-surface-2 p-1 pe-2.5 hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <Avatar src={user.avatar} name={user.name} size="xs" />
                    <span className="hidden lg:block max-w-[120px] truncate text-xs font-semibold text-white">
                      {user.name}
                    </span>
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 w-56 rounded-xl border border-white/15 bg-surface p-1.5 shadow-2xl"
                  >
                    <div className="px-3 py-2 border-b border-white/10 mb-1">
                      <p className="text-sm font-bold text-white truncate">{user.name}</p>
                      <p className="text-xs text-primary">{t(`common.roles.${user.role}`)}</p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => navigate(dashboardPath)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white hover:bg-white/5 cursor-pointer outline-none"
                    >
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                      {t('common.nav.dashboard')}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/dashboard/profile')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white hover:bg-white/5 cursor-pointer outline-none"
                    >
                      <UserIcon className="h-4 w-4 text-muted" />
                      {t('common.nav.myProfile')}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/dashboard/settings')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white hover:bg-white/5 cursor-pointer outline-none"
                    >
                      <Settings className="h-4 w-4 text-muted" />
                      {t('common.nav.settings')}
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-white/10" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 cursor-pointer outline-none"
                    >
                      <LogOut className="h-4 w-4" />
                      {t('common.nav.logout')}
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">{t('common.nav.login')}</Link>
              </Button>
              <Button variant="primary" size="sm" asChild>
                <Link to="/register">{t('common.nav.register')}</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={t('common.nav.menu')}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-surface-2 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-surface px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'block rounded-xl px-3.5 py-2.5 text-sm font-medium',
                  isActive ? 'bg-primary/15 text-primary' : 'text-white/90 hover:bg-white/5',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Button variant="primary" asChild onClick={() => setMobileOpen(false)}>
                  <Link to={dashboardPath}>{t('common.nav.dashboard')}</Link>
                </Button>
                <Button variant="outline" onClick={handleLogout}>
                  {t('common.nav.logout')}
                </Button>
              </>
            ) : (
              <>
                <Button variant="primary" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/register">{t('common.nav.register')}</Link>
                </Button>
                <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/login">{t('common.nav.login')}</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

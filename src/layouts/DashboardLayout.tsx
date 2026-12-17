import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Home, Globe } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { LANGUAGES } from '@/i18n/types';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services';
import { Avatar, Badge, Logo } from '@/components/common';
import { cn } from '@/utils/cn';
import { toast } from 'sonner';

export interface SidebarItem {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  end?: boolean;
}

export function DashboardLayout({
  title,
  items,
}: {
  title: string;
  items: SidebarItem[];
}) {
  const { t, lang, setLang } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await authService.logout();
    toast.success(t('common.nav.logout'));
    navigate('/');
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/10">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="lg:hidden text-muted hover:text-white cursor-pointer">
          <X className="h-5 w-5" />
        </button>
      </div>

      {user && (
        <div className="px-4 py-4 border-b border-white/10 flex items-center gap-3">
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge variant="primary" className="text-[10px] px-2 py-0">
                {t(`common.roles.${user.role}`)}
              </Badge>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted hover:text-white hover:bg-white/5',
              )
            }
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-primary">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted hover:text-white hover:bg-white/5"
        >
          <Home className="h-4 w-4" />
          {t('common.nav.home')}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          {t('common.nav.logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-e border-white/10 bg-surface-2/80 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[82vw] bg-surface-2 border-e border-white/10 h-full shadow-2xl">{navContent}</div>
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-white/10 bg-background/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="lg:hidden h-9 w-9 rounded-xl border border-white/10 bg-surface-2 flex items-center justify-center text-white cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-white truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-white/10 bg-surface-2 p-0.5">
              <Globe className="h-3.5 w-3.5 text-primary mx-2 hidden sm:block" />
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={cn(
                    'rounded-lg px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer',
                    lang === l.code ? 'bg-primary text-primary-foreground' : 'text-muted hover:text-white',
                  )}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

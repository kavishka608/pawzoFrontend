import { NavLink, Link } from 'react-router-dom';
import { X, ShieldCheck, ArrowLeftRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/components/ui/cn';
import { Logo } from './Logo';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { notificationService } from '@/services/communityService';

function NavItems({ sections, onNavigate, collapsed }) {
  const { isVerified } = useAuth();
  const { data: unread } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.unreadCount,
    enabled: isVerified,
    refetchInterval: 60_000,
  });

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {sections.map((sec) => (
        <div key={sec.section}>
          {!collapsed && <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{sec.section}</p>}
          <ul className="space-y-0.5">
            {sec.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                      collapsed && 'justify-center',
                      isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600')} />
                      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {!collapsed && item.badge === 'notifications' && unread > 0 && (
                        <span className="rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{unread > 99 ? '99+' : unread}</span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({ sections, mode = 'user' }) {
  const { isAdmin } = useAuth();
  const { sidebarCollapsed, mobileNavOpen, setMobileNavOpen } = useTheme();

  const switcher = isAdmin && (
    <div className="border-t border-slate-100 p-3">
      <Link
        to={mode === 'admin' ? '/dashboard' : '/admin'}
        onClick={() => setMobileNavOpen(false)}
        className={cn(
          'flex items-center gap-3 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800',
          sidebarCollapsed && 'lg:justify-center',
        )}
      >
        {mode === 'admin' ? <ArrowLeftRight className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
        <span className={cn(sidebarCollapsed && 'lg:hidden')}>{mode === 'admin' ? 'Back to app' : 'Admin console'}</span>
      </Link>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white transition-[width] duration-200 lg:flex',
          sidebarCollapsed ? 'w-[76px]' : 'w-64',
        )}
      >
        <div className={cn('flex h-16 items-center border-b border-slate-100 px-5', sidebarCollapsed && 'justify-center px-0')}>
          <Logo to={mode === 'admin' ? '/admin' : '/dashboard'} compact={sidebarCollapsed} />
        </div>
        <NavItems sections={sections} collapsed={sidebarCollapsed} />
        {switcher}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-900/40" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative flex h-full w-72 max-w-[85vw] animate-pop-in flex-col bg-white shadow-lift">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <Logo to={mode === 'admin' ? '/admin' : '/dashboard'} />
              <button onClick={() => setMobileNavOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavItems sections={sections} onNavigate={() => setMobileNavOpen(false)} />
            {switcher}
          </aside>
        </div>
      )}
    </>
  );
}

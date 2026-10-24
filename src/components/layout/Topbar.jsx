import { Link, useNavigate } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen, Bell, LogOut, UserCog, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Avatar, Dropdown, Badge } from '@/components/ui';
import { notificationService } from '@/services/communityService';

export function Topbar({ mode = 'user' }) {
  const { user, logout, isAdmin, isVerified } = useAuth();
  const { toggleSidebar, sidebarCollapsed, setMobileNavOpen } = useTheme();
  const navigate = useNavigate();

  const { data: unread = 0 } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.unreadCount,
    enabled: isVerified,
    refetchInterval: 60_000,
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur sm:px-6">
      <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>
      <button className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block" onClick={toggleSidebar} aria-label="Toggle sidebar">
        {sidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </button>
      {mode === 'admin' && <Badge tone="violet">Admin console</Badge>}
      <div className="flex-1" />

      <Link to="/notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>

      <Dropdown
        trigger={
          <button className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 hover:bg-slate-100">
            <Avatar src={user?.avatar} name={user?.name} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block max-w-[10rem] truncate text-sm font-semibold text-slate-800">{user?.name}</span>
              <span className="block max-w-[10rem] truncate text-xs text-slate-500">{user?.email}</span>
            </span>
          </button>
        }
        items={[
          { label: 'Dashboard', icon: LayoutDashboard, onClick: () => navigate('/dashboard') },
          { label: 'Profile & security', icon: UserCog, onClick: () => navigate('/profile') },
          { label: 'Admin console', icon: ShieldCheck, onClick: () => navigate('/admin'), hidden: !isAdmin },
          { divider: true },
          {
            label: 'Sign out',
            icon: LogOut,
            danger: true,
            onClick: async () => {
              await logout();
              navigate('/login');
            },
          },
        ]}
      />
    </header>
  );
}

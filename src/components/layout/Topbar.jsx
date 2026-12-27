
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  LogOut,
  UserCog,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';

import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

import {
  Avatar,
  Dropdown,
  Badge,
} from '@/components/ui';

import { notificationService } from '@/services/communityService';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Topbar({ mode = 'user' }) {
  const { t } = useTranslation();
  const { user, logout, isAdmin, isVerified } = useAuth();

  const {
    toggleSidebar,
    sidebarCollapsed,
    setMobileNavOpen,
  } = useTheme();

  const navigate = useNavigate();

  const { data: unread = 0 } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.unreadCount,
    enabled: isVerified,
    refetchInterval: 60_000,
  });

  return (
    <header
      className="
        sticky top-0 z-30
        flex h-[72px] items-center gap-3
        border-b border-[#ECEAF5]
        bg-white/95
        px-4 backdrop-blur-xl
        sm:px-6 lg:px-8
        shadow-[0_2px_15px_rgba(52,38,110,0.025)]
      "
    >

      {/* ===================================== */}
      {/* MOBILE MENU BUTTON */}
      {/* ===================================== */}

      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label={t('common.openMenu')}
        className="
          flex h-10 w-10 items-center justify-center
          rounded-xl
          text-[#7A8297]
          transition-all duration-200
          hover:bg-[#F1ECFF]
          hover:text-[#6746DF]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#7655EB]
          lg:hidden
        "
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* ===================================== */}
      {/* DESKTOP SIDEBAR TOGGLE */}
      {/* ===================================== */}

      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        aria-pressed={sidebarCollapsed}
        className="
          hidden h-10 w-10 items-center justify-center
          rounded-xl
          text-[#7A8297]
          transition-all duration-200
          hover:bg-[#F1ECFF]
          hover:text-[#6746DF]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#7655EB]
          lg:flex
        "
      >
        {sidebarCollapsed ? (
          <PanelLeftOpen className="h-5 w-5" strokeWidth={1.9} />
        ) : (
          <PanelLeftClose className="h-5 w-5" strokeWidth={1.9} />
        )}
      </button>

      {/* ===================================== */}
      {/* ADMIN BADGE */}
      {/* ===================================== */}

      {mode === 'admin' && (
        <Badge tone="violet">
          {t('common.adminConsole')}
        </Badge>
      )}

      <div className="flex-1" />
      <LanguageSwitcher />

      {/* ===================================== */}
      {/* NOTIFICATIONS */}
      {/* ===================================== */}

      <Link
        to="/notifications"
        aria-label={t('nav.notifications')}
        className="
          group relative
          flex h-10 w-10
          items-center justify-center
          rounded-xl
          text-[#707B91]
          transition-all duration-200
          hover:bg-[#F3EFFF]
          hover:text-[#6545E1]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#7655EB]
        "
      >
        <Bell
          className="
            h-[21px] w-[21px]
            transition-transform duration-200
            group-hover:rotate-[-10deg]
          "
          strokeWidth={1.9}
        />

        {/* Existing unread count */}
        {unread > 0 && (
          <span
            className="
              absolute -right-0.5 -top-0.5
              grid h-[18px] min-w-[18px]
              place-items-center
              rounded-full
              bg-gradient-to-br
              from-[#FF5B79] to-[#F43F5E]
              px-1
              text-[10px] font-bold
              text-white
              ring-[3px] ring-white
              shadow-sm
            "
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>

      {/* ===================================== */}
      {/* PROFILE DROPDOWN */}
      {/* ===================================== */}

      <Dropdown
        trigger={
          <button
            type="button"
            className="
              group flex items-center gap-3
              rounded-[14px]
              border border-transparent
              py-1.5 pl-1.5 pr-3
              transition-all duration-200
              hover:border-[#EEE8FF]
              hover:bg-[#F8F5FF]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#7655EB]
            "
          >

            {/* Existing avatar */}
            <span
              className="
                flex shrink-0 items-center
                justify-center rounded-full
                ring-2 ring-[#F0EBFF]
                transition-all duration-200
                group-hover:ring-[#D9CCFF]
              "
            >
              <Avatar
                src={user?.avatar}
                name={user?.name}
                size="sm"
              />
            </span>

            {/* Existing user name and email */}
            <span className="hidden min-w-0 text-left sm:block">

              <span
                className="
                  block max-w-[12rem]
                  truncate text-[13px]
                  font-bold leading-5
                  text-[#1D2340]
                "
              >
                {user?.name}
              </span>

              <span
                className="
                  block max-w-[12rem]
                  truncate text-[11px]
                  leading-4 text-[#8A93A6]
                "
              >
                {user?.email}
              </span>

            </span>

          </button>
        }

        items={[
          {
            label: t('nav.dashboard'),
            icon: LayoutDashboard,
            onClick: () => navigate('/dashboard'),
          },
          {
            label: t('nav.profileSecurity'),
            icon: UserCog,
            onClick: () => navigate('/profile'),
          },
          {
            label: t('common.adminConsole'),
            icon: ShieldCheck,
            onClick: () => navigate('/admin'),
            hidden: !isAdmin,
          },
          {
            divider: true,
          },
          {
            label: t('common.signOut'),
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

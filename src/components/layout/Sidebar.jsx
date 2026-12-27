
import { NavLink, Link } from 'react-router-dom';
import {
  X,
  ShieldCheck,
  ArrowLeftRight,
  PawPrint,
} from 'lucide-react';

import { useQuery } from '@tanstack/react-query';
import { cn } from '@/components/ui/cn';
import { Logo } from './Logo';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { notificationService } from '@/services/communityService';
import { useTranslation } from 'react-i18next';

// ==========================================
// SIDEBAR NAVIGATION ITEMS
// ==========================================

function NavItems({ sections, onNavigate, collapsed }) {
  const { t } = useTranslation();
  const { isVerified } = useAuth();

  const { data: unread } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.unreadCount,
    enabled: isVerified,
    refetchInterval: 60_000,
  });

  return (
    <nav
      aria-label={t('nav.mainNavigation')}
      className="space-y-0 px-3 py-5"
    >
      {sections.map((sec, sectionIndex) => (
        <div
          key={sec.section}
          className={cn(
            'pb-5',
            sectionIndex > 0 &&
              'border-t border-[#F0EDF8] pt-5'
          )}
        >
          {/* Section heading */}
          {!collapsed && (
            <p
              className="
                mb-3 px-3
                text-[11px] font-extrabold
                uppercase tracking-[0.15em]
                text-[#9199AA]
              "
            >
              {t(sec.section)}
            </p>
          )}

          {/* Navigation links */}
          <ul className="space-y-1">
            {sec.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  title={collapsed ? t(item.label) : undefined}
                  className={({ isActive }) =>
                    cn(
                      `
                        group relative flex min-h-[43px]
                        items-center gap-3 overflow-hidden
                        rounded-[13px] px-3 py-2.5
                        text-[14px] font-medium
                        transition-all duration-200 ease-out
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#7655EB]
                        focus-visible:ring-offset-2
                      `,
                      collapsed && 'justify-center',
                      isActive
                        ? `
                          bg-gradient-to-r
                          from-[#EAE5FF]
                          via-[#F0EBFF]
                          to-[#EAE5FF]
                          font-semibold text-[#5435CE]
                        `
                        : `
                          text-[#536078]
                          hover:bg-[#F6F3FF]
                          hover:text-[#5839D7]
                        `
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Icon */}
                      <item.icon
                        className={cn(
                          `
                            h-[19px] w-[19px] shrink-0
                            transition-transform duration-200
                            group-hover:scale-110
                          `,
                          isActive
                            ? 'text-[#6242E8]'
                            : 'text-[#929CAF] group-hover:text-[#6242E8]'
                        )}
                        strokeWidth={isActive ? 2.2 : 1.9}
                      />

                      {/* Label */}
                      {!collapsed && (
                        <span className="flex-1 truncate">
                          {t(item.label)}
                        </span>
                      )}

                      {/* Notification badge */}
                      {!collapsed &&
                        item.badge === 'notifications' &&
                        unread > 0 && (
                          <span
                            className="
                              flex min-w-[20px]
                              items-center justify-center
                              rounded-full bg-[#6845E9]
                              px-1.5 py-0.5
                              text-[10px] font-bold text-white
                            "
                          >
                            {unread > 99 ? '99+' : unread}
                          </span>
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

// ==========================================
// SIDEBAR PROMOTIONAL CARD
// ==========================================

function SidebarPromo() {
  return (
    <div className="mx-4 mb-5">
      <div
        className="
          relative h-[244px] overflow-hidden
          rounded-[25px]
          border border-[#E7D9FF]
          bg-gradient-to-br
          from-[#E6E2FF]
          via-[#EEDFFF]
          to-[#DCC5FF]
          p-5
          shadow-[0_5px_18px_rgba(110,75,180,0.08)]
        "
      >
        {/* Decorative shapes */}
        <div
          className="
            pointer-events-none absolute
            -bottom-12 -left-12
            h-40 w-40 rounded-full
            bg-white/25
          "
        />

        <div
          className="
            pointer-events-none absolute
            -right-10 -top-10
            h-28 w-28 rounded-full
            bg-white/15
          "
        />

        {/* Paw icon */}
        <PawPrint
          aria-hidden="true"
          className="
            relative z-10 mb-3
            h-9 w-9 text-[#7958DF]
          "
        />

        {/* Heading */}
        <h3
          className="
            relative z-10
            text-[21px] font-extrabold
            leading-[1.12]
            tracking-tight text-[#171342]
          "
        >
          Care better
          <br />
          with Pawzo
        </h3>

        {/* Description */}
        <p
          className="
            relative z-10 mt-2
            max-w-[145px]
            text-[12px] leading-4
            text-[#37345D]
          "
        >
          All your pet needs
          <br />
          in one place.
        </p>

        {/* Cat image */}
        <img
          src="/images/sidebar/pawzo-sidebar-cat.png"
          alt="Cute cat"
          loading="lazy"
          className="
            pointer-events-none absolute
            -bottom-2 -right-2 z-10
            h-[125px] w-[150px]
            object-contain object-bottom
          "
        />
      </div>
    </div>
  );
}

// ==========================================
// MAIN SIDEBAR COMPONENT
// ==========================================

export function Sidebar({
  sections,
  mode = 'user',
}) {
  const { isAdmin } = useAuth();

  const {
    sidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
  } = useTheme();

  // ========================================
  // ADMIN / USER SWITCHER
  // ========================================

  const renderSwitcher = (collapsed = false) =>
    isAdmin ? (
      <div className="shrink-0 border-t border-[#F0EDF8] p-3">
        <Link
          to={mode === 'admin' ? '/dashboard' : '/admin'}
          onClick={() => setMobileNavOpen(false)}
          title={
            collapsed
              ? mode === 'admin'
                ? 'Back to app'
                : 'Admin console'
              : undefined
          }
          className={cn(
            `
              group flex items-center gap-3
              rounded-[14px]
              bg-gradient-to-r
              from-[#29204F] to-[#3B2B6F]
              px-3 py-3
              text-sm font-semibold text-white
              shadow-[0_5px_14px_rgba(56,41,110,0.12)]
              transition-all duration-200
              hover:from-[#3B2B6F]
              hover:to-[#6242E8]
              hover:shadow-lg
            `,
            collapsed && 'justify-center'
          )}
        >
          {mode === 'admin' ? (
            <ArrowLeftRight className="h-[18px] w-[18px] shrink-0" />
          ) : (
            <ShieldCheck className="h-[18px] w-[18px] shrink-0" />
          )}

          {!collapsed && (
            <span>
              {mode === 'admin'
                ? 'Back to app'
                : 'Admin console'}
            </span>
          )}
        </Link>
      </div>
    ) : null;

  return (
    <>
      {/* ==================================== */}
      {/* DESKTOP SIDEBAR */}
      {/* ==================================== */}

      <aside
        className={cn(
          `
            sticky top-0 hidden h-screen
            shrink-0 flex-col
            border-r border-[#ECEAF4]
            bg-white
            transition-[width] duration-300
            ease-in-out lg:flex
          `,
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {/* Fixed logo */}
        <div
          className={cn(
            `
              flex h-[72px] shrink-0
              items-center border-b
              border-[#F2F0F8] px-5
            `,
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <Logo
            to={mode === 'admin' ? '/admin' : '/dashboard'}
            compact={sidebarCollapsed}
          />
        </div>

        {/* ==================================== */}
        {/* SCROLLABLE DESKTOP SIDEBAR CONTENT */}
        {/* ==================================== */}

        <div
          className="
            min-h-0 flex-1 overflow-y-auto
            [scrollbar-width:thin]
            [scrollbar-color:#DDD6F3_transparent]
          "
        >
          {/* Navigation items */}
          <NavItems
            sections={sections}
            collapsed={sidebarCollapsed}
          />

          {/* Promo appears after navigation */}
          {mode === 'user' && !sidebarCollapsed && (
            <SidebarPromo />
          )}
        </div>

        {/* Admin switcher */}
        {renderSwitcher(sidebarCollapsed)}
      </aside>

      {/* ==================================== */}
      {/* MOBILE SIDEBAR */}
      {/* ==================================== */}

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="
              absolute inset-0
              animate-fade-in
              bg-[#191633]/50
              backdrop-blur-[3px]
            "
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />

          {/* Mobile drawer */}
          <aside
            className="
              relative flex h-full w-72
              max-w-[85vw] flex-col
              animate-pop-in
              border-r border-[#EDE9F7]
              bg-white
              shadow-[12px_0_40px_rgba(30,20,65,0.15)]
            "
          >
            {/* Fixed logo */}
            <div
              className="
                flex h-[72px] shrink-0
                items-center justify-between
                border-b border-[#F0EDF8]
                px-5
              "
            >
              <Logo
                to={mode === 'admin' ? '/admin' : '/dashboard'}
              />

              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="
                  flex h-9 w-9
                  items-center justify-center
                  rounded-xl bg-[#F7F4FF]
                  text-[#7655AE]
                  transition-all duration-200
                  hover:bg-[#EDE6FF]
                  hover:text-[#6242E8]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#6242E8]
                "
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* ==================================== */}
            {/* SCROLLABLE MOBILE SIDEBAR CONTENT */}
            {/* ==================================== */}

            <div
              className="
                min-h-0 flex-1 overflow-y-auto
                [scrollbar-width:thin]
                [scrollbar-color:#DDD6F3_transparent]
              "
            >
              {/* Navigation items */}
              <NavItems
                sections={sections}
                collapsed={false}
                onNavigate={() => setMobileNavOpen(false)}
              />

              {/* Promo appears at the end */}
              {mode === 'user' && (
                <SidebarPromo />
              )}
            </div>

            {/* Admin switcher */}
            {renderSwitcher(false)}
          </aside>
        </div>
      )}
    </>
  );
}

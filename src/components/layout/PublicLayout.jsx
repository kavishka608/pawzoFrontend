
import { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { Menu, X, PawPrint } from 'lucide-react';

import { Logo } from './Logo';
import { Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { ChatWidget } from '@/components/shared/ChatWidget';
import { cn } from '@/components/ui/cn';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

// Existing navigation links — unchanged
const links = [
  { to: '/marketplace/products', key: 'nav.products' },
  { to: '/marketplace/pet-sales', key: 'nav.petsForSale' },
  { to: '/services', key: 'nav.services' },
  { to: '/lost-pets', key: 'nav.lostFound' },
];

/**
 * Pawzo Public Layout
 * Premium UI redesign by Veroa
 */
export function PublicLayout() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9FF]">

      {/* ===================================== */}
      {/* PREMIUM PUBLIC HEADER */}
      {/* ===================================== */}

      <header
        className="
          sticky top-0 z-30
          border-b border-[#ECE8F6]
          bg-white/95
          shadow-[0_3px_20px_rgba(58,40,116,0.04)]
          backdrop-blur-xl
        "
      >
        <div
          className="
            mx-auto flex h-[76px]
            max-w-7xl items-center gap-6
            px-4 sm:px-6 lg:px-8
          "
        >
          {/* Existing Pawzo Logo */}
          <div className="shrink-0">
            <Logo />
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label={t('nav.mainNavigation')}
            className="
              hidden flex-1 items-center
              justify-center gap-1
              min-[1400px]:flex min-[1400px]:gap-2
            "
          >
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    `
                      group relative
                      rounded-xl px-3 py-2.5
                      text-[13px] font-semibold
                      transition-all duration-200
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#7655EB]
                    `,

                    isActive
                      ? `
                        bg-[#F0EBFF]
                        text-[#6542DB]
                      `
                      : `
                        text-[#596277]
                        hover:bg-[#F7F4FF]
                        hover:text-[#6242E8]
                      `
                  )
                }
              >
                {t(l.key)}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Buttons */}
          <div className="ml-auto hidden shrink-0 items-center gap-2 min-[1400px]:flex">
            <LanguageSwitcher />

            {isAuthenticated ? (
              <Button
                as={Link}
                to="/dashboard"
                className="
                  rounded-xl
                  shadow-[0_5px_15px_rgba(98,66,232,0.18)]
                  transition-all duration-200
                  hover:-translate-y-0.5
                  hover:shadow-[0_8px_20px_rgba(98,66,232,0.24)]
                "
              >
                {t('common.openDashboard')}
              </Button>
            ) : (
              <>
                <Button
                  as={Link}
                  to="/login"
                  variant="ghost"
                  className="
                    rounded-xl
                    text-[#4F5870]
                    hover:bg-[#F4F0FF]
                    hover:text-[#6242E8]
                  "
                >
                  {t('common.signIn')}
                </Button>

                <Button
                  as={Link}
                  to="/register"
                  className="
                    rounded-xl
                    shadow-[0_5px_15px_rgba(98,66,232,0.18)]
                    transition-all duration-200
                    hover:-translate-y-0.5
                    hover:shadow-[0_8px_20px_rgba(98,66,232,0.24)]
                  "
                >
                  {t('common.createAccount')}
                </Button>
              </>
            )}

          </div>

          <LanguageSwitcher compact className="ml-auto shrink-0 min-[1400px]:hidden" />

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl
              text-[#6242E8]
              transition-all duration-200
              hover:bg-[#F0EBFF]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#7655EB]
              min-[1400px]:hidden
            "
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

        </div>

        {/* ===================================== */}
        {/* MOBILE NAVIGATION */}
        {/* ===================================== */}

        {open && (
          <div
            className="
              border-t border-[#F0ECF8]
              bg-white px-4 pb-5 pt-3
              shadow-[0_12px_24px_rgba(53,34,109,0.08)]
              min-[1400px]:hidden
            "
          >
            <nav
              aria-label={t('nav.mainNavigation')}
              className="space-y-1"
            >
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      `
                        flex min-h-[44px] items-center
                        rounded-xl px-4 py-3
                        text-sm font-semibold
                        transition-all duration-200
                      `,
                      isActive
                        ? 'bg-[#F0EBFF] text-[#6242E8]'
                        : 'text-[#596277] hover:bg-[#F7F4FF]'
                    )
                  }
                >
                  {t(l.key)}
                </NavLink>
              ))}
            </nav>

            {/* Existing Mobile Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2">

              {isAuthenticated ? (
                <Button
                  as={Link}
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="col-span-2 rounded-xl"
                >
                  {t('common.openDashboard')}
                </Button>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="secondary"
                    className="rounded-xl"
                  >
                    {t('common.signIn')}
                  </Button>

                  <Button
                    as={Link}
                    to="/register"
                    className="rounded-xl"
                  >
                    {t('common.signUp')}
                  </Button>
                </>
              )}

            </div>
          </div>
        )}

      </header>

      {/* ===================================== */}
      {/* PUBLIC PAGE CONTENT */}
      {/* ===================================== */}

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      {/* ===================================== */}
      {/* PREMIUM FOOTER */}
      {/* ===================================== */}

      <footer
        className="
          relative overflow-hidden
          border-t border-[#ECE8F6]
          bg-white
        "
      >
        {/* Soft decorative accents */}
        <div
          className="
            pointer-events-none absolute
            -left-20 -bottom-24
            h-48 w-48 rounded-full
            bg-[#F1EBFF]/60 blur-3xl
          "
        />

        <PawPrint
          aria-hidden="true"
          className="
            pointer-events-none absolute
            right-[8%] top-5
            h-10 w-10 rotate-[-18deg]
            text-[#E8DFFF]/50
          "
        />

        <div
          className="
            relative mx-auto flex max-w-7xl
            flex-col items-center
            justify-between gap-4
            px-4 py-8 text-sm
            sm:flex-row sm:px-6
            lg:px-8
          "
        >
          {/* Existing Footer Logo */}
          <Logo />

          {/* Existing Footer Text */}
          <p className="text-center text-[13px] text-[#8C93A5]">
            © {new Date().getFullYear()} Pawzo. Care for every paw.
          </p>

        </div>
      </footer>

      {/* Existing Chat Widget */}
      <ChatWidget />

    </div>
  );
}

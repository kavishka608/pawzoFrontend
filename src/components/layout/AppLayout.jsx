
import { Outlet, Link, useLocation } from 'react-router-dom';
import { MailWarning } from 'lucide-react';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { userNav, adminNav } from './navigation';

import { useAuth } from '@/context/AuthContext';
import { ChatWidget } from '@/components/shared/ChatWidget';

/**
 * Pawzo authenticated application layout.
 * Dashboard visual redesign by Veroa.
 *
 * Existing authentication, routes and components preserved.
 */
export function AppLayout({ mode = 'user' }) {
  const { isVerified, user } = useAuth();
  const location = useLocation();

  // Apply the premium dashboard styling only to user dashboard.
  const isUserDashboard =
    mode === 'user' &&
    location.pathname.replace(/\/+$/, '') === '/dashboard';

  return (
    <div
      className={`
        flex min-h-screen
        ${isUserDashboard
          ? 'bg-[#F8F7FF]'
          : 'bg-canvas'
        }
      `}
    >

      {/* Existing sidebar */}
      <Sidebar
        sections={mode === 'admin' ? adminNav : userNav}
        mode={mode}
      />

      <div className="flex min-w-0 flex-1 flex-col">

        {/* Existing top navigation */}
        <Topbar mode={mode} />

        {/* Existing email verification warning */}
        {!isVerified && (
          <div className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-6">

            <MailWarning className="h-4 w-4 shrink-0" />

            <span>
              Your email isn&apos;t verified yet — most community features are locked.
            </span>

            <Link
              to={`/verify-email?email=${encodeURIComponent(user?.email || '')}`}
              className="font-semibold underline underline-offset-2"
            >
              Verify now
            </Link>

          </div>
        )}

        {/* Main content */}
        <main
          className={`
            mx-auto w-full flex-1
            ${
              isUserDashboard
                ? 'max-w-[1600px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8'
                : 'max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8'
            }
          `}
        >
          <Outlet />
        </main>

      </div>

      {/* Existing chatbot */}
      {mode !== 'admin' && <ChatWidget />}

    </div>
  );
}

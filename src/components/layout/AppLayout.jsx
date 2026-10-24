import { Outlet, Link } from 'react-router-dom';
import { MailWarning } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { userNav, adminNav } from './navigation';
import { useAuth } from '@/context/AuthContext';
import { ChatWidget } from '@/components/shared/ChatWidget';

/** Authenticated shell: sidebar + top bar + routed content. */
export function AppLayout({ mode = 'user' }) {
  const { isVerified, user } = useAuth();
  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar sections={mode === 'admin' ? adminNav : userNav} mode={mode} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar mode={mode} />
        {!isVerified && (
          <div className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-6">
            <MailWarning className="h-4 w-4" />
            Your email isn&apos;t verified yet — most community features are locked.
            <Link to={`/verify-email?email=${encodeURIComponent(user?.email || '')}`} className="font-semibold underline underline-offset-2">
              Verify now
            </Link>
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
      {mode !== 'admin' && <ChatWidget />}
    </div>
  );
}

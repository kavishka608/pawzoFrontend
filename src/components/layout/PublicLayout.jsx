import { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { ChatWidget } from '@/components/shared/ChatWidget';
import { cn } from '@/components/ui/cn';

const links = [
  { to: '/marketplace/products', label: 'Products' },
  { to: '/marketplace/pet-sales', label: 'Pets for sale' },
  { to: '/services', label: 'Pet services' },
  { to: '/lost-pets', label: 'Lost & found' },
];

/** Top-nav shell for guests and public browsing pages. */
export function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn('rounded-lg px-3 py-2 text-sm font-semibold transition', isActive ? 'text-primary-700' : 'text-slate-600 hover:text-slate-900')
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Button as={Link} to="/dashboard">
                Open dashboard
              </Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="ghost">
                  Sign in
                </Button>
                <Button as={Link} to="/register">
                  Create account
                </Button>
              </>
            )}
          </div>
          <button className="ml-auto rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {isAuthenticated ? (
                <Button as={Link} to="/dashboard" className="col-span-2">
                  Open dashboard
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="secondary">
                    Sign in
                  </Button>
                  <Button as={Link} to="/register">
                    Sign up
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <p>© {new Date().getFullYear()} Pawzo. Care for every paw.</p>
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
}

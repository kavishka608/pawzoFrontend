import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/ui';
import { ShieldAlert } from 'lucide-react';
import { EmptyState, Button } from '@/components/ui';
import { Link } from 'react-router-dom';

/** Requires a signed-in user; otherwise redirects to /login?next=… */
export function ProtectedRoute() {
  const { isAuthenticated, booting } = useAuth();
  const location = useLocation();
  if (booting) return <PageLoader label="Checking your session…" />;
  if (!isAuthenticated) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  return <Outlet />;
}

/** Requires role === "admin". */
export function AdminRoute() {
  const { isAuthenticated, isAdmin, booting } = useAuth();
  const location = useLocation();
  if (booting) return <PageLoader label="Checking permissions…" />;
  if (!isAuthenticated) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <EmptyState
          icon={ShieldAlert}
          title="Admins only"
          description="Your account does not have access to the admin console."
          action={
            <Button as={Link} to="/dashboard">
              Go to dashboard
            </Button>
          }
        />
      </div>
    );
  }
  return <Outlet />;
}

/** Keeps signed-in users away from login/register screens. */
export function GuestRoute() {
  const { isAuthenticated, booting, isAdmin } = useAuth();
  if (booting) return <PageLoader />;
  if (isAuthenticated) return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}

/**
 * Guards modules that the backend locks behind email verification
 * (EnsureLostPetAccess / EnsurePetRentalAccess middleware).
 */
export function VerifiedGate({ children }) {
  const { isVerified, user } = useAuth();
  if (isVerified) return children;
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Verify your email to continue"
      description="This feature requires a verified email address."
      action={
        <Button as={Link} to={`/verify-email?email=${encodeURIComponent(user?.email || '')}`}>
          Verify email
        </Button>
      }
    />
  );
}

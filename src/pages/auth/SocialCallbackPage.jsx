import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Spinner, Alert, Button } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';

/**
 * Configure GOOGLE_REDIRECT_URL / FACEBOOK_REDIRECT_URL on the backend to
 * point at  <frontend>/auth/{provider}/callback . This page forwards the
 * provider's `code` + `state` to the API and stores the returned token.
 */
export default function SocialCallbackPage() {
  const { provider } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { startSession } = useAuth();
  const [error, setError] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!['google', 'facebook'].includes(provider)) {
      setError('Unknown sign-in provider.');
      return;
    }
    authService
      .socialCallback(provider, search)
      .then((res) => {
        startSession(res.token, res.user);
        navigate(res.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      })
      .catch((err) => setError(getErrorMessage(err, 'Social sign-in failed. Please try again.')));
  }, [provider, search, navigate, startSession]);

  return error ? (
    <div className="space-y-5">
      <Alert tone="error" title="Sign-in failed">
        {error}
      </Alert>
      <Button as={Link} to="/login" className="w-full">
        Back to sign in
      </Button>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-3 py-16 text-sm text-slate-500">
      <Spinner className="h-8 w-8" />
      Completing {provider} sign-in…
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { AuthHeading } from './AuthHeading';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      toast.success(res.message || 'If the account exists, a reset code has been sent.');
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
        <KeyRound className="h-7 w-7" />
      </div>
      <AuthHeading title="Forgot your password?" subtitle="Enter your email and we'll send you a 6-digit reset code." />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Email" type="email" icon={Mail} value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} placeholder="you@example.com" />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Send reset code
        </Button>
      </form>
      <p className="mt-8 text-center text-sm">
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Back to sign in
        </Link>
      </p>
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { AuthHeading } from './AuthHeading';
import { useTranslation } from 'react-i18next';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('auth.emailInvalid'));
      return;
    }
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      toast.success(res.message || t('auth.forgotSent'));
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
      <AuthHeading title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')} />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label={t('auth.email')} type="email" icon={Mail} value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} placeholder="you@example.com" />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('auth.sendReset')}
        </Button>
      </form>
      <p className="mt-8 text-center text-sm">
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          {t('auth.backSignIn')}
        </Link>
      </p>
    </>
  );
}

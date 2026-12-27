import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input, Alert } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { getErrorMessage } from '@/services/apiClient';
import { AuthHeading } from './AuthHeading';
import { SocialButtons } from './SocialButtons';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation();
  const fields = [
    { name: 'email', label: t('auth.email'), type: 'email', required: true },
    { name: 'password', label: t('auth.password'), required: true },
  ];
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const form = useForm({ email: params.get('email') || '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.validate(fields)) return;
    setLoading(true);
    try {
      const user = await login(form.values);
      toast.success(t('auth.loginWelcome', { name: user.name.split(' ')[0] }));
      const next = params.get('next');
      navigate(next && next.startsWith('/') ? next : user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      const data = err?.response?.data;
      if (data?.email_not_verified) {
        toast('Please verify your email first — we can resend the code.', { icon: '✉️' });
        navigate(`/verify-email?email=${encodeURIComponent(form.values.email)}`);
        return;
      }
      if (err?.response?.status === 422) form.setServerErrors(err);
      else setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeading title={t('auth.welcomeBack')} subtitle={t('auth.loginSubtitle')} />
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label={t('auth.email')} type="email" icon={Mail} autoComplete="email" placeholder="you@example.com" {...form.bind('email')} />
        <div className="relative">
          <Input
            label={t('auth.password')}
            type={showPw ? 'text' : 'password'}
            icon={Lock}
            autoComplete="current-password"
            placeholder="••••••••"
            {...form.bind('password')}
            inputClassName="pr-10"
          />
          <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600" aria-label="Toggle password visibility">
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
            {t('auth.forgotPassword')}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('common.signIn')}
        </Button>
      </form>
      <SocialButtons />
      <p className="mt-8 text-center text-sm text-slate-500">
        {t('auth.newToPawzo')}{' '}
        <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
          {t('auth.createAccount')}
        </Link>
      </p>
    </>
  );
}

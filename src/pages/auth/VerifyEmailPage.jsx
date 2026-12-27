import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage, getFieldErrors } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { AuthHeading } from './AuthHeading';
import { OtpInput } from './OtpInput';
import { useTranslation } from 'react-i18next';

export default function VerifyEmailPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { startSession } = useAuth();
  const [email, setEmail] = useState(params.get('email') || '');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = t('auth.emailInvalid');
    if (!/^\d{6}$/.test(code)) errs.code = t('auth.codeInvalid');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const res = await authService.verifyEmail({ email, code });
      startSession(res.token, res.user);
      toast.success(t('auth.emailVerified'));
      navigate(res.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      const fe = getFieldErrors(err);
      setErrors(Object.keys(fe).length ? fe : { code: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!email) {
      setErrors({ email: t('auth.emailFirst') });
      return;
    }
    try {
      const res = await authService.resendOtp(email);
      toast.success(res.message || t('auth.newCodeSent'));
      setCooldown(60);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary-600">
        <MailCheck className="h-7 w-7" />
      </div>
      <AuthHeading title={t('auth.verifyTitle')} subtitle={t('auth.verifySubtitle')} />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">{t('auth.verificationCode')}</p>
          <OtpInput value={code} onChange={setCode} error={errors.code} />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('auth.verifyContinue')}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Didn&apos;t get it?{' '}
        <button onClick={resend} disabled={cooldown > 0} className="font-semibold text-primary-600 hover:text-primary-700 disabled:text-slate-400">
          {cooldown > 0 ? t('auth.resendIn', { seconds: cooldown }) : t('auth.resendCode')}
        </button>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link to="/login" className="font-medium text-slate-500 hover:text-slate-700">
          {t('auth.backSignIn')}
        </Link>
      </p>
    </>
  );
}

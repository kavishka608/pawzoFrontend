import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Input, Alert } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useForm } from '@/hooks/useForm';
import { AuthHeading } from './AuthHeading';
import { OtpInput } from './OtpInput';
import { useTranslation } from 'react-i18next';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const fields = [
    { name: 'email', label: t('auth.email'), type: 'email', required: true },
    { name: 'code', label: t('auth.code'), required: true, pattern: /^\d{6}$/, patternMessage: t('auth.codeInvalid') },
    { name: 'password', label: t('auth.newPassword'), required: true, minLength: 8, validate: (v) => (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v) ? t('auth.passwordRule') : undefined) },
    { name: 'password_confirmation', label: t('auth.confirmPassword'), required: true, match: 'password', matchMessage: t('auth.passwordMismatch') },
  ];
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const form = useForm({ email: params.get('email') || '', code: '', password: '', password_confirmation: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.validate(fields)) return;
    setLoading(true);
    try {
      const res = await authService.resetPassword(form.values);
      toast.success(res.message || t('auth.passwordReset'));
      navigate(`/login?email=${encodeURIComponent(form.values.email)}`);
    } catch (err) {
      if (err?.response?.status === 422) form.setServerErrors(err);
      else setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeading title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')} />
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label={t('auth.email')} type="email" {...form.bind('email')} />
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">{t('auth.resetCode')}</p>
          <OtpInput value={form.values.code} onChange={(v) => form.setValue('code', v)} error={form.errors.code} />
        </div>
        <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" hint={t('auth.minPassword')} {...form.bind('password')} />
        <Input label={t('auth.confirmPassword')} type="password" autoComplete="new-password" {...form.bind('password_confirmation')} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('auth.resetPassword')}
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

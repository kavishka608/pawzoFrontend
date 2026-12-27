import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Alert } from '@/components/ui';
import { SchemaForm } from '@/components/forms/SchemaForm';
import { useForm } from '@/hooks/useForm';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { AuthHeading } from './AuthHeading';
import { SocialButtons } from './SocialButtons';
import { useTranslation } from 'react-i18next';

export default function RegisterPage() {
  const { t } = useTranslation();
  const passwordRule = (v) => (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v) ? t('auth.passwordRule') : undefined);
  const fields = [
    { name: 'name', label: t('auth.fullName'), required: true, maxLength: 255, autoComplete: 'name', span: 2 },
    { name: 'email', label: t('auth.email'), type: 'email', required: true, maxLength: 255, autoComplete: 'email' },
    { name: 'phone', label: t('auth.phoneOptional'), type: 'tel', maxLength: 20, autoComplete: 'tel' },
    { name: 'password', label: t('auth.password'), type: 'password', required: true, minLength: 8, validate: passwordRule, hint: t('auth.minPassword'), autoComplete: 'new-password' },
    { name: 'password_confirmation', label: t('auth.confirmPassword'), type: 'password', required: true, match: 'password', matchMessage: t('auth.passwordMismatch'), autoComplete: 'new-password' },
  ];
  const navigate = useNavigate();
  const form = useForm({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.validate(fields)) return;
    setLoading(true);
    try {
      const res = await authService.register({ ...form.values, phone: form.values.phone || null });
      toast.success(t('auth.registered'));
      navigate(`/verify-email?email=${encodeURIComponent(res.email || form.values.email)}`);
    } catch (err) {
      if (err?.response?.status === 422) form.setServerErrors(err);
      else setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeading title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')} />
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <form onSubmit={submit} noValidate className="space-y-5">
        <SchemaForm fields={fields} values={form.values} errors={form.errors} setValue={form.setValue} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          {t('common.createAccount')}
        </Button>
      </form>
      <SocialButtons />
      <p className="mt-8 text-center text-sm text-slate-500">
        {t('auth.alreadyAccount')}{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          {t('common.signIn')}
        </Link>
      </p>
    </>
  );
}

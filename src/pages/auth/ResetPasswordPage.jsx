import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Input, Alert } from '@/components/ui';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useForm } from '@/hooks/useForm';
import { AuthHeading } from './AuthHeading';
import { OtpInput } from './OtpInput';

const fields = [
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'code', label: 'Code', required: true, pattern: /^\d{6}$/, patternMessage: 'Enter the 6-digit code.' },
  {
    name: 'password',
    label: 'New password',
    required: true,
    minLength: 8,
    validate: (v) => (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v) ? 'Password must contain letters and numbers.' : undefined),
  },
  { name: 'password_confirmation', label: 'Confirm password', required: true, match: 'password', matchMessage: 'Passwords do not match.' },
];

export default function ResetPasswordPage() {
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
      toast.success(res.message || 'Password reset. Please sign in.');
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
      <AuthHeading title="Set a new password" subtitle="Enter the code from your email and choose a new password." />
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Email" type="email" {...form.bind('email')} />
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Reset code</p>
          <OtpInput value={form.values.code} onChange={(v) => form.setValue('code', v)} error={form.errors.code} />
        </div>
        <Input label="New password" type="password" autoComplete="new-password" hint="Min 8 characters, letters and numbers." {...form.bind('password')} />
        <Input label="Confirm password" type="password" autoComplete="new-password" {...form.bind('password_confirmation')} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Reset password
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

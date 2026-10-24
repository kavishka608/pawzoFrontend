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

const passwordRule = (v) => (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v) ? 'Password must contain letters and numbers.' : undefined);

const fields = [
  { name: 'name', label: 'Full name', required: true, maxLength: 255, autoComplete: 'name', span: 2 },
  { name: 'email', label: 'Email', type: 'email', required: true, maxLength: 255, autoComplete: 'email' },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', maxLength: 20, autoComplete: 'tel' },
  { name: 'password', label: 'Password', type: 'password', required: true, minLength: 8, validate: passwordRule, hint: 'Min 8 characters, letters and numbers.', autoComplete: 'new-password' },
  { name: 'password_confirmation', label: 'Confirm password', type: 'password', required: true, match: 'password', matchMessage: 'Passwords do not match.', autoComplete: 'new-password' },
];

export default function RegisterPage() {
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
      toast.success('Account created! Check your email for a 6-digit code.');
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
      <AuthHeading title="Create your account" subtitle="It takes less than a minute. We'll email you a verification code." />
      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <form onSubmit={submit} noValidate className="space-y-5">
        <SchemaForm fields={fields} values={form.values} errors={form.errors} setValue={form.setValue} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Create account
        </Button>
      </form>
      <SocialButtons />
      <p className="mt-8 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
          Sign in
        </Link>
      </p>
    </>
  );
}

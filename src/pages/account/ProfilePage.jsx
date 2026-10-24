import { useRef, useState } from 'react';
import { Camera, Trash2, Save, KeyRound, ShieldCheck, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, CardHeader, Button, Input, Avatar, Badge, Alert } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useForm } from '@/hooks/useForm';
import { formatDate } from '@/utils/format';

const pwFields = [
  { name: 'current_password', label: 'Current password', required: true },
  {
    name: 'password',
    label: 'New password',
    required: true,
    minLength: 8,
    validate: (v, all) =>
      !/[A-Za-z]/.test(v) || !/[0-9]/.test(v) ? 'Password must contain letters and numbers.' : v === all.current_password ? 'New password must be different.' : undefined,
  },
  { name: 'password_confirmation', label: 'Confirm password', required: true, match: 'password', matchMessage: 'Passwords do not match.' },
];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const profile = useForm({ name: user?.name || '', phone: user?.phone || '' });
  const pw = useForm({ current_password: '', password: '', password_confirmation: '' });
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const fileRef = useRef(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!profile.validate([{ name: 'name', label: 'Name', required: true, maxLength: 255 }, { name: 'phone', label: 'Phone', maxLength: 20 }])) return;
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name: profile.values.name, phone: profile.values.phone || null });
      updateUser(res.user);
      toast.success('Profile updated.');
    } catch (err) {
      profile.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (!pw.validate(pwFields)) return;
    setChanging(true);
    try {
      const res = await authService.changePassword(pw.values);
      toast.success(res.message || 'Password changed.');
      pw.reset({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      if (err?.response?.status === 422 && err.response.data?.errors) pw.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setChanging(false);
    }
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar must be 2 MB or smaller.');
      return;
    }
    setAvatarBusy(true);
    try {
      const res = await authService.uploadAvatar(file);
      updateUser(res.user);
      toast.success('Avatar updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  const removeAvatar = async () => {
    setAvatarBusy(true);
    try {
      const res = await authService.removeAvatar();
      updateUser(res.user);
      toast.success('Avatar removed.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile & security" description="Manage your personal details, photo and password." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center text-center">
          <div className="relative">
            <Avatar src={user?.avatar} name={user?.name} size="xl" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={avatarBusy}
              className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full bg-primary-600 text-white shadow-lg ring-4 ring-white hover:bg-primary-700"
              aria-label="Change avatar"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => uploadAvatar(e.target.files?.[0])} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-slate-500">{user?.email}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Badge tone={user?.role === 'admin' ? 'violet' : 'primary'}>{user?.role === 'admin' ? 'Admin' : 'Member'}</Badge>
            {user?.email_verified_at ? <Badge tone="green">Email verified</Badge> : <Badge tone="amber">Not verified</Badge>}
          </div>
          <p className="mt-4 text-xs text-slate-400">Member since {formatDate(user?.created_at)}</p>
          {user?.avatar && (
            <Button size="sm" variant="danger-ghost" icon={Trash2} className="mt-4" loading={avatarBusy} onClick={removeAvatar}>
              Remove photo
            </Button>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Personal details" icon={ShieldCheck} />
            <form onSubmit={saveProfile} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" {...profile.bind('name')} />
                <Input label="Phone" type="tel" icon={Phone} {...profile.bind('phone')} />
              </div>
              <Input label="Email" icon={Mail} value={user?.email || ''} disabled hint="Email can't be changed." />
              <div className="flex justify-end">
                <Button type="submit" icon={Save} loading={saving}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>
          <Card>
            <CardHeader title="Change password" icon={KeyRound} description="Other devices will be signed out." />
            {(user?.google_id || user?.facebook_id) && (
              <Alert tone="info" className="mb-4">
                You signed up with social login — use “Forgot password” on the sign-in page to set a password first.
              </Alert>
            )}
            <form onSubmit={changePassword} className="grid gap-4 sm:grid-cols-3" noValidate>
              <Input label="Current password" type="password" autoComplete="current-password" {...pw.bind('current_password')} />
              <Input label="New password" type="password" autoComplete="new-password" {...pw.bind('password')} />
              <Input label="Confirm" type="password" autoComplete="new-password" {...pw.bind('password_confirmation')} />
              <div className="flex justify-end sm:col-span-3">
                <Button type="submit" loading={changing}>
                  Update password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}

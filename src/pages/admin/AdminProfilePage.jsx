import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { KeyRound, LogOut, Save, Activity, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, CardHeader, Button, Input, Avatar, ConfirmDialog, Badge, Skeleton } from '@/components/ui';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { formatDate, timeAgo, titleCase } from '@/utils/format';

export default function AdminProfilePage() {
  const { user, updateUser, clearSession } = useAuth();
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ['admin', 'profile'], queryFn: adminService.profile });
  const { data: activity, isLoading: actLoading } = useQuery({ queryKey: ['admin', 'profile', 'activity'], queryFn: adminService.activity });
  const profile = useForm({ name: user?.name || '', phone: user?.phone || '' });
  const pw = useForm({ current_password: '', new_password: '', new_password_confirmation: '' });
  const [busy, setBusy] = useState('');
  const [confirmAll, setConfirmAll] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!profile.validate([{ name: 'name', label: 'Name', required: true, maxLength: 255 }])) return;
    setBusy('profile');
    try {
      const res = await adminService.updateProfile({ name: profile.values.name, phone: profile.values.phone || null });
      if (res.user) updateUser(res.user);
      toast.success(res.message || 'Profile updated.');
    } catch (err) {
      profile.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const change = async (e) => {
    e.preventDefault();
    const ok = pw.validate([
      { name: 'current_password', label: 'Current password', required: true },
      { name: 'new_password', label: 'New password', required: true, minLength: 8 },
      { name: 'new_password_confirmation', label: 'Confirmation', required: true, match: 'new_password', matchMessage: 'Passwords do not match.' },
    ]);
    if (!ok) return;
    setBusy('pw');
    try {
      const res = await adminService.changePassword(pw.values);
      toast.success(res.message || 'Password changed.');
      pw.reset({ current_password: '', new_password: '', new_password_confirmation: '' });
    } catch (err) {
      pw.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const logoutAll = async () => {
    setBusy('all');
    try {
      await adminService.logoutAll();
      clearSession();
      toast.success('Signed out of every device.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy('');
    }
  };

  return (
    <>
      <PageHeader title="Admin profile" description="Your account, password and recent moderation activity." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="text-center">
          <Avatar src={user?.avatar} name={user?.name} size="xl" className="mx-auto" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-slate-500">{user?.email}</p>
          <Badge tone="violet" className="mt-3">
            <ShieldCheck className="h-3.5 w-3.5" /> Administrator
          </Badge>
          {data?.stats && (
            <dl className="mt-6 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Active sessions</dt>
                <dd className="text-lg font-bold text-slate-900">{data.stats.total_tokens}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Joined</dt>
                <dd className="text-sm font-semibold text-slate-900">{formatDate(data.stats.joined_at)}</dd>
              </div>
            </dl>
          )}
          <Button variant="danger-ghost" icon={LogOut} className="mt-6 w-full" onClick={() => setConfirmAll(true)}>
            Sign out all devices
          </Button>
        </Card>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Details" />
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2" noValidate>
              <Input label="Name" {...profile.bind('name')} />
              <Input label="Phone" {...profile.bind('phone')} />
              <div className="flex justify-end sm:col-span-2">
                <Button type="submit" icon={Save} loading={busy === 'profile'}>
                  Save
                </Button>
              </div>
            </form>
          </Card>
          <Card>
            <CardHeader title="Change password" icon={KeyRound} />
            <form onSubmit={change} className="grid gap-4 sm:grid-cols-3" noValidate>
              <Input label="Current" type="password" {...pw.bind('current_password')} />
              <Input label="New" type="password" hint="Min 8 characters" {...pw.bind('new_password')} />
              <Input label="Confirm" type="password" {...pw.bind('new_password_confirmation')} />
              <div className="flex justify-end sm:col-span-3">
                <Button type="submit" loading={busy === 'pw'}>
                  Update password
                </Button>
              </div>
            </form>
          </Card>
          <Card>
            <CardHeader title="Recent activity" icon={Activity} />
            {actLoading ? (
              <Skeleton className="h-32" />
            ) : !activity?.activity?.length ? (
              <p className="text-sm text-slate-500">No recorded activity yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {activity.activity.map((a, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="flex items-center gap-2">
                      <Badge tone="gray">{titleCase(a.type)}</Badge>
                      <span className="text-slate-700">{a.label}</span>
                    </span>
                    <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      <ConfirmDialog
        open={confirmAll}
        onClose={() => setConfirmAll(false)}
        onConfirm={logoutAll}
        loading={busy === 'all'}
        title="Sign out everywhere?"
        message="All of your tokens are revoked, including this session."
        confirmLabel="Sign out all"
      />
    </>
  );
}

import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Users, Eye, UserX, UserCheck, Trash2 } from 'lucide-react';
import { PageHeader, DataTable, Avatar, Badge, StatusBadge, Button, ConfirmDialog, Modal, Spinner, Checkbox, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

export default function AdminUsersPage() {
  const [filters, setFilters, reset] = useFilters({ status: '', with_trashed: false });
  const [viewing, setViewing] = useState(null);
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'users', filters],
    queryFn: () => adminService.users({ ...filters, with_trashed: filters.with_trashed ? 1 : undefined }),
    placeholderData: keepPreviousData,
  });
  const p = normalizePage(data?.users);

  const status = useApiMutation(({ user, active }) => adminService.setUserStatus(user.id, active), { invalidate: [['admin', 'users']], onSuccess: () => setAction(null) });
  const del = useApiMutation(({ user }) => adminService.deleteUser(user.id), { invalidate: [['admin', 'users']], onSuccess: () => setAction(null) });

  return (
    <>
      <PageHeader title="Users" description="Search members, review activity and deactivate suspicious accounts." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey="search"
            searchPlaceholder="Search name or email…"
            filters={[{ name: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] }]}
            extra={<Checkbox label="Include deleted" checked={filters.with_trashed} onChange={(e) => setFilters({ with_trashed: e.target.checked })} className="items-center whitespace-nowrap" />}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={Users} title="No users match" />}
        columns={[
          {
            key: 'name',
            header: 'User',
            render: (u) => (
              <div className="flex items-center gap-3">
                <Avatar src={u.avatar} name={u.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                </div>
              </div>
            ),
          },
          { key: 'role', header: 'Role', render: (u) => <Badge tone={u.role === 'admin' ? 'violet' : 'gray'}>{titleCase(u.role)}</Badge> },
          {
            key: 'status',
            header: 'Status',
            render: (u) => (u.deleted_at ? <StatusBadge status="removed" label="Deleted" /> : <StatusBadge status={u.is_active ? 'active' : 'inactive'} />),
          },
          { key: 'verified', header: 'Verified', hideOnMobile: true, render: (u) => (u.email_verified_at ? <Badge tone="green">Yes</Badge> : <Badge tone="amber">No</Badge>) },
          { key: 'created_at', header: 'Joined', hideOnMobile: true, render: (u) => formatDate(u.created_at) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (u) => (
              <div className="flex justify-end gap-1">
                <Button size="icon" variant="ghost" onClick={() => setViewing(u)} aria-label="View">
                  <Eye className="h-4 w-4" />
                </Button>
                {!u.deleted_at && u.role !== 'admin' && (
                  <>
                    <Button size="icon" variant="ghost" onClick={() => setAction({ type: 'status', user: u, active: !u.is_active })} aria-label={u.is_active ? 'Deactivate' : 'Activate'}>
                      {u.is_active ? <UserX className="h-4 w-4 text-amber-600" /> : <UserCheck className="h-4 w-4 text-emerald-600" />}
                    </Button>
                    <Button size="icon" variant="danger-ghost" onClick={() => setAction({ type: 'delete', user: u })} aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />
      <UserDetailModal user={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'status' && action.active ? 'primary' : 'danger'}
        title={action?.type === 'delete' ? `Delete ${action?.user.name}?` : action?.active ? `Activate ${action?.user.name}?` : `Deactivate ${action?.user.name}?`}
        message={action?.type === 'delete' ? 'The account is soft-deleted and can no longer sign in.' : action?.active ? 'The user will be able to sign in again.' : 'The user will be blocked from signing in and using the API.'}
        confirmLabel={action?.type === 'delete' ? 'Delete user' : action?.active ? 'Activate' : 'Deactivate'}
        loading={status.isPending || del.isPending}
        onConfirm={() => (action.type === 'delete' ? del.mutate(action) : status.mutate(action))}
      />
    </>
  );
}

function UserDetailModal({ user, onClose }) {
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'users', user?.id, 'activity'], queryFn: () => adminService.userActivity(user.id), enabled: Boolean(user) });
  return (
    <Modal open={Boolean(user)} onClose={onClose} title={user?.name} description={user?.email} size="lg">
      {isLoading || !data ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(data.summary || {}).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-3 text-center">
                <p className="text-xl font-bold text-slate-900">{v}</p>
                <p className="text-xs text-slate-500">{titleCase(k)}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Recent pets</p>
              <ul className="space-y-1.5 text-sm">
                {data.recent?.pets?.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span>
                      {p.name} <span className="text-slate-400">· {titleCase(p.type)}</span>
                    </span>
                    {p.deleted_at && <Badge tone="red">Removed</Badge>}
                  </li>
                ))}
                {!data.recent?.pets?.length && <li className="text-slate-400">None</li>}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Recent reminders</p>
              <ul className="space-y-1.5 text-sm">
                {data.recent?.reminders?.map((r) => (
                  <li key={r.id} className="flex justify-between gap-2">
                    <span className="truncate">{r.title}</span>
                    <span className="shrink-0 text-xs text-slate-400">{formatDate(r.due_date)}</span>
                  </li>
                ))}
                {!data.recent?.reminders?.length && <li className="text-slate-400">None</li>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Check, X, Ban, ExternalLink } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, EmptyState } from '@/components/ui';
import { getErrorMessage, storageUrl } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatDate, formatMoney, normalizePage } from '@/utils/format';
import { ApprovalTabs } from './ApprovalQueue';

/** Shared approval queue for marketplace products and pet-sale listings. */
export function ListingApprovalPage({
  title,
  description,
  icon,
  queryKey,
  list,
  stats,
  approve,
  reject,
  remove,
  nameOf,
  extraColumns = [],
  publicPath,
}) {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null); // { type, r }

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', queryKey, status, page],
    queryFn: () => list({ status, page }),
    placeholderData: keepPreviousData,
  });

  const { data: st } = useQuery({
    queryKey: ['admin', queryKey, 'stats'],
    queryFn: stats,
  });

  const p = normalizePage(data);

  const opts = {
    invalidate: [['admin', queryKey], ['admin', 'dashboard']],
    onSuccess: () => setAction(null),
  };

  const approveM = useApiMutation((r) => approve(r.id), opts);
  const rejectM = useApiMutation(({ r, reason }) => reject(r.id, reason), opts);
  const removeM = useApiMutation(({ r, reason }) => remove(r.id, reason), opts);

  const state = (r) =>
    r.is_approved && r.is_active
      ? 'approved'
      : !r.is_active
        ? 'removed'
        : r.rejection_reason
          ? 'rejected'
          : 'pending';

  return (
    <>
      <PageHeader title={title} description={description} />

      <div className="mb-4">
        <ApprovalTabs
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          stats={st}
          options={['pending', 'approved', 'all']}
        />
      </div>

      <DataTable
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={icon} title="Queue is empty" />}
        columns={[
          {
            key: 'name',
            header: 'Listing',
            render: (r) => (
              <div className="flex items-center gap-3">
                {r.photos?.[0] ? (
                  <img src={storageUrl(r.photos[0])} alt="" className="h-10 w-10 rounded-lg object-cover" />
                ) : (
                  <span className="h-10 w-10 rounded-lg bg-slate-100" />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-900">{nameOf(r)}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {r.user?.name} · {r.user?.email}
                  </span>
                </span>
              </div>
            ),
          },
          ...extraColumns,
          { key: 'price', header: 'Price', render: (r) => formatMoney(r.price) },
          { key: 'created_at', header: 'Submitted', hideOnMobile: true, render: (r) => formatDate(r.created_at) },
          {
            key: 'state',
            header: 'State',
            render: (r) => (
              <div>
                <StatusBadge status={state(r)} />
                {r.rejection_reason && (
                  <p className="mt-1 max-w-[14rem] truncate text-xs text-rose-600" title={r.rejection_reason}>
                    {r.rejection_reason}
                  </p>
                )}
              </div>
            ),
          },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-1.5">
                <Button as={Link} to={`${publicPath}/${r.id}`} size="icon" variant="ghost" aria-label="Open">
                  <ExternalLink className="h-4 w-4" />
                </Button>

                {!r.is_approved && r.is_active && (
                  <>
                    <Button size="xs" variant="success" icon={Check} onClick={() => setAction({ type: 'approve', r })}>
                      Approve
                    </Button>
                    <Button size="xs" variant="danger-ghost" icon={X} onClick={() => setAction({ type: 'reject', r })}>
                      Reject
                    </Button>
                  </>
                )}

                {r.is_approved && r.is_active && (
                  <Button size="xs" variant="danger-ghost" icon={Ban} onClick={() => setAction({ type: 'remove', r })}>
                    Remove
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'approve' ? 'primary' : 'danger'}
        title={
          action?.type === 'approve'
            ? `Approve "${action ? nameOf(action.r) : ''}"?`
            : action?.type === 'reject'
              ? `Reject "${action ? nameOf(action.r) : ''}"?`
              : `Remove "${action ? nameOf(action.r) : ''}"?`
        }
        message={
          action?.type === 'approve'
            ? 'This listing will become visible to buyers.'
            : 'This listing will be hidden from buyers.'
        }
        reasonLabel={action?.type === 'approve' ? undefined : 'Reason (sent to the seller)'}
        confirmLabel={action?.type === 'approve' ? 'Approve' : action?.type === 'reject' ? 'Reject' : 'Remove'}
        loading={approveM.isPending || rejectM.isPending || removeM.isPending}
        onConfirm={(reason) => {
          if (action.type === 'approve') approveM.mutate(action.r);
          else if (action.type === 'reject') rejectM.mutate({ r: action.r, reason });
          else removeM.mutate({ r: action.r, reason });
        }}
      />
    </>
  );
}
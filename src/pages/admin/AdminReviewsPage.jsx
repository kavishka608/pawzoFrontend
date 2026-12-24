import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Check, X, Trash2, Star } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, StarRating, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { formatDate, normalizePage } from '@/utils/format';
import { ApprovalTabs } from './ApprovalQueue';

export default function AdminReviewsPage() {
  const [filters, setFilters, reset] = useFilters({ status: 'pending' });
  const [action, setAction] = useState(null); // { type, r }

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'reviews', filters],
    queryFn: () => adminService.reviews(filters),
    placeholderData: keepPreviousData,
  });

  const p = normalizePage(data);

  const opts = {
    invalidate: [['admin', 'reviews'], ['admin', 'dashboard']],
    onSuccess: () => setAction(null),
  };

  const approve = useApiMutation((r) => adminService.approveReview(r.id), opts);
  const reject = useApiMutation(({ r, reason }) => adminService.rejectReview(r.id, reason), opts);
  const del = useApiMutation((r) => adminService.deleteReview(r.id), opts);

  const stateOf = (r) => (r.is_approved ? 'approved' : r.rejection_reason ? 'rejected' : 'pending');

  return (
    <>
      <PageHeader title="Reviews" description="Approve genuine reviews; reject spam or abuse." />

      <div className="mb-4">
        <ApprovalTabs value={filters.status} onChange={(v) => setFilters({ status: v })} />
      </div>

      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={() => reset()}
            searchPlaceholder="Search comment text…"
            filters={[
              {
                name: 'min_rating',
                label: 'Min rating',
                type: 'select',
                options: [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}★+` })),
              },
              {
                name: 'max_rating',
                label: 'Max rating',
                type: 'select',
                options: [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `≤ ${n}★` })),
              },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={Star} title="No reviews in this queue" />}
        columns={[
          { key: 'user', header: 'Reviewer', render: (r) => <span className="font-semibold text-slate-900">{r.user?.name}</span> },
          { key: 'target', header: 'About', render: (r) => `${r.reviewable_type} #${r.reviewable_id}` },
          { key: 'rating', header: 'Rating', render: (r) => <StarRating value={r.rating} size="sm" /> },
          { key: 'comment', header: 'Comment', hideOnMobile: true, render: (r) => <span className="line-clamp-2 max-w-sm text-sm text-slate-600">{r.comment || '—'}</span> },
          { key: 'created_at', header: 'Date', hideOnMobile: true, render: (r) => formatDate(r.created_at) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={stateOf(r)} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-1">
                {!r.is_approved && (
                  <Button size="xs" variant="success" icon={Check} onClick={() => setAction({ type: 'approve', r })}>
                    Approve
                  </Button>
                )}
                {stateOf(r) !== 'rejected' && (
                  <Button size="xs" variant="danger-ghost" icon={X} onClick={() => setAction({ type: 'reject', r })}>
                    Reject
                  </Button>
                )}
                <Button size="icon" variant="danger-ghost" onClick={() => setAction({ type: 'delete', r })} aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </Button>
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
            ? 'Approve review?'
            : action?.type === 'reject'
              ? 'Reject review?'
              : 'Delete review?'
        }
        message={
          action?.type === 'delete'
            ? 'This review will be permanently deleted.'
            : action?.r?.comment
              ? `"${action.r.comment}"`
              : 'This review will be updated.'
        }
        reasonLabel={action?.type === 'reject' ? 'Reason (optional)' : undefined}
        confirmLabel={
          action?.type === 'approve' ? 'Approve' : action?.type === 'reject' ? 'Reject' : 'Delete'
        }
        loading={approve.isPending || reject.isPending || del.isPending}
        onConfirm={(reason) => {
          if (action.type === 'approve') approve.mutate(action.r);
          else if (action.type === 'reject') reject.mutate({ r: action.r, reason });
          else del.mutate(action.r);
        }}
      />
    </>
  );
}
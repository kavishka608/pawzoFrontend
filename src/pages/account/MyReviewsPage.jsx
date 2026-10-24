import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Star, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DataTable, StarRating, StatusBadge, Button, EmptyState, ConfirmDialog } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { reviewService } from '@/services/communityService';
import { useApiMutation } from '@/hooks/useApi';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

const LINKS = { Product: '/marketplace/products', PetSaleListing: '/marketplace/pet-sales', PetService: '/services' };

export default function MyReviewsPage() {
  return (
    <>
      <PageHeader title="My reviews" description="Reviews you've written. Edited reviews go back for approval." />
      <VerifiedGate>
        <Reviews />
      </VerifiedGate>
    </>
  );
}

function Reviews() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { data, isLoading } = useQuery({ queryKey: ['reviews', 'mine', page], queryFn: () => reviewService.mine({ page }) });
  const del = useApiMutation((r) => reviewService.remove(r.id), { success: 'Review deleted.', invalidate: [['reviews']], onSuccess: () => setDeleting(null) });
  const p = normalizePage(data);

  return (
    <>
      <DataTable
        loading={isLoading}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={Star} title="No reviews yet" description="After a completed booking or order you can review it from its page." />}
        columns={[
          {
            key: 'item',
            header: 'Item',
            render: (r) =>
              LINKS[r.reviewable_type] ? (
                <a href={`${LINKS[r.reviewable_type]}/${r.reviewable_id}`} className="font-semibold text-slate-900 hover:text-primary-700">
                  {titleCase(r.reviewable_type.replace(/([a-z])([A-Z])/g, '$1 $2'))} #{r.reviewable_id}
                </a>
              ) : (
                `${r.reviewable_type} #${r.reviewable_id}`
              ),
          },
          { key: 'rating', header: 'Rating', render: (r) => <StarRating value={r.rating} size="sm" /> },
          { key: 'comment', header: 'Comment', hideOnMobile: true, render: (r) => <span className="line-clamp-2 max-w-sm text-sm text-slate-600">{r.comment || '—'}</span> },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <div>
                <StatusBadge status={r.is_approved ? 'approved' : r.rejection_reason ? 'rejected' : 'pending'} />
                {r.rejection_reason && <p className="mt-1 max-w-[14rem] text-xs text-rose-600">{r.rejection_reason}</p>}
              </div>
            ),
          },
          { key: 'created_at', header: 'Date', hideOnMobile: true, render: (r) => formatDate(r.created_at) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-1">
                <Button size="icon" variant="ghost" onClick={() => setEditing(r)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="danger-ghost" onClick={() => setDeleting(r)} aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />
      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit review"
        size="md"
        columns={1}
        initialValues={{ rating: editing?.rating || 5, comment: editing?.comment || '' }}
        fields={[
          { name: 'rating', label: 'Rating', type: 'rating', required: true },
          { name: 'comment', label: 'Comment', type: 'textarea', maxLength: 2000 },
        ]}
        onSubmit={async (v) => {
          await reviewService.update(editing.id, { rating: Number(v.rating), comment: v.comment || null });
          toast.success('Review updated — awaiting re-approval.');
          qc.invalidateQueries({ queryKey: ['reviews'] });
        }}
      />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => del.mutate(deleting)} loading={del.isPending} title="Delete review?" confirmLabel="Delete" />
    </>
  );
}

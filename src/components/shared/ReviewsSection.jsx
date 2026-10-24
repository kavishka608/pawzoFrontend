import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MessageSquarePlus, Star } from 'lucide-react';
import { reviewService } from '@/services/communityService';
import { Card, CardHeader, Button, StarRating, EmptyState, Skeleton, Pagination, Avatar } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { useAuth } from '@/context/AuthContext';
import { normalizePage, timeAgo } from '@/utils/format';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

/**
 * Approved reviews for a reviewable (type: product | business | pet-sale | service)
 * plus a "write a review" form that needs a completed booking/order reference.
 */
export function ReviewsSection({ type, id, referenceHint }) {
  const { isAuthenticated, isVerified } = useAuth();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['reviews', type, id, page],
    queryFn: () => reviewService.list({ type, id, page, per_page: 5 }),
    enabled: isAuthenticated && isVerified && Boolean(id),
  });

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader title="Reviews" icon={Star} />
        <p className="text-sm text-slate-500">Sign in to read and write reviews.</p>
      </Card>
    );
  }

  const pageData = normalizePage(data?.reviews);

  return (
    <Card>
      <CardHeader
        title="Reviews"
        icon={Star}
        description={data ? `${data.total_reviews} review${data.total_reviews === 1 ? '' : 's'}` : undefined}
        action={
          isVerified && (
            <Button size="sm" variant="soft" icon={MessageSquarePlus} onClick={() => setOpen(true)}>
              Write a review
            </Button>
          )
        }
      />
      {data && data.total_reviews > 0 && (
        <div className="mb-5 flex items-center gap-3 rounded-xl bg-amber-50/70 px-4 py-3">
          <span className="text-3xl font-bold text-slate-900">{Number(data.average_rating).toFixed(1)}</span>
          <div>
            <StarRating value={data.average_rating} />
            <p className="text-xs text-slate-500">Average rating</p>
          </div>
        </div>
      )}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : isError ? (
        <p className="text-sm text-slate-500">Reviews are unavailable right now.</p>
      ) : pageData.items.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Be the first to share your experience." className="py-8" />
      ) : (
        <ul className="space-y-4">
          {pageData.items.map((r) => (
            <li key={r.id} className="flex gap-3">
              <Avatar name={r.user?.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">{r.user?.name || 'Pawzo user'}</span>
                  <StarRating value={r.rating} size="sm" />
                  <span className="text-xs text-slate-400">{timeAgo(r.created_at)}</span>
                </div>
                {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {pageData.lastPage > 1 && <Pagination className="mt-4" {...pageData} onChange={setPage} />}

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="Write a review"
        description="Reviews are published after admin approval."
        size="md"
        columns={1}
        initialValues={{ rating: 5, comment: '', booking_reference: '' }}
        submitLabel="Submit review"
        fields={[
          { name: 'rating', label: 'Rating', type: 'rating', required: true },
          {
            name: 'booking_reference',
            label: 'Booking / order reference',
            required: true,
            maxLength: 100,
            hint: referenceHint || 'Find it on your completed booking or order (Bookings / Orders pages).',
          },
          { name: 'comment', label: 'Comment', type: 'textarea', maxLength: 2000, rows: 4 },
        ]}
        onSubmit={async (v) => {
          const res = await reviewService.create({ type, id, rating: Number(v.rating), comment: v.comment || null, booking_reference: v.booking_reference.trim() });
          toast.success(res.message || 'Review submitted.');
          qc.invalidateQueries({ queryKey: ['reviews'] });
        }}
      />
    </Card>
  );
}

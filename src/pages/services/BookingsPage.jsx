import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { CalendarClock, Check, X, CheckCheck, Ban, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Tabs, DataTable, StatusBadge, Button, EmptyState, ConfirmDialog } from '@/components/ui';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { bookingService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatDateTime, normalizePage } from '@/utils/format';

export const CopyRef = ({ value }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      navigator.clipboard?.writeText(value).then(() => toast.success('Reference copied.'), () => {});
    }}
    className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 hover:text-primary-600"
    title="Copy reference (needed to write a review)"
  >
    {value?.slice(0, 8)}… <Copy className="h-3 w-3" />
  </button>
);

export default function BookingsPage() {
  return (
    <>
      <PageHeader title="Service bookings" description="Requests you've made, and requests customers sent to your services." />
      <VerifiedGate>
        <Bookings />
      </VerifiedGate>
    </>
  );
}

function Bookings() {
  const [scope, setScope] = useState('mine');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null); // { booking, status }
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['bookings', scope, page],
    queryFn: () => (scope === 'mine' ? bookingService.mine({ page }) : bookingService.incoming({ page })),
    placeholderData: keepPreviousData,
  });
  const respond = useApiMutation(({ booking, status, note }) => bookingService.respond(booking.id, { status, ...(status !== 'cancelled' && note ? { provider_response: note } : {}) }), {
    success: 'Booking updated.',
    invalidate: [['bookings']],
    onSuccess: () => setAction(null),
  });
  const p = normalizePage(data);

  const actionsFor = (b) => {
    if (scope === 'mine') return ['pending', 'accepted'].includes(b.status) ? [{ status: 'cancelled', label: 'Cancel', icon: Ban, variant: 'danger-ghost' }] : [];
    if (b.status === 'pending')
      return [
        { status: 'accepted', label: 'Accept', icon: Check, variant: 'success' },
        { status: 'rejected', label: 'Decline', icon: X, variant: 'danger-ghost' },
      ];
    if (b.status === 'accepted') return [{ status: 'completed', label: 'Complete', icon: CheckCheck, variant: 'primary' }];
    return [];
  };

  return (
    <>
      <Tabs
        className="mb-5"
        tabs={[
          { value: 'mine', label: 'My bookings' },
          { value: 'incoming', label: 'Incoming requests' },
        ]}
        value={scope}
        onChange={(v) => {
          setScope(v);
          setPage(1);
        }}
      />
      <DataTable
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={CalendarClock} title="No bookings yet" description={scope === 'mine' ? 'Book a pet service to see it here.' : 'Requests for your services will appear here.'} />}
        columns={[
          {
            key: 'service',
            header: 'Service',
            render: (b) => (
              <Link to={`/services/${b.pet_service_id}`} className="font-semibold text-slate-900 hover:text-primary-700">
                {b.service?.name || `Service #${b.pet_service_id}`}
              </Link>
            ),
          },
          ...(scope === 'incoming' ? [{ key: 'user', header: 'Customer', render: (b) => b.user?.name || `User #${b.user_id}` }] : []),
          { key: 'scheduled_at', header: 'Scheduled', render: (b) => formatDateTime(b.scheduled_at) },
          { key: 'message', header: 'Notes', hideOnMobile: true, render: (b) => <span className="line-clamp-2 max-w-xs text-xs text-slate-500">{b.provider_response || b.message || '—'}</span> },
          { key: 'reference', header: 'Ref', render: (b) => <CopyRef value={b.reference} /> },
          { key: 'status', header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (b) => (
              <div className="flex justify-end gap-1.5">
                {actionsFor(b).map((a) => (
                  <Button key={a.status} size="xs" variant={a.variant} icon={a.icon} onClick={() => setAction({ booking: b, status: a.status })}>
                    {a.label}
                  </Button>
                ))}
              </div>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.status === 'accepted' || action?.status === 'completed' ? 'primary' : 'danger'}
        title={`${action?.status === 'cancelled' ? 'Cancel' : action?.status === 'accepted' ? 'Accept' : action?.status === 'completed' ? 'Complete' : 'Decline'} this booking?`}
        message={action?.status === 'completed' ? 'Completed bookings let the customer leave a review.' : undefined}
        reasonLabel={action?.status !== 'cancelled' ? 'Note to customer (optional)' : undefined}
        reasonRequired={false}
        confirmLabel="Confirm"
        loading={respond.isPending}
        onConfirm={(note) => respond.mutate({ ...action, note }, { onError: (e) => toast.error(getErrorMessage(e)) })}
      />
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueries } from '@tanstack/react-query';
import { Inbox, Ban, Check, X, Send } from 'lucide-react';
import { PageHeader, Tabs, DataTable, StatusBadge, Button, EmptyState, ConfirmDialog } from '@/components/ui';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { rentalService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatDate, formatMoney, timeAgo } from '@/utils/format';

export default function RentalRequestsPage() {
  return (
    <>
      <PageHeader title="Rental requests" description="Requests you've sent, and requests for pets you've listed." />
      <VerifiedGate>
        <Requests />
      </VerifiedGate>
    </>
  );
}

function Requests() {
  const [tab, setTab] = useState('sent');
  const [action, setAction] = useState(null);
  const sent = useQuery({ queryKey: ['rental-requests', 'mine'], queryFn: rentalService.myRequests });
  const myRentals = useQuery({ queryKey: ['rentals', 'mine', 'for-requests'], queryFn: () => rentalService.mine({ per_page: 50 }), enabled: tab === 'received' });
  const received = useQueries({
    queries: (myRentals.data?.data || []).map((r) => ({ queryKey: ['rentals', String(r.id), 'requests'], queryFn: () => rentalService.requests(r.id), enabled: tab === 'received' })),
  });
  const receivedRows = received
    .flatMap((q, i) => (q.data || []).map((req) => ({ ...req, pet_rental: req.pet_rental || myRentals.data.data[i] })))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const respond = useApiMutation(({ req, status, note }) => rentalService.respondRequest(req.id, status === 'cancelled' ? { status, message: note || null } : { status, owner_response: note || null }), {
    success: 'Request updated.',
    invalidate: [['rental-requests'], ['rentals']],
    onSuccess: () => setAction(null),
  });

  const rentalCell = (q) => (
    <Link to={`/rentals/${q.pet_rental_id}`} className="flex items-center gap-3">
      {q.pet_rental?.photos?.[0]?.url && <img src={q.pet_rental.photos[0].url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
      <span>
        <span className="block font-semibold text-slate-900 hover:text-primary-700">{q.pet_rental?.pet_name || `Rental #${q.pet_rental_id}`}</span>
        {q.pet_rental?.price_per_day && <span className="text-xs text-slate-500">{formatMoney(q.pet_rental.price_per_day)}/day</span>}
      </span>
    </Link>
  );

  const loading = tab === 'sent' ? sent.isLoading : myRentals.isLoading || received.some((q) => q.isLoading);

  return (
    <>
      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'sent', label: 'Sent', icon: Send, count: sent.data?.length },
          { value: 'received', label: 'Received', icon: Inbox },
        ]}
      />
      <DataTable
        loading={loading}
        error={tab === 'sent' && sent.error ? getErrorMessage(sent.error) : null}
        rows={tab === 'sent' ? sent.data || [] : receivedRows}
        empty={<EmptyState icon={Inbox} title="No requests" description={tab === 'sent' ? 'Find a pet on the Rentals page to send a request.' : 'Requests for your listings will show here.'} />}
        columns={[
          { key: 'rental', header: 'Pet', render: rentalCell },
          ...(tab === 'received' ? [{ key: 'requester', header: 'From', render: (q) => q.requester?.name || '—' }] : []),
          { key: 'dates', header: 'Dates', render: (q) => `${formatDate(q.start_date)} → ${formatDate(q.end_date)}` },
          {
            key: 'msg',
            header: 'Message',
            hideOnMobile: true,
            render: (q) => <span className="line-clamp-2 max-w-xs text-xs text-slate-500">{q.owner_response ? `Owner: ${q.owner_response}` : q.message || '—'}</span>,
          },
          { key: 'created', header: 'Sent', hideOnMobile: true, render: (q) => timeAgo(q.created_at) },
          { key: 'status', header: 'Status', render: (q) => <StatusBadge status={q.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (q) =>
              q.status !== 'pending' ? null : tab === 'sent' ? (
                <Button size="xs" variant="danger-ghost" icon={Ban} onClick={() => setAction({ req: q, status: 'cancelled' })}>
                  Cancel
                </Button>
              ) : (
                <div className="flex justify-end gap-1.5">
                  <Button size="xs" variant="success" icon={Check} onClick={() => setAction({ req: q, status: 'accepted' })}>
                    Accept
                  </Button>
                  <Button size="xs" variant="danger-ghost" icon={X} onClick={() => setAction({ req: q, status: 'rejected' })}>
                    Reject
                  </Button>
                </div>
              ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.status === 'accepted' ? 'primary' : 'danger'}
        title={action?.status === 'cancelled' ? 'Cancel your request?' : action?.status === 'accepted' ? 'Accept request?' : 'Reject request?'}
        reasonLabel="Message (optional)"
        reasonRequired={false}
        confirmLabel="Confirm"
        loading={respond.isPending}
        onConfirm={(note) => respond.mutate({ ...action, note })}
      />
    </>
  );
}

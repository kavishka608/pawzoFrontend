import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Receipt, Check, X, CheckCheck, Ban } from 'lucide-react';
import { PageHeader, Tabs, DataTable, StatusBadge, Button, EmptyState, ConfirmDialog } from '@/components/ui';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { orderService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatDateTime, formatMoney, normalizePage } from '@/utils/format';
import { CopyRef } from '@/pages/services/BookingsPage';

export default function OrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="Order requests you've placed, and requests buyers sent you." />
      <VerifiedGate>
        <Orders />
      </VerifiedGate>
    </>
  );
}

function Orders() {
  const [scope, setScope] = useState('mine');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['orders', scope, page],
    queryFn: () => (scope === 'mine' ? orderService.mine({ page }) : orderService.incoming({ page })),
    placeholderData: keepPreviousData,
  });
  const respond = useApiMutation(({ order, status }) => orderService.respond(order.id, status), {
    success: 'Order updated.',
    invalidate: [['orders'], ['products'], ['pet-sales']],
    onSuccess: () => setAction(null),
  });
  const p = normalizePage(data);

  const actionsFor = (o) => {
    if (scope === 'mine') return ['pending', 'accepted'].includes(o.status) ? [{ status: 'cancelled', label: 'Cancel', icon: Ban, variant: 'danger-ghost' }] : [];
    if (o.status === 'pending')
      return [
        { status: 'accepted', label: 'Accept', icon: Check, variant: 'success' },
        { status: 'rejected', label: 'Reject', icon: X, variant: 'danger-ghost' },
      ];
    if (o.status === 'accepted')
      return [
        { status: 'completed', label: 'Complete', icon: CheckCheck, variant: 'primary' },
        { status: 'cancelled', label: 'Cancel', icon: Ban, variant: 'danger-ghost' },
      ];
    return [];
  };

  return (
    <>
      <Tabs
        className="mb-5"
        value={scope}
        onChange={(v) => {
          setScope(v);
          setPage(1);
        }}
        tabs={[
          { value: 'mine', label: 'My orders' },
          { value: 'incoming', label: 'Incoming (as seller)' },
        ]}
      />
      <DataTable
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={Receipt} title="No orders yet" />}
        columns={[
          {
            key: 'item',
            header: 'Item',
            render: (o) =>
              o.product_id ? (
                <Link to={`/marketplace/products/${o.product_id}`} className="font-semibold text-slate-900 hover:text-primary-700">
                  Product #{o.product_id}
                </Link>
              ) : (
                <Link to={`/marketplace/pet-sales/${o.pet_sale_listing_id}`} className="font-semibold text-slate-900 hover:text-primary-700">
                  Pet listing #{o.pet_sale_listing_id}
                </Link>
              ),
          },
          { key: 'quantity', header: 'Qty' },
          { key: 'total', header: 'Total', render: (o) => <span className="font-semibold">{formatMoney(o.total_price, o.currency)}</span> },
          { key: 'created_at', header: 'Placed', hideOnMobile: true, render: (o) => formatDateTime(o.created_at) },
          { key: 'reference', header: 'Ref', render: (o) => <CopyRef value={o.reference} /> },
          { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (o) => (
              <div className="flex justify-end gap-1.5">
                {actionsFor(o).map((a) => (
                  <Button key={a.status} size="xs" variant={a.variant} icon={a.icon} onClick={() => setAction({ order: o, status: a.status })}>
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
        tone={['accepted', 'completed'].includes(action?.status) ? 'primary' : 'danger'}
        title={`Mark order as ${action?.status}?`}
        message={action?.status === 'completed' ? 'Completed orders let the buyer write a review using the order reference.' : undefined}
        confirmLabel="Confirm"
        loading={respond.isPending}
        onConfirm={() => respond.mutate(action)}
      />
    </>
  );
}

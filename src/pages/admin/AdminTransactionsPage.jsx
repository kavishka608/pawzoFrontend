import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Ban, Wallet } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, Tabs, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { BOOKING_STATUSES } from '@/utils/constants';
import { formatDateTime, formatMoney, normalizePage, titleCase } from '@/utils/format';

export default function AdminTransactionsPage() {
  const [kind, setKind] = useState('service-bookings');
  const [filters, setFilters, reset] = useFilters({});
  const [cancelling, setCancelling] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'transactions', kind, filters],
    queryFn: () => adminService.transactions(kind, filters),
    placeholderData: keepPreviousData,
  });
  const p = normalizePage(data);
  const cancel = useApiMutation(({ row, reason }) => adminService.cancelTransaction(kind, row.id, reason), { invalidate: [['admin', 'transactions']], onSuccess: () => setCancelling(null) });

  const bookingCols = [
    { key: 'service', header: 'Service', render: (b) => <span className="font-semibold text-slate-900">{b.service?.name || `#${b.pet_service_id}`}<span className="block text-xs font-normal text-slate-500">Provider: {b.service?.user?.name || '—'}</span></span> },
    { key: 'user', header: 'Customer', render: (b) => b.user?.name },
    { key: 'scheduled_at', header: 'Scheduled', hideOnMobile: true, render: (b) => formatDateTime(b.scheduled_at) },
  ];
  const orderCols = [
    { key: 'item', header: 'Item', render: (o) => <span className="font-semibold text-slate-900">{o.product?.name || (o.pet_sale_listing ? `${o.pet_sale_listing.breed || titleCase(o.pet_sale_listing.pet_type)}` : `#${o.product_id || o.pet_sale_listing_id}`)}</span> },
    { key: 'buyer', header: 'Buyer', render: (o) => o.user?.name },
    { key: 'seller', header: 'Seller', hideOnMobile: true, render: (o) => o.seller?.name },
    { key: 'total', header: 'Total', render: (o) => formatMoney(o.total_price, o.currency) },
  ];

  return (
    <>
      <PageHeader title="Bookings & orders" description="Monitor transactions and cancel problematic ones." />
      <Tabs
        className="mb-5"
        value={kind}
        onChange={(v) => {
          setKind(v);
          reset();
        }}
        tabs={[
          { value: 'service-bookings', label: 'Service bookings' },
          { value: 'marketplace-orders', label: 'Marketplace orders' },
        ]}
      />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey="reference"
            searchPlaceholder="Exact reference (UUID)…"
            filters={[
              { name: 'status', label: 'Status', type: 'select', options: BOOKING_STATUSES },
              ...(kind === 'marketplace-orders' ? [{ name: 'type', label: 'Type', type: 'select', options: [{ value: 'product', label: 'Product' }, { value: 'pet-sale', label: 'Pet sale' }] }] : []),
              { name: 'user_id', label: 'Customer ID', type: 'number', min: 1 },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={Wallet} title="No transactions" />}
        columns={[
          ...(kind === 'service-bookings' ? bookingCols : orderCols),
          { key: 'reference', header: 'Reference', hideOnMobile: true, render: (r) => <span className="font-mono text-xs text-slate-500">{r.reference}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) =>
              ['pending', 'accepted'].includes(r.status) && (
                <Button size="xs" variant="danger-ghost" icon={Ban} onClick={() => setCancelling(r)}>
                  Cancel
                </Button>
              ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        title="Cancel this transaction?"
        message="Both parties will see it as cancelled by an administrator."
        reasonLabel="Reason"
        confirmLabel="Cancel transaction"
        loading={cancel.isPending}
        onConfirm={(reason) => cancel.mutate({ row: cancelling, reason })}
      />
    </>
  );
}

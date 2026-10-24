import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Check, X, Ban, Trash2, Scissors, ExternalLink } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, EmptyState, Badge } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { useListingCategories } from '@/hooks/useCategories';
import { SERVICE_STATUSES } from '@/utils/constants';
import { formatDate, formatMoney, normalizePage, titleCase } from '@/utils/format';

export default function AdminServicesPage() {
  const { options: types } = useListingCategories('service');
  const [filters, setFilters, reset] = useFilters({ status: 'pending' });
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'services', filters], queryFn: () => adminService.services(filters), placeholderData: keepPreviousData });
  const p = normalizePage(data);
  const opts = { invalidate: [['admin', 'services']], onSuccess: () => setAction(null) };
  const respond = useApiMutation(({ s, status, reason }) => adminService.respondService(s.id, { status, rejection_reason: status === 'rejected' ? reason : undefined }), opts);
  const del = useApiMutation(({ s }) => adminService.deleteService(s.id), opts);

  return (
    <>
      <PageHeader title="Service moderation" description="Approve, reject or remove pet service listings." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchPlaceholder="Search name, description, location…"
            filters={[
              { name: 'status', label: 'Status', type: 'select', options: SERVICE_STATUSES },
              { name: 'service_type', label: 'Type', type: 'select', options: types },
              { name: 'location', label: 'Location', type: 'text' },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={Scissors} title="No services match" />}
        columns={[
          {
            key: 'name',
            header: 'Service',
            render: (s) => (
              <div className="flex items-center gap-3">
                {s.photos?.[0]?.url ? <img src={s.photos[0].url} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="h-10 w-10 rounded-lg bg-slate-100" />}
                <span>
                  <span className="block font-semibold text-slate-900">{s.name}</span>
                  <span className="block text-xs text-slate-500">{s.location_name}</span>
                </span>
              </div>
            ),
          },
          { key: 'type', header: 'Type', render: (s) => <Badge tone="primary">{titleCase(s.service_type)}</Badge> },
          { key: 'price', header: 'From', hideOnMobile: true, render: (s) => formatMoney(s.price_from, s.currency) },
          { key: 'created_at', header: 'Created', hideOnMobile: true, render: (s) => formatDate(s.created_at) },
          { key: 'status', header: 'Status', render: (s) => <div><StatusBadge status={s.status} />{s.rejection_reason && <p className="mt-1 max-w-[12rem] truncate text-xs text-rose-600">{s.rejection_reason}</p>}</div> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (s) => (
              <div className="flex justify-end gap-1.5">
                {s.status === 'approved' && <Button as={Link} to={`/services/${s.id}`} size="icon" variant="ghost" aria-label="Open"><ExternalLink className="h-4 w-4" /></Button>}
                {s.status !== 'approved' && <Button size="xs" variant="success" icon={Check} onClick={() => setAction({ s, status: 'approved' })}>Approve</Button>}
                {s.status === 'pending' && <Button size="xs" variant="danger-ghost" icon={X} onClick={() => setAction({ s, status: 'rejected' })}>Reject</Button>}
                {s.status === 'approved' && <Button size="xs" variant="danger-ghost" icon={Ban} onClick={() => setAction({ s, status: 'removed' })}>Remove</Button>}
                <Button size="icon" variant="danger-ghost" onClick={() => setAction({ s, status: 'delete' })} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.status === 'approved' ? 'primary' : 'danger'}
        title={action?.status === 'delete' ? `Delete “${action?.s.name}” permanently?` : `Mark “${action?.s.name}” as ${action?.status}?`}
        reasonLabel={action?.status === 'rejected' ? 'Rejection reason' : undefined}
        confirmLabel="Confirm"
        loading={respond.isPending || del.isPending}
        onConfirm={(reason) => (action.status === 'delete' ? del.mutate(action) : respond.mutate({ ...action, reason }))}
      />
    </>
  );
}

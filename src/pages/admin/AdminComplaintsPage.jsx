import { useState } from 'react';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { ClipboardList, Gavel } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DataTable, StatusBadge, Button, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { FormModal } from '@/components/forms/FormModal';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { COMPLAINT_REASONS, COMPLAINT_STATUSES, COMPLAINT_TARGETS } from '@/utils/constants';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

export default function AdminComplaintsPage() {
  const qc = useQueryClient();
  const [filters, setFilters, reset] = useFilters({ status: 'pending' });
  const [handling, setHandling] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'complaints', filters], queryFn: () => adminService.complaints(filters), placeholderData: keepPreviousData });
  const p = normalizePage(data);

  return (
    <>
      <PageHeader title="Complaints" description="User reports about accounts, listings, reviews and matches." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey={null}
            filters={[
              { name: 'status', label: 'Status', type: 'select', options: COMPLAINT_STATUSES },
              { name: 'target_type', label: 'Target', type: 'select', options: COMPLAINT_TARGETS },
              { name: 'reason', label: 'Reason', type: 'select', options: COMPLAINT_REASONS },
              { name: 'reporter_id', label: 'Reporter ID', type: 'number', min: 1 },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={ClipboardList} title="No complaints" />}
        columns={[
          { key: 'target', header: 'Target', render: (c) => <span className="font-semibold text-slate-900">{titleCase(String(c.target_type).split('\\').pop())} #{c.target_id}</span> },
          { key: 'reason', header: 'Reason', render: (c) => titleCase(c.reason) },
          { key: 'description', header: 'Description', hideOnMobile: true, render: (c) => <span className="line-clamp-2 max-w-sm text-sm text-slate-600">{c.description}</span> },
          { key: 'reporter', header: 'Reporter', hideOnMobile: true, render: (c) => c.reporter?.name },
          { key: 'created_at', header: 'Filed', hideOnMobile: true, render: (c) => formatDate(c.created_at) },
          { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (c) =>
              !['resolved', 'dismissed'].includes(c.status) && (
                <Button size="xs" variant="soft" icon={Gavel} onClick={() => setHandling(c)}>
                  Handle
                </Button>
              ),
          },
        ]}
      />
      <FormModal
        open={Boolean(handling)}
        onClose={() => setHandling(null)}
        title="Handle complaint"
        description={handling && `${titleCase(handling.reason)} — “${handling.description}”`}
        size="md"
        columns={1}
        initialValues={{ status: 'investigating', admin_notes: handling?.admin_notes || '' }}
        fields={[
          { name: 'status', label: 'New status', type: 'select', required: true, options: COMPLAINT_STATUSES.filter((s) => s.value !== 'pending') },
          { name: 'admin_notes', label: 'Admin notes', type: 'textarea', required: true, maxLength: 3000 },
        ]}
        submitLabel="Update complaint"
        onSubmit={async (v) => {
          const res = await adminService.respondComplaint(handling.id, v);
          toast.success(res.message || 'Complaint updated.');
          qc.invalidateQueries({ queryKey: ['admin', 'complaints'] });
        }}
      />
      {error && <p className="sr-only">{getErrorMessage(error)}</p>}
    </>
  );
}

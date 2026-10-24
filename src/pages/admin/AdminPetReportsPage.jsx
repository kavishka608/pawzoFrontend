import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ClipboardCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DataTable, StatusBadge, Button } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { FormModal } from '@/components/forms/FormModal';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { useQueryClient } from '@tanstack/react-query';
import { PET_REPORT_REASONS, PET_REPORT_STATUSES } from '@/utils/constants';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

export default function AdminPetReportsPage() {
  const qc = useQueryClient();
  const [filters, setFilters, reset] = useFilters({ status: 'pending' });
  const [reviewing, setReviewing] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'pet-reports', filters], queryFn: () => adminService.petReports(filters), placeholderData: keepPreviousData });
  const p = normalizePage(data?.reports);

  return (
    <>
      <PageHeader title="Pet profile reports" description="Profiles flagged by users as fake, scam or welfare concerns." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey={null}
            filters={[
              { name: 'status', label: 'Status', type: 'select', options: PET_REPORT_STATUSES },
              { name: 'reason', label: 'Reason', type: 'select', options: PET_REPORT_REASONS },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        columns={[
          { key: 'pet', header: 'Pet', render: (r) => <span className="font-semibold text-slate-900">{r.pet?.name || `#${r.pet_id}`} <span className="block text-xs font-normal text-slate-500">Owner: {r.pet?.user?.name}</span></span> },
          { key: 'reason', header: 'Reason', render: (r) => titleCase(r.reason) },
          { key: 'notes', header: 'Notes', hideOnMobile: true, render: (r) => <span className="line-clamp-2 max-w-xs text-xs text-slate-600">{r.notes || '—'}</span> },
          { key: 'reporter', header: 'Reporter', hideOnMobile: true, render: (r) => r.reporter?.name },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'created_at', header: 'Reported', render: (r) => formatDate(r.created_at) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <Button size="xs" variant="soft" icon={ClipboardCheck} onClick={() => setReviewing(r)}>
                Review
              </Button>
            ),
          },
        ]}
      />
      <FormModal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review report"
        description={reviewing && `${reviewing.pet?.name} · ${titleCase(reviewing.reason)}`}
        size="md"
        columns={1}
        initialValues={{ status: 'reviewed', review_notes: reviewing?.review_notes || '' }}
        fields={[
          { name: 'status', label: 'Outcome', type: 'select', required: true, options: PET_REPORT_STATUSES.filter((s) => s.value !== 'pending') },
          { name: 'review_notes', label: 'Notes', type: 'textarea', maxLength: 2000 },
        ]}
        onSubmit={async (v) => {
          const res = await adminService.reviewPetReport(reviewing.id, { status: v.status, review_notes: v.review_notes || null });
          toast.success(res.message || 'Report reviewed.');
          qc.invalidateQueries({ queryKey: ['admin', 'pet-reports'] });
        }}
      />
    </>
  );
}

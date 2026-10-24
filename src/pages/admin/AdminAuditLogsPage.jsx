import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { PageHeader, DataTable, Badge, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { formatDateTime, normalizePage } from '@/utils/format';

const METHOD_TONE = { POST: 'green', PUT: 'blue', PATCH: 'amber', DELETE: 'red' };

export default function AdminAuditLogsPage() {
  const [filters, setFilters, reset] = useFilters({});
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'audit', filters], queryFn: () => adminService.auditLogs(filters), placeholderData: keepPreviousData });
  const p = normalizePage(data);

  return (
    <>
      <PageHeader title="Audit logs" description="Every state-changing admin request, recorded automatically." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey={null}
            filters={[
              { name: 'method', label: 'Method', type: 'select', options: ['POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({ value: m, label: m })) },
              { name: 'admin_id', label: 'Admin ID', type: 'number', min: 1 },
              { name: 'from', label: 'From', type: 'date' },
              { name: 'to', label: 'To', type: 'date' },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={ScrollText} title="No log entries" />}
        columns={[
          { key: 'created_at', header: 'When', render: (l) => <span className="whitespace-nowrap text-xs">{formatDateTime(l.created_at)}</span> },
          { key: 'admin_id', header: 'Admin', render: (l) => `#${l.admin_id}` },
          { key: 'method', header: 'Method', render: (l) => <Badge tone={METHOD_TONE[l.method]}>{l.method}</Badge> },
          { key: 'route', header: 'Route', render: (l) => <code className="break-all text-xs text-slate-600">{l.route}</code> },
          {
            key: 'targets',
            header: 'Targets',
            hideOnMobile: true,
            render: (l) =>
              l.targets ? (
                <span className="text-xs text-slate-500">
                  {Object.entries(l.targets)
                    .map(([k, t]) => `${t.model || k} #${t.id}`)
                    .join(', ')}
                </span>
              ) : (
                '—'
              ),
          },
          {
            key: 'response_status',
            header: 'Result',
            render: (l) => <Badge tone={l.response_status < 300 ? 'green' : l.response_status < 500 ? 'amber' : 'red'}>{l.response_status}</Badge>,
          },
        ]}
      />
    </>
  );
}

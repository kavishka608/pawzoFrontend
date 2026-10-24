import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Flag, FlagOff, GitCompare } from 'lucide-react';
import { PageHeader, DataTable, Button, ConfirmDialog, Badge, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { formatDateTime, normalizePage } from '@/utils/format';

export default function AdminMatchesPage() {
  const [filters, setFilters, reset] = useFilters({});
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'matches', filters], queryFn: () => adminService.matches(filters), placeholderData: keepPreviousData });
  const p = normalizePage(data);
  const opts = { invalidate: [['admin', 'matches']], onSuccess: () => setAction(null) };
  const flag = useApiMutation(({ m, reason }) => adminService.flagMatch(m.id, reason), opts);
  const unflag = useApiMutation(({ m }) => adminService.unflagMatch(m.id), opts);

  return (
    <>
      <PageHeader title="Smart matches" description="Monitor automatically generated lost ↔ found matches and flag bad ones." />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            searchKey={null}
            filters={[
              { name: 'min_score', label: 'Min score', type: 'number', min: 0 },
              { name: 'flagged', label: 'Flagged', type: 'select', options: [{ value: '1', label: 'Flagged only' }, { value: '0', label: 'Not flagged' }] },
              { name: 'lost_id', label: 'Lost report ID', type: 'number', min: 1 },
              { name: 'found_id', label: 'Found report ID', type: 'number', min: 1 },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={GitCompare} title="No matches" />}
        columns={[
          { key: 'id', header: 'Match', render: (m) => <span className="font-mono text-xs">#{m.id}</span> },
          { key: 'lost', header: 'Lost report', render: (m) => <Link className="font-semibold text-primary-700 hover:underline" to={`/lost-pets/${m.lost_pet_report_id}`}>#{m.lost_pet_report_id}</Link> },
          { key: 'found', header: 'Found report', render: (m) => <Link className="font-semibold text-primary-700 hover:underline" to={`/found-pets/${m.found_pet_report_id}`}>#{m.found_pet_report_id}</Link> },
          {
            key: 'score',
            header: 'Score',
            render: (m) => (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary-500" style={{ width: `${Math.min(Number(m.score), 100)}%` }} />
                </div>
                <span className="text-xs font-bold">{Number(m.score).toFixed(1)}</span>
              </div>
            ),
          },
          { key: 'distance', header: 'Distance', hideOnMobile: true, render: (m) => (m.details?.distance_km !== undefined ? `${m.details.distance_km} km` : '—') },
          { key: 'updated_at', header: 'Calculated', hideOnMobile: true, render: (m) => formatDateTime(m.updated_at) },
          { key: 'flag', header: 'Flag', render: (m) => (m.flagged_at ? <Badge tone="red" dot>Flagged</Badge> : <span className="text-slate-400">—</span>) },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (m) =>
              m.flagged_at ? (
                <Button size="xs" variant="secondary" icon={FlagOff} onClick={() => setAction({ type: 'unflag', m })}>Unflag</Button>
              ) : (
                <Button size="xs" variant="danger-ghost" icon={Flag} onClick={() => setAction({ type: 'flag', m })}>Flag</Button>
              ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'flag' ? 'danger' : 'primary'}
        title={action?.type === 'flag' ? `Flag match #${action?.m.id}?` : `Unflag match #${action?.m.id}?`}
        message={action?.type === 'unflag' ? `Reason was: ${action?.m.flag_reason || '—'}` : undefined}
        reasonLabel={action?.type === 'flag' ? 'Reason' : undefined}
        confirmLabel={action?.type === 'flag' ? 'Flag' : 'Unflag'}
        loading={flag.isPending || unflag.isPending}
        onConfirm={(reason) => (action.type === 'flag' ? flag.mutate({ m: action.m, reason }) : unflag.mutate(action))}
      />
    </>
  );
}

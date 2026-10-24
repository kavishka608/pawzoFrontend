import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Flag, FlagOff, Trash2, ExternalLink, SearchX } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, Tabs, Badge, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/shared/FilterBar';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation, useFilters } from '@/hooks/useApi';
import { LOST_FOUND_STATUSES, REPORT_PET_TYPES } from '@/utils/constants';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

const API = {
  lost: { list: adminService.lostPets, del: adminService.deleteLostPet, flag: adminService.flagLostPet, unflag: adminService.unflagLostPet, path: '/lost-pets', date: 'lost_at' },
  found: { list: adminService.foundPets, del: adminService.deleteFoundPet, flag: adminService.flagFoundPet, unflag: adminService.unflagFoundPet, path: '/found-pets', date: 'found_at' },
};

export default function AdminLostFoundPage() {
  const [kind, setKind] = useState('lost');
  const [filters, setFilters, reset] = useFilters({});
  const [action, setAction] = useState(null);
  const api = API[kind];
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'lost-found', kind, filters],
    queryFn: () => api.list({ ...filters, flagged: filters.flagged === '' || filters.flagged === undefined ? undefined : filters.flagged }),
    placeholderData: keepPreviousData,
  });
  const p = normalizePage(data);
  const opts = { invalidate: [['admin', 'lost-found']], onSuccess: () => setAction(null) };
  const flag = useApiMutation(({ r, reason }) => api.flag(r.id, reason), { ...opts, success: 'Report flagged.' });
  const unflag = useApiMutation(({ r }) => api.unflag(r.id), { ...opts, success: 'Flag removed.' });
  const del = useApiMutation(({ r }) => api.del(r.id), opts);

  return (
    <>
      <PageHeader title="Lost & found moderation" description="Flag misleading reports or remove abusive ones." />
      <Tabs className="mb-5" value={kind} onChange={(v) => { setKind(v); reset(); }} tabs={[{ value: 'lost', label: 'Lost reports' }, { value: 'found', label: 'Found reports' }]} />
      <DataTable
        toolbar={
          <FilterBar
            values={filters}
            onChange={setFilters}
            onReset={reset}
            filters={[
              { name: 'status', label: 'Status', type: 'select', options: LOST_FOUND_STATUSES },
              { name: 'pet_type', label: 'Type', type: 'select', options: REPORT_PET_TYPES },
              { name: 'flagged', label: 'Flagged', type: 'select', options: [{ value: '1', label: 'Flagged only' }, { value: '0', label: 'Not flagged' }] },
            ]}
          />
        }
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={(page) => setFilters({ page })}
        empty={<EmptyState icon={SearchX} title="No reports" />}
        columns={[
          {
            key: 'pet',
            header: 'Report',
            render: (r) => (
              <div className="flex items-center gap-3">
                <img src={r.photos?.[0]?.url} alt="" className="h-10 w-10 rounded-lg bg-slate-100 object-cover" />
                <span>
                  <span className="block font-semibold text-slate-900">{r.pet_name || `${titleCase(r.color)} ${titleCase(r.pet_type)}`}</span>
                  <span className="block text-xs text-slate-500">{r.location_name}</span>
                </span>
              </div>
            ),
          },
          { key: 'date', header: kind === 'lost' ? 'Lost' : 'Found', hideOnMobile: true, render: (r) => formatDate(r[api.date]) },
          { key: 'contact', header: 'Contact', hideOnMobile: true, render: (r) => <span className="text-sm">{r.contact_name}<span className="block text-xs text-slate-400">{r.contact_phone}</span></span> },
          { key: 'status', header: 'Status', render: (r) => <div className="flex flex-wrap gap-1"><StatusBadge status={r.status} />{r.flagged_at && <Badge tone="red" dot>Flagged</Badge>}</div> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (r) => (
              <div className="flex justify-end gap-1">
                <Button as={Link} to={`${api.path}/${r.id}`} size="icon" variant="ghost" aria-label="Open"><ExternalLink className="h-4 w-4" /></Button>
                {r.flagged_at ? (
                  <Button size="icon" variant="ghost" onClick={() => setAction({ type: 'unflag', r })} aria-label="Unflag" title={r.flag_reason}><FlagOff className="h-4 w-4 text-emerald-600" /></Button>
                ) : (
                  <Button size="icon" variant="ghost" onClick={() => setAction({ type: 'flag', r })} aria-label="Flag"><Flag className="h-4 w-4 text-amber-600" /></Button>
                )}
                <Button size="icon" variant="danger-ghost" onClick={() => setAction({ type: 'delete', r })} aria-label="Delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'unflag' ? 'primary' : 'danger'}
        title={action?.type === 'flag' ? 'Flag this report?' : action?.type === 'unflag' ? 'Remove the flag?' : 'Delete this report?'}
        message={action?.type === 'flag' ? 'Flagged reports show a moderation warning to everyone.' : action?.type === 'unflag' ? `Current reason: ${action?.r.flag_reason || '—'}` : 'The report and its photos are removed permanently.'}
        reasonLabel={action?.type === 'flag' ? 'Flag reason' : undefined}
        confirmLabel={action?.type === 'flag' ? 'Flag' : action?.type === 'unflag' ? 'Unflag' : 'Delete'}
        loading={flag.isPending || unflag.isPending || del.isPending}
        onConfirm={(reason) => (action.type === 'flag' ? flag.mutate({ r: action.r, reason }) : action.type === 'unflag' ? unflag.mutate(action) : del.mutate(action))}
      />
    </>
  );
}

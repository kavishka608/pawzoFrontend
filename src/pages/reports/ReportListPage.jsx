import { useState } from 'react';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, CalendarClock } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Button, Tabs, CardGridSkeleton, EmptyState, ErrorState, StatusBadge, Pagination, Badge } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { useFilters } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/services/apiClient';
import { GENDERS, REPORT_PET_TYPES, STRAY_CONDITIONS } from '@/utils/constants';
import { normalizePage, timeAgo, titleCase } from '@/utils/format';
import { REPORT_CONFIG, reportFields, reportInitial, reportPayload } from './reportConfig';

export default function ReportListPage({ kind }) {
  const cfg = REPORT_CONFIG[kind];
  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description} />
      <VerifiedGate>
        <ReportList key={kind} cfg={cfg} />
      </VerifiedGate>
    </>
  );
}

function ReportList({ cfg }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scope, setScope] = useState('all');
  const [filters, setFilters, resetFilters] = useFilters({ per_page: 12 });
  const [creating, setCreating] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: [cfg.queryKey, scope, filters],
    queryFn: () => (scope === 'mine' ? cfg.service.mine(filters) : cfg.service.list(filters)),
    placeholderData: keepPreviousData,
  });
  const page = normalizePage(data);

  const filterDefs = [
    { name: 'pet_type', label: 'Type', type: 'select', options: REPORT_PET_TYPES },
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
    { name: 'status', label: 'Status', type: 'select', options: cfg.statuses },
    cfg.hasCondition ? { name: 'animal_condition', label: 'Condition', type: 'select', options: STRAY_CONDITIONS } : { name: 'location', label: 'Location contains', type: 'text' },
  ];

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          tabs={[
            { value: 'all', label: 'All reports' },
            { value: 'mine', label: 'My reports' },
          ]}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setFilters({ page: 1 });
          }}
        />
        <Button icon={Plus} onClick={() => setCreating(true)}>
          {cfg.createCta}
        </Button>
      </div>

      <div className="mb-6">
        <FilterBar values={filters} onChange={setFilters} onReset={resetFilters} filters={filterDefs} searchPlaceholder="Search name, breed, colour, place…" />
      </div>

      {isLoading ? (
        <CardGridSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : page.items.length === 0 ? (
        <EmptyState
          icon={cfg.icon}
          title={scope === 'mine' ? `You have no ${cfg.singular}s` : 'No reports match'}
          description={scope === 'mine' ? 'Reports you create will appear here.' : 'Try adjusting the filters.'}
          action={
            <Button icon={Plus} onClick={() => setCreating(true)}>
              {cfg.createCta}
            </Button>
          }
        />
      ) : (
        <div className={isFetching ? 'opacity-70 transition' : 'transition'}>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {page.items.map((r) => (
              <ListingCard
                key={r.id}
                to={`${cfg.path}/${r.id}`}
                image={r.photos?.[0]?.url}
                title={r.pet_name || `${titleCase(r.color)} ${titleCase(r.pet_type)}`}
                subtitle={[titleCase(r.pet_type), r.breed, titleCase(r.gender)].filter(Boolean).join(' · ')}
                location={r.location_name}
                badges={
                  <>
                    <StatusBadge status={r.status} />
                    {r[cfg.ownerFlag] && <Badge tone="violet">Yours</Badge>}
                    {r.animal_condition && r.animal_condition !== 'unknown' && <StatusBadge status={r.animal_condition} />}
                  </>
                }
                meta={
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5" /> {cfg.dateLabel} {timeAgo(r[cfg.dateKey])}
                  </p>
                }
              />
            ))}
          </div>
          <Pagination className="mt-6" {...page} onChange={(p) => setFilters({ page: p })} />
        </div>
      )}

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        title={cfg.createCta}
        description="Clear photos and an accurate pin help the community the most."
        size="xl"
        fields={reportFields(cfg, { isNew: true })}
        initialValues={reportInitial(cfg, null, user)}
        submitLabel="Publish report"
        onSubmit={async (values) => {
          const created = await cfg.service.create(reportPayload(cfg, values, { isNew: true }));
          toast.success('Report published.');
          qc.invalidateQueries({ queryKey: [cfg.queryKey] });
          navigate(`${cfg.path}/${created.id}`);
        }}
      />
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Plus, Scissors, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Button, Tabs, CardGridSkeleton, EmptyState, ErrorState, Pagination, StatusBadge, Badge, Alert } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { petServiceListingService, businessService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { useListingCategories } from '@/hooks/useCategories';
import { CURRENCIES, SERVICE_STATUSES } from '@/utils/constants';
import { formatMoney, normalizePage, titleCase } from '@/utils/format';
import { serviceFields, serviceInitial, servicePayload } from './serviceForm';

export const priceRange = (s) => (s.price_to ? `${formatMoney(s.price_from, s.currency)} – ${formatMoney(s.price_to, s.currency)}` : `From ${formatMoney(s.price_from, s.currency)}`);

export default function ServicesPage() {
  return (
    <>
      <PageHeader title="Pet services" description="Vets, groomers, boarding, sitters, walkers and trainers from verified businesses." />
      <VerifiedGate>
        <Services />
      </VerifiedGate>
    </>
  );
}

function Services() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [scope, setScope] = useState('all');
  const [filters, setFilters, reset] = useFilters({ per_page: 12 });
  const [creating, setCreating] = useState(false);
  const { options: typeOptions } = useListingCategories('service');
  const { data: biz } = useQuery({ queryKey: ['businesses'], queryFn: businessService.list });
  const hasApproved = biz?.my_businesses?.some((b) => b.status === 'approved');

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['services', scope, filters],
    queryFn: () => (scope === 'mine' ? petServiceListingService.mine(filters) : petServiceListingService.list(filters)),
    placeholderData: keepPreviousData,
  });
  const page = normalizePage(data);

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          tabs={[
            { value: 'all', label: 'Browse' },
            { value: 'mine', label: 'My listings' },
          ]}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setFilters({ page: 1 });
          }}
        />
        <Button icon={Plus} onClick={() => setCreating(true)} disabled={!hasApproved} title={!hasApproved ? 'Requires an approved business' : undefined}>
          List a service
        </Button>
      </div>
      {!hasApproved && scope === 'mine' && (
        <Alert tone="info" icon={Building2} className="mb-5" title="You need an approved business to publish services">
          <Link to="/businesses" className="font-semibold underline">
            Apply for business verification
          </Link>{' '}
          — once approved you can list services, products and pets.
        </Alert>
      )}
      <div className="mb-6">
        <FilterBar
          values={filters}
          onChange={setFilters}
          onReset={reset}
          searchPlaceholder="Search services…"
          filters={[
            { name: 'service_type', label: 'Type', type: 'select', options: typeOptions },
            { name: 'location', label: 'Location contains', type: 'text' },
            { name: 'max_price', label: 'Max starting price', type: 'number', min: 0 },
            scope === 'mine' ? { name: 'status', label: 'Status', type: 'select', options: SERVICE_STATUSES } : { name: 'currency', label: 'Currency', type: 'select', options: CURRENCIES },
          ]}
        />
      </div>
      {isLoading ? (
        <CardGridSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : page.items.length === 0 ? (
        <EmptyState icon={Scissors} title={scope === 'mine' ? 'You have no service listings' : 'No services found'} description="Try a different filter or location." />
      ) : (
        <div className={isFetching ? 'opacity-70' : ''}>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {page.items.map((s) => (
              <ListingCard
                key={s.id}
                to={`/services/${s.id}`}
                image={s.photos?.[0]?.url}
                title={s.name}
                subtitle={s.short_description || s.description}
                location={s.location_name}
                badges={
                  <>
                    <Badge tone="primary">{titleCase(s.service_type)}</Badge>
                    {s.status && s.status !== 'approved' && <StatusBadge status={s.status} />}
                  </>
                }
                meta={<p className="text-sm font-bold text-slate-900">{priceRange(s)}</p>}
              />
            ))}
          </div>
          <Pagination className="mt-6" {...page} onChange={(p) => setFilters({ page: p })} />
        </div>
      )}
      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        title="List a service"
        description="New listings are reviewed by an admin before going live."
        size="xl"
        fields={serviceFields(typeOptions, { isNew: true })}
        initialValues={serviceInitial()}
        submitLabel="Submit for review"
        onSubmit={async (v) => {
          const created = await petServiceListingService.create(servicePayload(v, { isNew: true }));
          toast.success('Service submitted for approval.');
          qc.invalidateQueries({ queryKey: ['services'] });
          navigate(`/services/${created.id}`);
        }}
      />
    </>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Plus, Home, CalendarRange } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Button, Tabs, CardGridSkeleton, EmptyState, ErrorState, Pagination, StatusBadge, Badge } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { rentalService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { useListingCategories } from '@/hooks/useCategories';
import { GENDERS, RENTAL_STATUSES } from '@/utils/constants';
import { formatDate, formatMoney, normalizePage, titleCase } from '@/utils/format';
import { rentalFields, rentalInitial, rentalPayload } from './rentalForm';

export default function RentalsPage() {
  return (
    <>
      <PageHeader title="Pet rentals" description="Spend time with friendly pets for events, shoots or companionship — or list your own." />
      <VerifiedGate>
        <Rentals />
      </VerifiedGate>
    </>
  );
}

function Rentals() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [scope, setScope] = useState('all');
  const [filters, setFilters, reset] = useFilters({ per_page: 12 });
  const [creating, setCreating] = useState(false);
  const { options: typeOptions } = useListingCategories('rental');

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['rentals', scope, filters],
    queryFn: () => (scope === 'mine' ? rentalService.mine(filters) : rentalService.list(filters)),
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
        <Button icon={Plus} onClick={() => setCreating(true)}>
          List a pet for rent
        </Button>
      </div>
      <div className="mb-6">
        <FilterBar
          values={filters}
          onChange={setFilters}
          onReset={reset}
          searchPlaceholder="Search pets, breeds, places…"
          filters={[
            { name: 'pet_type', label: 'Type', type: 'select', options: typeOptions },
            { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
            { name: 'status', label: 'Status', type: 'select', options: RENTAL_STATUSES },
            { name: 'max_price', label: 'Max price/day', type: 'number', min: 0 },
          ]}
        />
      </div>
      {isLoading ? (
        <CardGridSkeleton />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : page.items.length === 0 ? (
        <EmptyState icon={Home} title="No rentals found" description="Try other filters, or list your own pet." />
      ) : (
        <div className={isFetching ? 'opacity-70' : ''}>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {page.items.map((r) => (
              <ListingCard
                key={r.id}
                to={`/rentals/${r.id}`}
                image={r.photos?.[0]?.url}
                title={r.pet_name}
                subtitle={[titleCase(r.pet_type), r.breed, r.purpose].filter(Boolean).join(' · ')}
                location={r.location_name}
                badges={
                  <>
                    <StatusBadge status={r.status} />
                    {r.is_owner && <Badge tone="violet">Yours</Badge>}
                  </>
                }
                meta={
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-900">
                      {formatMoney(r.price_per_day)} <span className="font-medium text-slate-500">/ day</span>
                    </p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <CalendarRange className="h-3.5 w-3.5" /> {formatDate(r.available_from, { year: undefined })} – {formatDate(r.available_to, { year: undefined })}
                    </p>
                  </div>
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
        title="List a pet for rent"
        size="xl"
        fields={rentalFields(typeOptions, { isNew: true })}
        initialValues={rentalInitial()}
        submitLabel="Publish listing"
        onSubmit={async (v) => {
          const created = await rentalService.create(rentalPayload(v, { isNew: true }));
          toast.success('Rental listing created.');
          qc.invalidateQueries({ queryKey: ['rentals'] });
          navigate(`/rentals/${created.id}`);
        }}
      />
    </>
  );
}

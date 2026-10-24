import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Store } from 'lucide-react';
import { PageHeader, CardGridSkeleton, EmptyState, ErrorState, Pagination, Badge, StatusBadge } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { petSaleService } from '@/services/commerceService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { GENDERS, PET_SALE_STATUSES, REPORT_PET_TYPES } from '@/utils/constants';
import { formatMoney, normalizePage, titleCase } from '@/utils/format';
import { cn } from '@/components/ui/cn';

export default function PetSalesPage() {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters, reset] = useFilters();
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['pet-sales', filters],
    queryFn: () => petSaleService.list(filters),
    placeholderData: keepPreviousData,
  });
  const page = normalizePage(data);

  return (
    <div className={cn(!isAuthenticated && 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8')}>
      <PageHeader title="Pets for sale" description="Listings from admin-verified breeders and sellers." />
      <div className="mb-6">
        <FilterBar
          values={filters}
          onChange={setFilters}
          onReset={reset}
          searchKey="search"
          searchPlaceholder="Search breed or description…"
          filters={[
            { name: 'pet_type', label: 'Type', type: 'select', options: REPORT_PET_TYPES },
            { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
            { name: 'city', label: 'City', type: 'text' },
            { name: 'status', label: 'Availability', type: 'select', options: PET_SALE_STATUSES },
          ]}
        />
      </div>
      {isLoading ? (
        <CardGridSkeleton count={8} />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : page.items.length === 0 ? (
        <EmptyState icon={Store} title="No listings found" description="Try different filters." />
      ) : (
        <div className={isFetching ? 'opacity-70' : ''}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {page.items.map((s) => (
              <ListingCard
                key={s.id}
                to={`/marketplace/pet-sales/${s.id}`}
                image={storageUrl(s.photos?.[0])}
                title={s.breed || titleCase(s.pet_type)}
                subtitle={[titleCase(s.pet_type), s.age, titleCase(s.gender)].filter(Boolean).join(' · ')}
                location={[s.city, s.district].filter(Boolean).join(', ')}
                badges={
                  <>
                    <StatusBadge status={s.status} />
                    {s.is_negotiable && <Badge tone="blue">Negotiable</Badge>}
                  </>
                }
                meta={<p className="text-base font-bold text-slate-900">{formatMoney(s.price)}</p>}
              />
            ))}
          </div>
          <Pagination className="mt-6" {...page} onChange={(p) => setFilters({ page: p })} />
        </div>
      )}
    </div>
  );
}

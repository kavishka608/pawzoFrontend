import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ShoppingBag } from 'lucide-react';
import { PageHeader, CardGridSkeleton, EmptyState, ErrorState, Pagination, Badge } from '@/components/ui';
import { ListingCard } from '@/components/shared/ListingCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { productService } from '@/services/commerceService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { useFilters } from '@/hooks/useApi';
import { useProductCategories } from '@/hooks/useCategories';
import { useAuth } from '@/context/AuthContext';
import { formatMoney, normalizePage } from '@/utils/format';
import { cn } from '@/components/ui/cn';

export default function ProductsPage() {
  const { isAuthenticated } = useAuth();
  const categories = useProductCategories();
  const [filters, setFilters, reset] = useFilters();
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.list(filters),
    placeholderData: keepPreviousData,
  });
  const page = normalizePage(data);

  return (
    <div className={cn(!isAuthenticated && 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8')}>
      <PageHeader title="Pet products" description="Food, toys, accessories and care products from verified sellers." />
      <div className="mb-6">
        <FilterBar
          values={filters}
          onChange={setFilters}
          onReset={reset}
          searchKey="search"
          searchPlaceholder="Search products…"
          filters={[
            { name: 'category_id', label: 'Category', type: 'select', options: categories },
            { name: 'min_price', label: 'Min price', type: 'number', min: 0 },
            { name: 'max_price', label: 'Max price', type: 'number', min: 0 },
          ]}
        />
      </div>
      {isLoading ? (
        <CardGridSkeleton count={8} />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : page.items.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No products found" description="Try another search or category." />
      ) : (
        <div className={isFetching ? 'opacity-70' : ''}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {page.items.map((p) => (
              <ListingCard
                key={p.id}
                to={`/marketplace/products/${p.id}`}
                image={storageUrl(p.photos?.[0])}
                title={p.name}
                subtitle={[p.brand, p.category?.name].filter(Boolean).join(' · ')}
                badges={p.quantity === 0 ? <Badge tone="red">Out of stock</Badge> : null}
                meta={
                  <div className="flex items-center justify-between">
                    <p className="text-base font-bold text-slate-900">{formatMoney(p.price)}</p>
                    <p className="text-xs text-slate-500">by {p.user?.name}</p>
                  </div>
                }
              />
            ))}
          </div>
          <Pagination className="mt-6" {...page} onChange={(pg) => setFilters({ page: pg })} />
        </div>
      )}
    </div>
  );
}

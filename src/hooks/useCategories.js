import { useQuery } from '@tanstack/react-query';
import { listingCategoryService } from '@/services/petService';
import { productService, businessService } from '@/services/commerceService';
import { REPORT_PET_TYPES, SERVICE_TYPES } from '@/utils/constants';

/**
 * Admin-managed categories (GET /api/listing-categories?group=pet|service|rental).
 * Falls back to the built-in pet types if none are configured yet.
 */
export function useListingCategories(group) {
  const { data = [], isLoading } = useQuery({
    queryKey: ['listing-categories', group],
    queryFn: () => listingCategoryService.list(group),
    staleTime: 5 * 60_000,
  });
  const options = data.map((c) => ({ value: c.value, label: c.name }));
  const fallback = group === 'service' ? SERVICE_TYPES : REPORT_PET_TYPES;
  return { options: options.length ? options : fallback, isLoading, raw: data };
}

export function useProductCategories() {
  const { data = [] } = useQuery({ queryKey: ['product-categories'], queryFn: productService.categories, staleTime: 5 * 60_000 });
  return data.map((c) => ({ value: String(c.id), label: c.name }));
}

export function useBusinessTypes() {
  const { data = [] } = useQuery({ queryKey: ['business-types'], queryFn: businessService.types, staleTime: 5 * 60_000 });
  return data.map((c) => ({ value: String(c.id), label: c.name }));
}

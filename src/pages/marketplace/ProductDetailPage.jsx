import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, Tag, Store } from 'lucide-react';
import { PageHeader, Card, CardHeader, PageLoader, ErrorState, Badge, Alert } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { ReviewsSection } from '@/components/shared/ReviewsSection';
import { ReportButton } from '@/components/shared/ReportButton';
import { productService } from '@/services/commerceService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { formatMoney } from '@/utils/format';
import { cn } from '@/components/ui/cn';
import { OrderButton } from './OrderButton';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { data: p, isLoading, error, refetch } = useQuery({ queryKey: ['products', 'detail', id], queryFn: () => productService.get(id) });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;

  const photos = (p.photos || []).map((path, i) => ({ id: i, url: storageUrl(path) }));
  const isOwn = user && Number(p.user_id) === Number(user.id);

  return (
    <div className={cn(!isAuthenticated && 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8')}>
      <PageHeader back={{ to: '/marketplace/products', label: 'Products' }} eyebrow={p.category?.name} title={p.name} actions={<ReportButton targetType="product" targetId={p.id} variant="secondary" />} />
      {isOwn && !p.is_approved && (
        <Alert tone="warning" className="mb-6" title="Awaiting approval">
          {p.rejection_reason ? `Rejected: ${p.rejection_reason}` : 'This product is visible only to you until an admin approves it.'}
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <PhotoGallery photos={photos} />
          </Card>
          <Card>
            <CardHeader title="Description" />
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{p.description || 'No description provided.'}</p>
          </Card>
          <ReviewsSection type="product" id={p.id} referenceHint="Use the reference of a completed order for this product." />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <p className="text-3xl font-bold text-slate-900">{formatMoney(p.price)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.quantity > 0 ? <Badge tone="green">{p.quantity} in stock</Badge> : <Badge tone="red">Out of stock</Badge>}
              {p.brand && <Badge tone="gray">{p.brand}</Badge>}
            </div>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <Store className="h-4 w-4 text-slate-400" /> Sold by <span className="font-semibold text-slate-800">{p.user?.name}</span>
              </li>
              {p.category && (
                <li className="flex items-center gap-2.5">
                  <Tag className="h-4 w-4 text-slate-400" /> {p.category.name}
                </li>
              )}
              {p.sku && (
                <li className="flex items-center gap-2.5">
                  <Package className="h-4 w-4 text-slate-400" /> SKU {p.sku}
                </li>
              )}
            </ul>
            <OrderButton type="product" item={p} maxQuantity={p.quantity} disabled={p.quantity < 1} className="mt-6 w-full" />
          </Card>
        </div>
      </div>
    </div>
  );
}

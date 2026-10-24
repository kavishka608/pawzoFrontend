import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Phone, MessageCircle, MapPin, FileBadge, User } from 'lucide-react';
import { PageHeader, Card, CardHeader, PageLoader, ErrorState, Badge, StatusBadge, Button, Alert } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { ReviewsSection } from '@/components/shared/ReviewsSection';
import { ReportButton } from '@/components/shared/ReportButton';
import { petSaleService } from '@/services/commerceService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { formatMoney, titleCase, whatsappLink } from '@/utils/format';
import { cn } from '@/components/ui/cn';
import { OrderButton } from './OrderButton';

export default function PetSaleDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { data: s, isLoading, error, refetch } = useQuery({ queryKey: ['pet-sales', 'detail', id], queryFn: () => petSaleService.get(id) });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
  const photos = (s.photos || []).map((p, i) => ({ id: i, url: storageUrl(p) }));
  const isOwn = user && Number(s.user_id) === Number(user.id);

  return (
    <div className={cn(!isAuthenticated && 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8')}>
      <PageHeader
        back={{ to: '/marketplace/pet-sales', label: 'Pets for sale' }}
        eyebrow={titleCase(s.pet_type)}
        title={s.breed || titleCase(s.pet_type)}
        actions={<ReportButton targetType="pet-sale" targetId={s.id} variant="secondary" />}
      />
      {isOwn && !s.is_approved && (
        <Alert tone="warning" className="mb-6" title="Awaiting approval">
          {s.rejection_reason ? `Rejected: ${s.rejection_reason}` : 'Only you can see this listing until an admin approves it.'}
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <PhotoGallery photos={photos} />
          </Card>
          <Card>
            <CardHeader title="Details" />
            <dl className="kv mb-5">
              {[
                ['Type', titleCase(s.pet_type)],
                ['Breed', s.breed],
                ['Age', s.age],
                ['Gender', titleCase(s.gender)],
                ['Colour', s.color],
                ['Location', [s.city, s.district].filter(Boolean).join(', ')],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || '—'}</dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-line text-sm text-slate-700">{s.description || 'No description provided.'}</p>
          </Card>
          {s.certificates?.length > 0 && (
            <Card>
              <CardHeader title="Certificates" icon={FileBadge} />
              <ul className="flex flex-wrap gap-2">
                {s.certificates.map((c, i) => (
                  <li key={c}>
                    <Button as="a" href={storageUrl(c)} target="_blank" rel="noreferrer" size="sm" variant="secondary" icon={FileBadge}>
                      Certificate {i + 1}
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <ReviewsSection type="pet-sale" id={s.id} referenceHint="Use the reference of a completed order for this listing." />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <p className="text-3xl font-bold text-slate-900">{formatMoney(s.price)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge status={s.status} />
              {s.is_negotiable && <Badge tone="blue">Negotiable</Badge>}
            </div>
            {s.location && (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-slate-400" /> {s.location}
              </p>
            )}
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <User className="h-4 w-4 text-slate-400" /> {s.user?.name}
            </p>
            <div className="mt-5 grid gap-2">
              <OrderButton type="pet-sale" item={s} disabled={s.status !== 'available'} label="Request to adopt / buy" />
              <Button as="a" href={`tel:${s.contact_phone}`} variant="secondary" icon={Phone}>
                {s.contact_phone}
              </Button>
              {s.contact_whatsapp && (
                <Button as="a" href={whatsappLink(s.contact_whatsapp)} target="_blank" rel="noreferrer" variant="success" icon={MessageCircle}>
                  WhatsApp
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

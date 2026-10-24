import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Phone, Mail, Clock, CalendarPlus, Pencil, Trash2, ImagePlus, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, CardHeader, Button, Badge, PageLoader, ErrorState, ConfirmDialog, Modal, FileDropzone, Alert, StatusBadge } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { ReviewsSection } from '@/components/shared/ReviewsSection';
import { ReportButton } from '@/components/shared/ReportButton';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { petServiceListingService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { useListingCategories } from '@/hooks/useCategories';
import { nowLocalInput, titleCase, toIsoWithOffset } from '@/utils/format';
import '@/utils/leafletSetup';
import { serviceFields, serviceInitial, servicePayload, DAYS } from './serviceForm';
import { priceRange } from './ServicesPage';

export default function ServiceDetailPage() {
  return (
    <VerifiedGate>
      <ServiceDetail />
    </VerifiedGate>
  );
}

function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const key = ['services', 'detail', id];
  const { options: typeOptions } = useListingCategories('service');
  const { data: s, isLoading, error, refetch } = useQuery({ queryKey: key, queryFn: () => petServiceListingService.get(id) });
  // The public resource hides owner fields; the "mine" listing reveals status/ownership.
  const { data: mine } = useQuery({ queryKey: ['services', 'mine', 'all'], queryFn: () => petServiceListingService.mine({ per_page: 50 }) });
  const ownRecord = mine?.data?.find((x) => String(x.id) === String(id));
  const isOwner = Boolean(ownRecord);

  const [booking, setBooking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  const remove = useApiMutation(() => petServiceListingService.remove(id), { success: 'Service deleted.', invalidate: [['services']], onSuccess: () => navigate('/services') });
  const addPhotos = useApiMutation((f) => petServiceListingService.addPhotos(id, f), {
    success: 'Photos added.',
    invalidate: [key, ['services']],
    onSuccess: () => {
      setFiles([]);
      setUploading(false);
    },
  });
  const delPhoto = useApiMutation((p) => petServiceListingService.deletePhoto(id, p.id), { success: 'Photo deleted.', invalidate: [key] });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;

  const hours = s.opening_hours || {};
  const remaining = 5 - (s.photos?.length || 0);

  return (
    <>
      <PageHeader
        back={{ to: '/services', label: 'Pet services' }}
        eyebrow={titleCase(s.service_type)}
        title={s.name}
        description={s.short_description}
        actions={
          isOwner ? (
            <>
              <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                Edit
              </Button>
              <Button variant="danger-ghost" icon={Trash2} onClick={() => setDeleting(true)}>
                Delete
              </Button>
            </>
          ) : (
            <>
              <ReportButton targetType="service" targetId={s.id} variant="secondary" />
              <Button icon={CalendarPlus} onClick={() => setBooking(true)}>
                Book now
              </Button>
            </>
          )
        }
      />
      {ownRecord && ownRecord.status !== 'approved' && (
        <Alert tone={ownRecord.status === 'pending' ? 'warning' : 'error'} className="mb-6" title={<span className="flex items-center gap-2">Listing status: <StatusBadge status={ownRecord.status} /></span>}>
          {ownRecord.status === 'pending' && 'Waiting for admin review. It is not visible to others yet.'}
          {ownRecord.rejection_reason && `Reason: ${ownRecord.rejection_reason}`}
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <PhotoGallery photos={s.photos} onDelete={isOwner && s.photos?.length > 1 ? (p) => delPhoto.mutate(p) : undefined} />
            {isOwner && remaining > 0 && (
              <Button size="sm" variant="soft" icon={ImagePlus} className="mt-4" onClick={() => setUploading(true)}>
                Add photos
              </Button>
            )}
          </Card>
          <Card>
            <CardHeader title="About this service" />
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{s.description}</p>
          </Card>
          <ReviewsSection type="service" id={s.id} referenceHint="Use the reference of a completed booking for this service." />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <p className="text-2xl font-bold text-slate-900">{priceRange(s)}</p>
            <Badge tone="primary" className="mt-2">
              {titleCase(s.service_type)}
            </Badge>
            <div className="mt-5 grid gap-2">
              <Button as="a" href={`tel:${s.contact_phone}`} variant="secondary" icon={Phone}>
                {s.contact_phone}
              </Button>
              {s.contact_email && (
                <Button as="a" href={`mailto:${s.contact_email}`} variant="secondary" icon={Mail}>
                  {s.contact_email}
                </Button>
              )}
              {!isOwner && (
                <Button icon={CalendarPlus} onClick={() => setBooking(true)}>
                  Request a booking
                </Button>
              )}
            </div>
          </Card>
          {Object.keys(hours).length > 0 && (
            <Card>
              <CardHeader title="Opening hours" icon={Clock} />
              <ul className="space-y-1.5 text-sm">
                {DAYS.filter((d) => hours[d]).map((d) => (
                  <li key={d} className="flex justify-between">
                    <span className="font-medium capitalize text-slate-600">{d}</span>
                    <span className="text-slate-800">{hours[d]}</span>
                  </li>
                ))}
                {Object.entries(hours)
                  .filter(([k]) => !DAYS.includes(k))
                  .map(([k, v]) => (
                    <li key={k} className="flex justify-between">
                      <span className="font-medium capitalize text-slate-600">{k}</span>
                      <span>{v}</span>
                    </li>
                  ))}
              </ul>
            </Card>
          )}
          <Card padded={false} className="overflow-hidden">
            <MapContainer center={[Number(s.latitude), Number(s.longitude)]} zoom={15} scrollWheelZoom={false} className="h-56 w-full">
              <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[Number(s.latitude), Number(s.longitude)]} />
            </MapContainer>
            <p className="flex items-center gap-2 px-5 py-3 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-slate-400" /> {s.location_name}
            </p>
          </Card>
        </div>
      </div>

      <FormModal
        open={booking}
        onClose={() => setBooking(false)}
        title={`Book ${s.name}`}
        description="The provider will accept or decline your request."
        size="md"
        columns={1}
        initialValues={{ scheduled_at: '', message: '' }}
        submitLabel="Send request"
        fields={[
          {
            name: 'scheduled_at',
            label: 'Preferred date & time',
            type: 'datetime-local',
            required: true,
            minValue: nowLocalInput(),
            validate: (v) => (new Date(v) <= new Date() ? 'Choose a time in the future.' : undefined),
          },
          { name: 'message', label: 'Message to provider', type: 'textarea', maxLength: 2000, rows: 3 },
        ]}
        onSubmit={async (v) => {
          await petServiceListingService.book(s.id, { scheduled_at: toIsoWithOffset(v.scheduled_at), message: v.message || null });
          toast.success('Booking request sent.');
          qc.invalidateQueries({ queryKey: ['bookings'] });
          navigate('/bookings');
        }}
      />
      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit service"
        size="xl"
        fields={serviceFields(typeOptions.some((o) => o.value === s.service_type) ? typeOptions : [...typeOptions, { value: s.service_type, label: titleCase(s.service_type) }], { isNew: false })}
        initialValues={serviceInitial(s)}
        onSubmit={async (v) => {
          await petServiceListingService.update(id, servicePayload(v, { isNew: false }));
          toast.success('Service updated.');
          qc.invalidateQueries({ queryKey: ['services'] });
        }}
      />
      <Modal
        open={uploading}
        onClose={() => setUploading(false)}
        title="Add photos"
        footer={
          <Button disabled={!files.length} loading={addPhotos.isPending} onClick={() => addPhotos.mutate(files)}>
            Upload
          </Button>
        }
      >
        <FileDropzone value={files} onChange={setFiles} maxFiles={remaining} />
      </Modal>
      <ConfirmDialog open={deleting} onClose={() => setDeleting(false)} onConfirm={() => remove.mutate()} loading={remove.isPending} title="Delete this service?" message="The listing and its photos will be removed." confirmLabel="Delete" />
    </>
  );
}

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Pencil, Trash2, ImagePlus, Send, Phone, MapPin, Check, X, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, CardHeader, Button, StatusBadge, PageLoader, ErrorState, ConfirmDialog, Modal, FileDropzone, EmptyState, Badge } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { ReportButton } from '@/components/shared/ReportButton';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { rentalService } from '@/services/commerceService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { useListingCategories } from '@/hooks/useCategories';
import { formatDate, formatMoney, titleCase, todayInput, timeAgo } from '@/utils/format';
import '@/utils/leafletSetup';
import { rentalFields, rentalInitial, rentalPayload } from './rentalForm';

export default function RentalDetailPage() {
  return (
    <VerifiedGate>
      <RentalDetail />
    </VerifiedGate>
  );
}

function RentalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const key = ['rentals', 'detail', id];
  const { options: typeOptions } = useListingCategories('rental');
  const { data: r, isLoading, error, refetch } = useQuery({ queryKey: key, queryFn: () => rentalService.get(id) });
  const [requesting, setRequesting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [responding, setResponding] = useState(null);

  const isOwner = Boolean(r?.is_owner);
  const { data: requests = [], isLoading: reqLoading } = useQuery({ queryKey: ['rentals', id, 'requests'], queryFn: () => rentalService.requests(id), enabled: isOwner });

  const remove = useApiMutation(() => rentalService.remove(id), { success: 'Listing deleted.', invalidate: [['rentals']], onSuccess: () => navigate('/rentals') });
  const addPhotos = useApiMutation((f) => rentalService.addPhotos(id, f), {
    success: 'Photos added.',
    onSuccess: (d) => {
      qc.setQueryData(key, d);
      setUploading(false);
      setFiles([]);
    },
  });
  const delPhoto = useApiMutation((p) => rentalService.deletePhoto(id, p.id), { success: 'Photo deleted.', invalidate: [key] });
  const respond = useApiMutation(({ req, status, note }) => rentalService.respondRequest(req.id, { status, owner_response: note || null }), {
    success: 'Request updated.',
    invalidate: [['rentals', id, 'requests']],
    onSuccess: () => setResponding(null),
  });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
  const remaining = 5 - (r.photos?.length || 0);

  return (
    <>
      <PageHeader
        back={{ to: '/rentals', label: 'Pet rentals' }}
        eyebrow={titleCase(r.pet_type)}
        title={r.pet_name}
        description={r.purpose}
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
              <ReportButton targetType="rental" targetId={r.id} variant="secondary" />
              <Button icon={Send} onClick={() => setRequesting(true)} disabled={r.status !== 'active'}>
                Request to rent
              </Button>
            </>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <PhotoGallery photos={r.photos} onDelete={isOwner && r.photos?.length > 1 ? (p) => delPhoto.mutate(p) : undefined} />
            {isOwner && remaining > 0 && (
              <Button size="sm" variant="soft" icon={ImagePlus} className="mt-4" onClick={() => setUploading(true)}>
                Add photos
              </Button>
            )}
          </Card>
          <Card>
            <CardHeader title="About" />
            <dl className="kv mb-5">
              {[
                ['Type', titleCase(r.pet_type)],
                ['Breed', r.breed],
                ['Gender', titleCase(r.gender)],
                ['Age', r.age || r.age_description],
                ['Colour', r.color],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || '—'}</dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-line text-sm text-slate-700">{r.description}</p>
            {r.characteristics && <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{r.characteristics}</p>}
          </Card>
          {isOwner && (
            <Card>
              <CardHeader title="Rental requests" icon={Inbox} description={`${requests.length} total`} />
              {reqLoading ? null : requests.length === 0 ? (
                <EmptyState icon={Inbox} title="No requests yet" className="py-8" />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {requests.map((q) => (
                    <li key={q.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">{q.requester?.name}</span>
                          <StatusBadge status={q.status} />
                          <span className="text-xs text-slate-400">{timeAgo(q.created_at)}</span>
                        </div>
                        <p className="text-sm text-slate-600">
                          {formatDate(q.start_date)} → {formatDate(q.end_date)}
                          {q.purpose && ` · ${q.purpose}`}
                        </p>
                        {q.message && <p className="mt-1 text-sm italic text-slate-500">“{q.message}”</p>}
                        {q.owner_response && <p className="mt-1 text-xs text-slate-500">Your reply: {q.owner_response}</p>}
                      </div>
                      {q.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="xs" variant="success" icon={Check} onClick={() => setResponding({ req: q, status: 'accepted' })}>
                            Accept
                          </Button>
                          <Button size="xs" variant="danger-ghost" icon={X} onClick={() => setResponding({ req: q, status: 'rejected' })}>
                            Reject
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <p className="text-2xl font-bold text-slate-900">
              {formatMoney(r.price_per_day)} <span className="text-base font-medium text-slate-500">/ day</span>
            </p>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge status={r.status} />
              {isOwner && <Badge tone="violet">Your listing</Badge>}
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Available <span className="font-semibold">{formatDate(r.available_from)}</span> to <span className="font-semibold">{formatDate(r.available_to)}</span>
            </p>
            {r.contact_phone && (
              <Button as="a" href={`tel:${r.contact_phone}`} variant="secondary" icon={Phone} className="mt-4 w-full">
                {r.contact_phone}
              </Button>
            )}
            {!isOwner && (
              <Button icon={Send} className="mt-2 w-full" onClick={() => setRequesting(true)} disabled={r.status !== 'active'}>
                Request to rent
              </Button>
            )}
          </Card>
          <Card padded={false} className="overflow-hidden">
            <MapContainer center={[r.latitude, r.longitude]} zoom={14} scrollWheelZoom={false} className="h-56 w-full">
              <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[r.latitude, r.longitude]} />
            </MapContainer>
            <p className="flex items-center gap-2 px-5 py-3 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-slate-400" /> {r.location_name}
            </p>
          </Card>
        </div>
      </div>

      <FormModal
        open={requesting}
        onClose={() => setRequesting(false)}
        title={`Request ${r.pet_name}`}
        size="md"
        initialValues={{ start_date: '', end_date: '', purpose: '', message: '' }}
        submitLabel="Send request"
        fields={[
          { name: 'start_date', label: 'Start date', type: 'date', required: true, minValue: todayInput(), validate: (v) => (v < todayInput() ? 'Must be today or later.' : undefined) },
          { name: 'end_date', label: 'End date', type: 'date', required: true, validate: (v, a) => (a.start_date && v < a.start_date ? 'Must be on or after the start date.' : undefined) },
          { name: 'purpose', label: 'Purpose', maxLength: 200, span: 2 },
          { name: 'message', label: 'Message to owner', type: 'textarea', maxLength: 2000, rows: 3 },
        ]}
        onSubmit={async (v) => {
          await rentalService.sendRequest(id, { ...v, purpose: v.purpose || null, message: v.message || null });
          toast.success('Request sent to the owner.');
          qc.invalidateQueries({ queryKey: ['rental-requests'] });
          navigate('/rental-requests');
        }}
      />
      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit listing"
        size="xl"
        fields={rentalFields(typeOptions.some((o) => o.value === r.pet_type) ? typeOptions : [...typeOptions, { value: r.pet_type, label: titleCase(r.pet_type) }], { isNew: false })}
        initialValues={rentalInitial(r)}
        onSubmit={async (v) => {
          const updated = await rentalService.update(id, rentalPayload(v, { isNew: false, original: r }));
          qc.setQueryData(key, updated);
          qc.invalidateQueries({ queryKey: ['rentals'] });
          toast.success('Listing updated.');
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
      <ConfirmDialog
        open={Boolean(responding)}
        onClose={() => setResponding(null)}
        tone={responding?.status === 'accepted' ? 'primary' : 'danger'}
        title={responding?.status === 'accepted' ? 'Accept this request?' : 'Reject this request?'}
        reasonLabel="Reply to requester (optional)"
        reasonRequired={false}
        confirmLabel={responding?.status === 'accepted' ? 'Accept' : 'Reject'}
        loading={respond.isPending}
        onConfirm={(note) => respond.mutate({ ...responding, note })}
      />
      <ConfirmDialog open={deleting} onClose={() => setDeleting(false)} onConfirm={() => remove.mutate()} loading={remove.isPending} title="Delete this listing?" message="All requests for it will be removed too." confirmLabel="Delete" />
    </>
  );
}

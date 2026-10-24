import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { Phone, MessageCircle, Pencil, Trash2, ImagePlus, CheckCircle2, MapPin, CalendarClock, User, Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, CardHeader, Button, StatusBadge, ConfirmDialog, PageLoader, ErrorState, Modal, FileDropzone, Select, Alert, Badge } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { ReportButton } from '@/components/shared/ReportButton';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { useApiMutation } from '@/hooks/useApi';
import { getErrorMessage } from '@/services/apiClient';
import { formatDateTime, titleCase, whatsappLink } from '@/utils/format';
import { dotIcon } from '@/utils/leafletSetup';
import { REPORT_CONFIG, reportFields, reportInitial, reportPayload } from './reportConfig';
import MatchesPanel from './MatchesPanel';

export default function ReportDetailPage({ kind }) {
  return (
    <VerifiedGate>
      <ReportDetail key={kind} cfg={REPORT_CONFIG[kind]} />
    </VerifiedGate>
  );
}

function ReportDetail({ cfg }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const key = [cfg.queryKey, 'detail', id];
  const { data: r, isLoading, error, refetch } = useQuery({ queryKey: key, queryFn: () => cfg.service.get(id) });
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  const invalidate = [[cfg.queryKey]];
  const setStatus = useApiMutation((s) => cfg.service.setStatus(id, s), { success: 'Status updated.', invalidate, onSuccess: (d) => qc.setQueryData(key, d) });
  const remove = useApiMutation(() => cfg.service.remove(id), { success: 'Report deleted.', invalidate, onSuccess: () => navigate(cfg.path) });
  const addPhotos = useApiMutation((f) => cfg.service.addPhotos(id, f), {
    success: 'Photos added.',
    onSuccess: (d) => {
      qc.setQueryData(key, d);
      setFiles([]);
      setUploading(false);
    },
  });
  const delPhoto = useApiMutation((p) => cfg.service.deletePhoto(id, p.id), { success: 'Photo deleted.', invalidate: [key] });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;

  const isOwner = Boolean(r[cfg.ownerFlag]);
  const title = r.pet_name || `${titleCase(r.color)} ${titleCase(r.pet_type)}`;
  const remaining = 5 - (r.photos?.length || 0);

  return (
    <>
      <PageHeader
        back={{ to: cfg.path, label: cfg.title }}
        eyebrow={cfg.singular}
        title={title}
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
            <ReportButton targetType={cfg.complaintTarget} targetId={r.id} label="Report listing" variant="secondary" />
          )
        }
      />

      {r.flagged_at && (
        <Alert tone="warning" icon={Flag} title="Flagged by moderators" className="mb-6">
          {r.flag_reason}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <PhotoGallery photos={r.photos} onDelete={isOwner && r.photos.length > 1 ? (p) => delPhoto.mutate(p) : undefined} deleting={delPhoto.isPending} />
            {isOwner && remaining > 0 && (
              <Button size="sm" variant="soft" icon={ImagePlus} className="mt-4" onClick={() => setUploading(true)}>
                Add photos ({remaining} left)
              </Button>
            )}
          </Card>
          <Card>
            <CardHeader title="Details" />
            <dl className="kv">
              {[
                ['Type', titleCase(r.pet_type)],
                ['Breed', r.breed],
                ['Gender', titleCase(r.gender)],
                ['Colour', r.color],
                ['Age', r.age_description],
                ...(cfg.hasCondition ? [['Condition', <StatusBadge key="c" status={r.animal_condition} />]] : []),
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || '—'}</dd>
                </div>
              ))}
            </dl>
            {r.distinguishing_features && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Distinguishing features</p>
                <p className="mt-1 text-sm text-slate-700">{r.distinguishing_features}</p>
              </div>
            )}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{r.description}</p>
            </div>
          </Card>
          {cfg.hasMatches && isOwner && <MatchesPanel cfg={cfg} reportId={r.id} />}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <StatusBadge status={r.status} />
              <span className="text-xs text-slate-500">Posted {formatDateTime(r.created_at)}</span>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <CalendarClock className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <span className="font-semibold text-slate-800">{cfg.dateLabel}:</span> {formatDateTime(r[cfg.dateKey])}
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{r.location_name}</span>
              </li>
            </ul>
            {isOwner && (
              <div className="mt-5 border-t border-slate-100 pt-5">
                <Select
                  label="Update status"
                  options={cfg.statuses}
                  value={r.status}
                  disabled={setStatus.isPending}
                  onChange={(e) => setStatus.mutate(e.target.value)}
                />
                {r.status === 'open' && (
                  <Button variant="success" icon={CheckCircle2} className="mt-3 w-full" loading={setStatus.isPending} onClick={() => setStatus.mutate(cfg.resolvedStatus)}>
                    Mark as {cfg.resolvedStatus}
                  </Button>
                )}
              </div>
            )}
          </Card>

          <Card padded={false} className="overflow-hidden">
            <MapContainer center={[Number(r.latitude), Number(r.longitude)]} zoom={15} scrollWheelZoom={false} className="h-64 w-full">
              <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[Number(r.latitude), Number(r.longitude)]} icon={dotIcon(cfg.color)} />
            </MapContainer>
            <div className="flex items-center justify-between px-5 py-3 text-xs text-slate-500">
              <span>
                {Number(r.latitude).toFixed(5)}, {Number(r.longitude).toFixed(5)}
              </span>
              <a href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`} target="_blank" rel="noreferrer" className="font-semibold text-primary-600 hover:underline">
                Open in Maps
              </a>
            </div>
          </Card>

          <Card>
            <CardHeader title="Contact" icon={User} />
            <p className="font-semibold text-slate-900">{r.contact_name}</p>
            <div className="mt-4 grid gap-2">
              <Button as="a" href={`tel:${r.contact_phone}`} variant="secondary" icon={Phone}>
                {r.contact_phone}
              </Button>
              {r.whatsapp_number && (
                <Button as="a" href={whatsappLink(r.whatsapp_number)} target="_blank" rel="noreferrer" variant="success" icon={MessageCircle}>
                  WhatsApp
                </Button>
              )}
            </div>
          </Card>
          <Link to="/map" className="block text-center text-sm font-semibold text-primary-600 hover:underline">
            See nearby reports on the map →
          </Link>
          {isOwner && <Badge tone="violet">You created this report</Badge>}
        </div>
      </div>

      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${cfg.singular}`}
        size="xl"
        fields={reportFields(cfg, { isNew: false })}
        initialValues={reportInitial(cfg, r)}
        onSubmit={async (values) => {
          const updated = await cfg.service.update(id, reportPayload(cfg, values, { isNew: false }));
          qc.setQueryData(key, updated);
          qc.invalidateQueries({ queryKey: [cfg.queryKey], exact: false });
          toast.success('Report updated.');
        }}
      />
      <Modal
        open={uploading}
        onClose={() => setUploading(false)}
        title="Add photos"
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploading(false)}>
              Cancel
            </Button>
            <Button disabled={!files.length} loading={addPhotos.isPending} onClick={() => addPhotos.mutate(files)}>
              Upload
            </Button>
          </>
        }
      >
        <FileDropzone value={files} onChange={setFiles} maxFiles={remaining} maxSizeMb={5} />
      </Modal>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        title="Delete this report?"
        message="The report and its photos will be removed permanently."
        confirmLabel="Delete report"
      />
    </>
  );
}

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Paperclip, FileText, Pill, Clock, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { storageUrl } from '@/services/apiClient';
import { Card, Button, Badge, EmptyState, Skeleton, ConfirmDialog, Segmented, Modal, FileDropzone, Dropdown } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { useApiMutation } from '@/hooks/useApi';
import { HEALTH_RECORD_TYPES } from '@/utils/constants';
import { formatDate, formatBytes, titleCase, toDateInput } from '@/utils/format';
import { nullify } from '../petForm';
import MedicationScheduleModal from './MedicationScheduleModal';

const fields = [
  { name: 'record_type', label: 'Record type', type: 'select', required: true, options: HEALTH_RECORD_TYPES },
  { name: 'title', label: 'Title', required: true, maxLength: 150 },
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'vet_name', label: 'Vet name', maxLength: 100, required: (v) => v.record_type === 'vet_visit' },
  { name: 'clinic_name', label: 'Clinic', maxLength: 150 },
  { type: 'section', label: 'Medication details', hidden: (v) => v.record_type !== 'medication' },
  { name: 'medication_name', label: 'Medication name', maxLength: 150, required: (v) => v.record_type === 'medication', hidden: (v) => v.record_type !== 'medication' },
  { name: 'dosage', label: 'Dosage', maxLength: 100, hidden: (v) => v.record_type !== 'medication' },
  { name: 'start_date', label: 'Start date', type: 'date', required: (v) => v.record_type === 'medication', hidden: (v) => v.record_type !== 'medication' },
  {
    name: 'end_date',
    label: 'End date',
    type: 'date',
    hidden: (v) => v.record_type !== 'medication',
    validate: (v, all) => (all.start_date && v < all.start_date ? 'End date must be on or after the start date.' : undefined),
  },
  { name: 'is_ongoing', label: 'Ongoing medication', type: 'checkbox', hint: 'Enables dose-time reminders.', hidden: (v) => v.record_type !== 'medication' },
  { name: 'description', label: 'Notes', type: 'textarea', maxLength: 5000 },
];

const initial = (r) => ({
  record_type: r?.record_type || 'vet_visit',
  title: r?.title || '',
  date: toDateInput(r?.date),
  vet_name: r?.vet_name || '',
  clinic_name: r?.clinic_name || '',
  medication_name: r?.medication_name || '',
  dosage: r?.dosage || '',
  start_date: toDateInput(r?.start_date),
  end_date: toDateInput(r?.end_date),
  is_ongoing: Boolean(r?.is_ongoing),
  description: r?.description || '',
});

const TONE = { medical_history: 'blue', vet_visit: 'primary', treatment: 'violet', disease: 'red', medication: 'green' };

export default function HealthRecordsTab({ pet }) {
  const qc = useQueryClient();
  const [type, setType] = useState('');
  const [editing, setEditing] = useState(null); // record | 'new' | null
  const [deleting, setDeleting] = useState(null);
  const [uploadFor, setUploadFor] = useState(null);
  const [files, setFiles] = useState([]);
  const [scheduleFor, setScheduleFor] = useState(null);

  const key = ['pets', pet.id, 'health-records'];
  const { data: records = [], isLoading } = useQuery({ queryKey: [...key, type], queryFn: () => petService.healthRecords(pet.id, { record_type: type }) });
  const { data: summary } = useQuery({ queryKey: [...key, 'summary'], queryFn: () => petService.healthSummary(pet.id) });

  const del = useApiMutation((r) => petService.deleteHealthRecord(pet.id, r.id), { success: 'Record deleted.', invalidate: [key], onSuccess: () => setDeleting(null) });
  const upload = useApiMutation(({ r, f }) => petService.uploadHealthDocuments(pet.id, r.id, f), {
    success: 'Documents uploaded.',
    invalidate: [key],
    onSuccess: () => {
      setUploadFor(null);
      setFiles([]);
    },
  });
  const delDoc = useApiMutation(({ r, d }) => petService.deleteHealthDocument(pet.id, r.id, d.id), { success: 'Document removed.', invalidate: [key] });

  const segments = [{ value: '', label: `All${summary ? ` (${summary.total})` : ''}` }, ...HEALTH_RECORD_TYPES.map((t) => ({ value: t.value, label: `${t.label}${summary ? ` (${summary.summary?.[t.value] ?? 0})` : ''}` }))];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented options={segments} value={type} onChange={setType} />
        <Button icon={Plus} onClick={() => setEditing('new')}>
          Add record
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <Card>
          <EmptyState icon={FileText} title="No health records" description="Log vet visits, treatments, diseases and medications here." />
        </Card>
      ) : (
        <ol className="relative space-y-4 border-l-2 border-slate-200 pl-6">
          {records.map((r) => (
            <li key={r.id} className="relative">
              <span className="absolute -left-[33px] top-5 h-4 w-4 rounded-full border-4 border-white bg-primary-500 shadow" />
              <Card className="!p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={TONE[r.record_type]}>{titleCase(r.record_type)}</Badge>
                      <span className="text-xs text-slate-500">{formatDate(r.date || r.start_date || r.created_at)}</span>
                      {r.is_ongoing && <Badge tone="green" dot>Ongoing</Badge>}
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-slate-900">{r.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {[r.vet_name && `Vet: ${r.vet_name}`, r.clinic_name, r.medication_name && `${r.medication_name}${r.dosage ? ` · ${r.dosage}` : ''}`, r.end_date && `Until ${formatDate(r.end_date)}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {r.description && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{r.description}</p>}
                  </div>
                  <Dropdown
                    trigger={<Button size="sm" variant="ghost">Actions</Button>}
                    items={[
                      { label: 'Edit', icon: Pencil, onClick: () => setEditing(r) },
                      { label: 'Upload documents', icon: Upload, onClick: () => setUploadFor(r), hidden: (r.documents?.length || 0) >= 5 },
                      { label: 'Dose schedule', icon: Clock, onClick: () => setScheduleFor(r), hidden: !(r.record_type === 'medication' && r.is_ongoing) },
                      { divider: true },
                      { label: 'Delete', icon: Trash2, danger: true, onClick: () => setDeleting(r) },
                    ]}
                  />
                </div>
                {r.documents?.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {r.documents.map((d) => (
                      <li key={d.id} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-2.5 pr-1.5 text-xs">
                        <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                        <a href={storageUrl(d.path)} target="_blank" rel="noreferrer" className="max-w-[12rem] truncate font-medium text-primary-700 hover:underline">
                          {d.original_name}
                        </a>
                        <span className="text-slate-400">{formatBytes(d.size)}</span>
                        <button onClick={() => delDoc.mutate({ r, d })} className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove document">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {r.record_type === 'medication' && r.is_ongoing && (
                  <Button size="xs" variant="soft" icon={Pill} className="mt-4" onClick={() => setScheduleFor(r)}>
                    Manage dose reminders
                  </Button>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}

      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add health record' : 'Edit health record'}
        fields={fields}
        initialValues={initial(editing === 'new' ? null : editing)}
        onSubmit={async (v) => {
          const payload = nullify(v);
          payload.is_ongoing = Boolean(v.is_ongoing);
          if (v.record_type !== 'medication') {
            Object.assign(payload, { medication_name: null, dosage: null, start_date: null, end_date: null, is_ongoing: false });
          }
          if (editing === 'new') await petService.createHealthRecord(pet.id, payload);
          else await petService.updateHealthRecord(pet.id, editing.id, payload);
          toast.success(editing === 'new' ? 'Record added.' : 'Record updated.');
          qc.invalidateQueries({ queryKey: key });
        }}
      />

      <Modal
        open={Boolean(uploadFor)}
        onClose={() => setUploadFor(null)}
        title="Attach documents"
        description={uploadFor?.title}
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadFor(null)}>
              Cancel
            </Button>
            <Button disabled={!files.length} loading={upload.isPending} onClick={() => upload.mutate({ r: uploadFor, f: files })}>
              Upload
            </Button>
          </>
        }
      >
        <FileDropzone
          value={files}
          onChange={setFiles}
          accept="application/pdf,image/jpeg,image/png,image/webp"
          maxFiles={5 - (uploadFor?.documents?.length || 0)}
          maxSizeMb={5}
          hint="PDF, JPG, PNG or WEBP · 5 MB each"
        />
      </Modal>

      <MedicationScheduleModal record={scheduleFor} onClose={() => setScheduleFor(null)} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title="Delete this record?"
        message={`"${deleting?.title}" and its attachments will be removed.`}
        confirmLabel="Delete"
      />
    </div>
  );
}

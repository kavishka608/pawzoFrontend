import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, ImagePlus, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { storageUrl, getErrorMessage } from '@/services/apiClient';
import { Card, CardHeader, Button, ConfirmDialog, FileDropzone, Modal, Badge } from '@/components/ui';
import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { FormModal } from '@/components/forms/FormModal';
import { useListingCategories } from '@/hooks/useCategories';
import { useApiMutation } from '@/hooks/useApi';
import { formatDate, petAge, titleCase } from '@/utils/format';
import { petFields, petInitial, nullify } from '../petForm';

export default function OverviewTab({ pet, onDeleted }) {
  const qc = useQueryClient();
  const { options: typeOptions } = useListingCategories('pet');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);

  const setPet = (updated) => qc.setQueryData(['pets', String(pet.id)], updated);

  const upload = useApiMutation((f) => petService.uploadPhotos(pet.id, f), {
    success: 'Photos uploaded.',
    invalidate: ['pets'],
    onSuccess: (updated) => {
      setPet(updated);
      setFiles([]);
      setUploadOpen(false);
    },
  });
  const removePhoto = useApiMutation((photo) => petService.deletePhoto(pet.id, photo.id), {
    success: 'Photo deleted.',
    invalidate: ['pets'],
    onSuccess: setPet,
  });
  const remove = useApiMutation(() => petService.remove(pet.id), { success: 'Pet deleted.', invalidate: ['pets'], onSuccess: onDeleted });

  const photos = [...(pet.photos || [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((p) => ({ id: p.id, url: storageUrl(p.path), primary: p.is_primary }));
  const remaining = 5 - photos.length;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Photos"
          description={`${photos.length}/5 photos · first upload becomes primary`}
          action={
            remaining > 0 && (
              <Button size="sm" variant="soft" icon={ImagePlus} onClick={() => setUploadOpen(true)}>
                Add
              </Button>
            )
          }
        />
        <PhotoGallery photos={photos} onDelete={(p) => removePhoto.mutate(p)} deleting={removePhoto.isPending} aspect="aspect-square" />
        {photos[0]?.primary && (
          <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Primary photo is shown first.
          </p>
        )}
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader
          title="Profile"
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                Edit
              </Button>
              <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => setDeleting(true)}>
                Delete
              </Button>
            </div>
          }
        />
        <dl className="kv">
          {[
            ['Type', titleCase(pet.type)],
            ['Breed', pet.breed],
            ['Gender', pet.gender ? <Badge tone="primary">{titleCase(pet.gender)}</Badge> : null],
            ['Date of birth', pet.date_of_birth ? formatDate(pet.date_of_birth) : null],
            ['Age', petAge(pet.date_of_birth)],
            ['Colour', pet.color],
            ['Weight', pet.weight ? `${Number(pet.weight)} kg` : null],
            ['Added', formatDate(pet.created_at)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v || '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Characteristics</p>
          <p className="mt-1.5 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{pet.characteristics || 'No notes yet.'}</p>
        </div>
      </Card>

      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${pet.name}`}
        fields={petFields(typeOptions.some((o) => o.value === pet.type) ? typeOptions : [...typeOptions, { value: pet.type, label: titleCase(pet.type) }])}
        initialValues={petInitial(pet)}
        onSubmit={async (values) => {
          const updated = await petService.update(pet.id, nullify(values));
          setPet(updated);
          qc.invalidateQueries({ queryKey: ['pets'], exact: true });
          toast.success('Pet updated.');
        }}
      />

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload photos"
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button loading={upload.isPending} disabled={!files.length} onClick={() => upload.mutate(files)}>
              Upload {files.length ? `(${files.length})` : ''}
            </Button>
          </>
        }
      >
        <FileDropzone value={files} onChange={setFiles} maxFiles={remaining} maxSizeMb={3} hint={`JPG, PNG or WEBP · up to ${remaining} more · 3 MB each`} />
      </Modal>

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate(undefined, { onError: (e) => toast.error(getErrorMessage(e)) })}
        loading={remove.isPending}
        title={`Delete ${pet.name}?`}
        message="The pet profile and its photos will be removed. This cannot be undone from the app."
        confirmLabel="Delete pet"
      />
    </div>
  );
}

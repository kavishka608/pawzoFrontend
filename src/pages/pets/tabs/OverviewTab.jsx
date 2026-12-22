
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
  Pencil,
  Trash2,
  ImagePlus,
  Star,
  PawPrint,
  CalendarDays,
  Palette,
  Users,
  Layers,
  Weight,
  CalendarPlus,
} from 'lucide-react';

import toast from 'react-hot-toast';

import { petService } from '@/services/petService';
import {
  storageUrl,
  getErrorMessage,
} from '@/services/apiClient';

import {
  Card,
  CardHeader,
  Button,
  ConfirmDialog,
  FileDropzone,
  Modal,
  Badge,
} from '@/components/ui';

import { PhotoGallery } from '@/components/shared/PhotoGallery';
import { FormModal } from '@/components/forms/FormModal';
import { useListingCategories } from '@/hooks/useCategories';
import { useApiMutation } from '@/hooks/useApi';

import {
  formatDate,
  petAge,
  titleCase,
} from '@/utils/format';

import {
  petFields,
  petInitial,
  nullify,
} from '../petForm';

// ==========================================
// PROFILE FIELD COMPONENT
// ==========================================

function ProfileField({ label, value, icon: Icon }) {
  return (
    <div className="pawzo-profile-field">
      <span className="pawzo-profile-field-icon">
        <Icon
          className="h-5 w-5"
          strokeWidth={1.9}
          aria-hidden="true"
        />
      </span>

      <div className="pawzo-profile-field-content">
        <dt>{label}</dt>
        <dd>{value || '—'}</dd>
      </div>
    </div>
  );
}

// ==========================================
// MAIN OVERVIEW COMPONENT
// ==========================================

export default function OverviewTab({ pet, onDeleted }) {
  const qc = useQueryClient();

  const { options: typeOptions } =
    useListingCategories('pet');

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);

  // ========================================
  // EXISTING API LOGIC
  // ========================================

  const setPet = (updated) => {
    qc.setQueryData(
      ['pets', String(pet.id)],
      updated
    );
  };

  const upload = useApiMutation(
    (f) => petService.uploadPhotos(pet.id, f),
    {
      success: 'Photos uploaded.',
      invalidate: ['pets'],
      onSuccess: (updated) => {
        setPet(updated);
        setFiles([]);
        setUploadOpen(false);
      },
    }
  );

  const removePhoto = useApiMutation(
    (photo) => petService.deletePhoto(pet.id, photo.id),
    {
      success: 'Photo deleted.',
      invalidate: ['pets'],
      onSuccess: setPet,
    }
  );

  const remove = useApiMutation(
    () => petService.remove(pet.id),
    {
      success: 'Pet deleted.',
      invalidate: ['pets'],
      onSuccess: onDeleted,
    }
  );

  // ========================================
  // EXISTING PHOTO DATA
  // ========================================

  const photos = [...(pet.photos || [])]
    .sort(
      (a, b) =>
        Number(b.is_primary) - Number(a.is_primary)
    )
    .map((p) => ({
      id: p.id,
      url: storageUrl(p.path),
      primary: p.is_primary,
    }));

  const remaining = 5 - photos.length;

  // ========================================
  // PROFILE INFORMATION
  // ========================================

  const profileFields = [
    {
      label: 'Type',
      value: titleCase(pet.type),
      icon: PawPrint,
    },
    {
      label: 'Breed',
      value: pet.breed,
      icon: Layers,
    },
    {
      label: 'Gender',
      value: pet.gender ? (
        <Badge tone="primary">
          {titleCase(pet.gender)}
        </Badge>
      ) : null,
      icon: Users,
    },
    {
      label: 'Date of birth',
      value: pet.date_of_birth
        ? formatDate(pet.date_of_birth)
        : null,
      icon: CalendarDays,
    },
    {
      label: 'Age',
      value: petAge(pet.date_of_birth),
      icon: CalendarDays,
    },
    {
      label: 'Colour',
      value: pet.color,
      icon: Palette,
    },
    {
      label: 'Weight',
      value: pet.weight
        ? `${Number(pet.weight)} kg`
        : null,
      icon: Weight,
    },
    {
      label: 'Added',
      value: formatDate(pet.created_at),
      icon: CalendarPlus,
    },
  ];

  return (
    <>
      {/* ==================================== */}
      {/* PHOTOS + PROFILE GRID */}
      {/* ==================================== */}

      <div className="pawzo-overview-grid">

        {/* ================================== */}
        {/* PHOTOS CARD */}
        {/* ================================== */}

        <Card className="pawzo-overview-photos">
          <CardHeader
            title="Photos"
            description={`${photos.length}/5 photos · first upload becomes primary`}
            action={
              remaining > 0 && (
                <Button
                  size="sm"
                  variant="soft"
                  icon={ImagePlus}
                  onClick={() => setUploadOpen(true)}
                >
                  Add
                </Button>
              )
            }
          />

          {/* Original PhotoGallery functionality */}
          <div className="pawzo-overview-gallery">
            <PhotoGallery
              photos={photos}
              onDelete={(p) => removePhoto.mutate(p)}
              deleting={removePhoto.isPending}
              aspect="aspect-square"
            />
          </div>

          {/* Primary photo message */}
          {photos[0]?.primary && (
            <p className="pawzo-overview-photo-note">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Primary photo is shown first.
            </p>
          )}
        </Card>

        {/* ================================== */}
        {/* PROFILE CARD */}
        {/* ================================== */}

        <Card className="pawzo-overview-profile">
          <CardHeader
            title="Profile"
            action={
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Pencil}
                  onClick={() => setEditing(true)}
                >
                  Edit
                </Button>

                <Button
                  size="sm"
                  variant="danger-ghost"
                  icon={Trash2}
                  onClick={() => setDeleting(true)}
                >
                  Delete
                </Button>
              </div>
            }
          />

          {/* Profile information cards */}
          <dl className="pawzo-profile-grid">
            {profileFields.map((field) => (
              <ProfileField
                key={field.label}
                label={field.label}
                value={field.value}
                icon={field.icon}
              />
            ))}
          </dl>

          {/* Characteristics */}
          <div className="pawzo-profile-characteristics">
            <div className="pawzo-characteristics-heading">
              <span className="pawzo-characteristics-icon">
                <PawPrint
                  className="h-5 w-5"
                  strokeWidth={2}
                />
              </span>

              <p>Characteristics</p>
            </div>

            <p className="pawzo-characteristics-text">
              {pet.characteristics || 'No notes yet.'}
            </p>
          </div>
        </Card>
      </div>

      {/* ==================================== */}
      {/* EDIT PET MODAL */}
      {/* ==================================== */}

      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${pet.name}`}
        fields={petFields(
          typeOptions.some((o) => o.value === pet.type)
            ? typeOptions
            : [
                ...typeOptions,
                {
                  value: pet.type,
                  label: titleCase(pet.type),
                },
              ]
        )}
        initialValues={petInitial(pet)}
        onSubmit={async (values) => {
          const updated = await petService.update(
            pet.id,
            nullify(values)
          );

          setPet(updated);

          qc.invalidateQueries({
            queryKey: ['pets'],
            exact: true,
          });

          toast.success('Pet updated.');
        }}
      />

      {/* ==================================== */}
      {/* UPLOAD PHOTOS MODAL */}
      {/* ==================================== */}

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload photos"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </Button>

            <Button
              loading={upload.isPending}
              disabled={!files.length}
              onClick={() => upload.mutate(files)}
            >
              Upload {files.length ? `(${files.length})` : ''}
            </Button>
          </>
        }
      >
        <FileDropzone
          value={files}
          onChange={setFiles}
          maxFiles={remaining}
          maxSizeMb={3}
          hint={`JPG, PNG or WEBP · up to ${remaining} more · 3 MB each`}
        />
      </Modal>

      {/* ==================================== */}
      {/* DELETE CONFIRMATION */}
      {/* ==================================== */}

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() =>
          remove.mutate(undefined, {
            onError: (e) =>
              toast.error(getErrorMessage(e)),
          })
        }
        loading={remove.isPending}
        title={`Delete ${pet.name}?`}
        message="The pet profile and its photos will be removed. This cannot be undone from the app."
        confirmLabel="Delete pet"
      />
    </>
  );
}

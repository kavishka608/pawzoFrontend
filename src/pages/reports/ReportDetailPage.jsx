
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';

import {
  Phone,
  MessageCircle,
  Pencil,
  Trash2,
  ImagePlus,
  CheckCircle2,
  MapPin,
  CalendarClock,
  CalendarDays,
  User,
  Flag,
  PawPrint,
  ChevronLeft,
  ChevronRight,
  Info,
  FileText,
  Star,
  ExternalLink,
  Maximize2,
  Images,
} from 'lucide-react';

import toast from 'react-hot-toast';

import {
  Card,
  Button,
  StatusBadge,
  ConfirmDialog,
  PageLoader,
  ErrorState,
  Modal,
  FileDropzone,
  Select,
  Alert,
  Badge,
} from '@/components/ui';

import { ReportButton } from '@/components/shared/ReportButton';
import { FormModal } from '@/components/forms/FormModal';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { useApiMutation } from '@/hooks/useApi';
import { getErrorMessage } from '@/services/apiClient';

import {
  formatDateTime,
  titleCase,
  whatsappLink,
} from '@/utils/format';

import { dotIcon } from '@/utils/leafletSetup';

import {
  REPORT_CONFIG,
  reportFields,
  reportInitial,
  reportPayload,
} from './reportConfig';

import MatchesPanel from './MatchesPanel';
import './ReportDetailPage.css';

// ==========================================
// DISPLAY FIELD
// ==========================================

function InfoField({ label, value, icon: Icon }) {
  return (
    <div className="pawzo-rd-field">
      <span className="pawzo-rd-field-icon">
        <Icon size={16} aria-hidden="true" />
      </span>

      <div className="pawzo-rd-field-text">
        <dt>{label}</dt>
        <dd>{value || '—'}</dd>
      </div>
    </div>
  );
}

// ==========================================
// VERIFIED REPORT ENTRY
// ==========================================

export default function ReportDetailPage({ kind }) {
  return (
    <VerifiedGate>
      <ReportDetail
        key={kind}
        cfg={REPORT_CONFIG[kind]}
      />
    </VerifiedGate>
  );
}

// ==========================================
// MAIN REPORT DETAIL COMPONENT
// ==========================================

function ReportDetail({ cfg }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const key = [cfg.queryKey, 'detail', id];

  const {
    data: r,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: key,
    queryFn: () => cfg.service.get(id),
  });

  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState(null);

  // ========================================
  // EXISTING REPORT API OPERATIONS
  // ========================================

  const invalidate = [[cfg.queryKey]];

  const setStatus = useApiMutation(
    (status) => cfg.service.setStatus(id, status),
    {
      success: 'Status updated.',
      invalidate,
      onSuccess: (updated) => {
        qc.setQueryData(key, updated);
      },
    }
  );

  const remove = useApiMutation(
    () => cfg.service.remove(id),
    {
      success: 'Report deleted.',
      invalidate,
      onSuccess: () => navigate(cfg.path),
    }
  );

  const addPhotos = useApiMutation(
    (selectedFiles) => cfg.service.addPhotos(id, selectedFiles),
    {
      success: 'Photos added.',
      invalidate: [key],
      onSuccess: (updated) => {
        if (updated?.photos) {
          qc.setQueryData(key, updated);
        }

        setFiles([]);
        setUploading(false);

        qc.invalidateQueries({
          queryKey: key,
        });
      },
    }
  );

  const delPhoto = useApiMutation(
    (photo) => cfg.service.deletePhoto(id, photo.id),
    {
      success: 'Photo deleted.',
      invalidate: [key],
      onSuccess: () => {
        setPhotoToDelete(null);
        setPreviewOpen(false);
        setSelectedPhoto(0);

        qc.invalidateQueries({
          queryKey: key,
        });
      },
    }
  );

  // ========================================
  // PHOTO STATE
  // ========================================

  const photos = r?.photos || [];

  useEffect(() => {
    setSelectedPhoto((previous) =>
      Math.min(previous, Math.max(photos.length - 1, 0))
    );
  }, [photos.length]);

  // ========================================
  // LOADING AND ERROR
  // ========================================

  if (isLoading) {
    return <PageLoader />;
  }

  if (error) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  if (!r) {
    return (
      <ErrorState
        message="Report not found."
        onRetry={refetch}
      />
    );
  }

  // ========================================
  // REPORT DATA
  // ========================================

  const isOwner = Boolean(r[cfg.ownerFlag]);

  const title =
    r.pet_name ||
    `${titleCase(r.color)} ${titleCase(r.pet_type)}`;

  const remaining = Math.max(0, 5 - photos.length);

  const activeIndex = Math.min(
    selectedPhoto,
    Math.max(photos.length - 1, 0)
  );

  const activePhoto = photos[activeIndex];

  const canDeletePhoto = isOwner && photos.length > 1;

  const latitude = Number(r.latitude);
  const longitude = Number(r.longitude);

  const hasLocation =
    r.latitude != null &&
    r.longitude != null &&
    r.latitude !== '' &&
    r.longitude !== '' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const changePhoto = (direction) => {
    if (photos.length === 0) return;

    setSelectedPhoto((current) =>
      (current + direction + photos.length) % photos.length
    );
  };

  const details = [
    {
      label: 'Type',
      value: titleCase(r.pet_type),
      icon: PawPrint,
    },
    {
      label: 'Breed',
      value: r.breed,
      icon: PawPrint,
    },
    {
      label: 'Gender',
      value: titleCase(r.gender),
      icon: User,
    },
    {
      label: 'Colour',
      value: r.color,
      icon: Star,
    },
    {
      label: 'Age',
      value: r.age_description,
      icon: CalendarDays,
    },
    ...(cfg.hasCondition
      ? [
          {
            label: 'Condition',
            value: <StatusBadge status={r.animal_condition} />,
            icon: Info,
          },
        ]
      : []),
  ];

  return (
    <div className="pawzo-rd-page">

      {/* ================================== */}
      {/* HEADER */}
      {/* ================================== */}

      <header className="pawzo-rd-header">
        <div className="pawzo-rd-heading">

          <Link to={cfg.path} className="pawzo-rd-back">
            <ChevronLeft size={16} />
            {cfg.title}
          </Link>

          <div className="pawzo-rd-heading-line">
            <span className="pawzo-rd-heading-icon">
              <PawPrint size={22} />
            </span>

            <div className="pawzo-rd-heading-copy">
              <span className="pawzo-rd-eyebrow">
                {cfg.singular}
              </span>

              <h1>{title}</h1>
            </div>
          </div>
        </div>

        <div className="pawzo-rd-heading-actions">
          {isOwner ? (
            <>
              <Button
                variant="secondary"
                icon={Pencil}
                onClick={() => setEditing(true)}
              >
                Edit
              </Button>

              <Button
                variant="danger-ghost"
                icon={Trash2}
                onClick={() => setDeleting(true)}
              >
                Delete
              </Button>
            </>
          ) : (
            <ReportButton
              targetType={cfg.complaintTarget}
              targetId={r.id}
              label="Report listing"
              variant="secondary"
            />
          )}
        </div>
      </header>

      {/* MODERATION WARNING */}

      {r.flagged_at && (
        <Alert
          tone="warning"
          icon={Flag}
          title="Flagged by moderators"
          className="mb-3"
        >
          {r.flag_reason}
        </Alert>
      )}

      {/* ================================== */}
      {/* MAIN THREE-COLUMN LAYOUT */}
      {/* ================================== */}

      <div className="pawzo-rd-layout">

        {/* ================================= */}
        {/* COLUMN 1: PHOTOS + SMART MATCHES */}
        {/* ================================= */}

        <div className="pawzo-rd-column pawzo-rd-left-column">

          <Card className="pawzo-rd-card pawzo-rd-gallery-card">

            <div className="pawzo-rd-card-title">
              <span className="pawzo-rd-title-icon">
                <Images size={17} />
              </span>

              <h2>Photos</h2>

              <span className="pawzo-rd-photo-count">
                {photos.length}/5
              </span>
            </div>

            {activePhoto ? (
              <>
                <div className="pawzo-rd-main-photo">

                  <img
                    src={activePhoto.url}
                    alt={`${title} photo ${activeIndex + 1}`}
                  />

                  <button
                    type="button"
                    className="pawzo-rd-expand"
                    onClick={() => setPreviewOpen(true)}
                    aria-label="View photo full size"
                    title="View photo"
                  >
                    <Maximize2 size={16} />
                  </button>

                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="pawzo-rd-photo-prev"
                        onClick={() => changePhoto(-1)}
                        aria-label="Previous photo"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <button
                        type="button"
                        className="pawzo-rd-photo-next"
                        onClick={() => changePhoto(1)}
                        aria-label="Next photo"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                <div
                  className="pawzo-rd-thumbnails"
                  aria-label="Report photos"
                >
                  {photos.map((photo, index) => (
                    <div
                      className="pawzo-rd-thumb-wrap"
                      key={photo.id ?? index}
                    >
                      <button
                        type="button"
                        className={`pawzo-rd-thumb ${
                          index === activeIndex ? 'is-active' : ''
                        }`}
                        onClick={() => setSelectedPhoto(index)}
                        aria-label={`View photo ${index + 1}`}
                        aria-pressed={index === activeIndex}
                      >
                        <img src={photo.url} alt="" />
                      </button>

                      {canDeletePhoto && (
                        <button
                          type="button"
                          className="pawzo-rd-thumb-delete"
                          aria-label={`Delete photo ${index + 1}`}
                          title="Delete this photo"
                          disabled={delPhoto.isPending}
                          onClick={() => setPhotoToDelete(photo)}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="pawzo-rd-no-photo">
                <Images size={28} />
                <span>No photos yet</span>
              </div>
            )}

            {isOwner && (
              <div className="pawzo-rd-photo-actions">
                {remaining > 0 && (
                  <Button
                    size="sm"
                    variant="soft"
                    icon={ImagePlus}
                    onClick={() => setUploading(true)}
                  >
                    Add photos ({remaining} left)
                  </Button>
                )}

                {photos.length === 1 && (
                  <small>
                    Keep at least one photo for this report.
                  </small>
                )}
              </div>
            )}
          </Card>

          {/* SMART MATCHES DIRECTLY BELOW PHOTOS */}

          {cfg.hasMatches && isOwner && (
            <div className="pawzo-rd-matches">
              <MatchesPanel
                cfg={cfg}
                reportId={r.id}
              />
            </div>
          )}
        </div>

        {/* ================================= */}
        {/* COLUMN 2: PET DETAILS */}
        {/* ================================= */}

        <div className="pawzo-rd-column pawzo-rd-middle-column">

          <Card className="pawzo-rd-card pawzo-rd-details-card">

            <div className="pawzo-rd-card-title">
              <span className="pawzo-rd-title-icon">
                <PawPrint size={17} />
              </span>
              <h2>Details</h2>
            </div>

            <dl className="pawzo-rd-detail-fields">
              {details.map((field) => (
                <InfoField
                  key={field.label}
                  {...field}
                />
              ))}
            </dl>

            {r.distinguishing_features && (
              <section className="pawzo-rd-text-block">
                <h3>
                  <Star size={15} />
                  Distinguishing features
                </h3>

                <p>{r.distinguishing_features}</p>
              </section>
            )}

            <section className="pawzo-rd-text-block">
              <h3>
                <FileText size={15} />
                Description
              </h3>

              <p>{r.description || '—'}</p>
            </section>
          </Card>
        </div>

        {/* ================================= */}
        {/* COLUMN 3: REPORT, CONTACT, MAP */}
        {/* ================================= */}

        <div className="pawzo-rd-column pawzo-rd-right-column">

          {/* REPORT STATUS */}

          <Card className="pawzo-rd-card pawzo-rd-status-card">

            <div className="pawzo-rd-card-title">
              <span className="pawzo-rd-title-icon">
                <CalendarClock size={17} />
              </span>
              <h2>Report information</h2>
            </div>

            <div className="pawzo-rd-status-label">
              <span>Status</span>
              <StatusBadge status={r.status} />
            </div>

            <div className="pawzo-rd-meta">
              <CalendarDays size={15} />
              <span>Posted</span>
              <strong>
                {formatDateTime(r.created_at)}
              </strong>
            </div>

            <div className="pawzo-rd-meta">
              <CalendarClock size={15} />
              <span>{cfg.dateLabel}</span>
              <strong>
                {formatDateTime(r[cfg.dateKey])}
              </strong>
            </div>

            <div className="pawzo-rd-meta">
              <MapPin size={15} />
              <span>Location</span>
              <strong>
                {r.location_name || '—'}
              </strong>
            </div>

            {isOwner && (
              <div className="pawzo-rd-status-actions">

                <Select
                  label="Update status"
                  options={cfg.statuses}
                  value={r.status}
                  disabled={setStatus.isPending}
                  onChange={(e) =>
                    setStatus.mutate(e.target.value)
                  }
                />

                {r.status === 'open' && (
                  <Button
                    variant="success"
                    icon={CheckCircle2}
                    className="w-full"
                    loading={setStatus.isPending}
                    onClick={() =>
                      setStatus.mutate(cfg.resolvedStatus)
                    }
                  >
                    Mark as {cfg.resolvedStatus}
                  </Button>
                )}
              </div>
            )}
          </Card>

          {/* ================================= */}
          {/* CONTACT - MOVED ABOVE LOCATION */}
          {/* ================================= */}

          <Card className="pawzo-rd-card pawzo-rd-contact-card">

            <div className="pawzo-rd-card-title">
              <span className="pawzo-rd-title-icon">
                <User size={17} />
              </span>
              <h2>Contact</h2>
            </div>

            <p className="pawzo-rd-contact-name">
              {r.contact_name}
            </p>

            <div className="pawzo-rd-contact-actions">
              <Button
                as="a"
                href={`tel:${r.contact_phone}`}
                variant="secondary"
                icon={Phone}
              >
                {r.contact_phone}
              </Button>

              {r.whatsapp_number && (
                <Button
                  as="a"
                  href={whatsappLink(r.whatsapp_number)}
                  target="_blank"
                  rel="noreferrer"
                  variant="success"
                  icon={MessageCircle}
                >
                  WhatsApp
                </Button>
              )}
            </div>
          </Card>

          {/* ================================= */}
          {/* LOCATION - BELOW CONTACT */}
          {/* ================================= */}

          <Card
            padded={false}
            className="pawzo-rd-card pawzo-rd-map-card"
          >
            <div className="pawzo-rd-map-title">
              <MapPin size={16} />
              <h2>Location</h2>
            </div>

            {hasLocation ? (
              <>
                <MapContainer
                  key={`${latitude}-${longitude}`}
                  center={[latitude, longitude]}
                  zoom={15}
                  scrollWheelZoom={false}
                  className="pawzo-rd-map"
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <Marker
                    position={[latitude, longitude]}
                    icon={dotIcon(cfg.color)}
                  />
                </MapContainer>

                <div className="pawzo-rd-map-footer">
                  <span>
                    {latitude.toFixed(5)},{' '}
                    {longitude.toFixed(5)}
                  </span>

                  <a
                    href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Maps
                    <ExternalLink size={13} />
                  </a>
                </div>
              </>
            ) : (
              <p className="pawzo-rd-no-location">
                Location coordinates unavailable.
              </p>
            )}
          </Card>

          {/* ORIGINAL NEARBY LINK */}

          <Link to="/map" className="pawzo-rd-nearby">
            <MapPin size={15} />
            See nearby reports on the map →
          </Link>

          {isOwner && (
            <div className="pawzo-rd-owner">
              <Badge tone="violet">
                You created this report
              </Badge>
            </div>
          )}

        </div>
      </div>

      {/* ================================== */}
      {/* EDIT REPORT MODAL */}
      {/* ================================== */}

      <FormModal
        open={editing}
        onClose={() => setEditing(false)}
        title={`Edit ${cfg.singular}`}
        size="xl"
        fields={reportFields(cfg, { isNew: false })}
        initialValues={reportInitial(cfg, r)}
        onSubmit={async (values) => {
          const updated = await cfg.service.update(
            id,
            reportPayload(cfg, values, { isNew: false })
          );

          qc.setQueryData(key, updated);

          qc.invalidateQueries({
            queryKey: [cfg.queryKey],
            exact: false,
          });

          toast.success('Report updated.');
        }}
      />

      {/* ================================== */}
      {/* ADD PHOTOS MODAL */}
      {/* ================================== */}

      <Modal
        open={uploading}
        onClose={() => setUploading(false)}
        title="Add photos"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setUploading(false)}
            >
              Cancel
            </Button>

            <Button
              disabled={!files.length || addPhotos.isPending}
              loading={addPhotos.isPending}
              onClick={() => addPhotos.mutate(files)}
            >
              Upload
            </Button>
          </>
        }
      >
        <FileDropzone
          value={files}
          onChange={setFiles}
          maxFiles={remaining}
          maxSizeMb={5}
        />
      </Modal>

      {/* ================================== */}
      {/* FULL PHOTO PREVIEW */}
      {/* ================================== */}

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`${title} — photo ${activeIndex + 1} of ${photos.length}`}
      >
        {activePhoto && (
          <div className="pawzo-rd-preview">
            <img
              src={activePhoto.url}
              alt={`${title} photo ${activeIndex + 1}`}
            />

            {photos.length > 1 && (
              <div className="pawzo-rd-preview-nav">
                <Button
                  variant="secondary"
                  icon={ChevronLeft}
                  onClick={() => changePhoto(-1)}
                >
                  Previous
                </Button>

                <Button
                  variant="secondary"
                  icon={ChevronRight}
                  onClick={() => changePhoto(1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ================================== */}
      {/* DELETE PHOTO CONFIRMATION */}
      {/* ================================== */}

      <ConfirmDialog
        open={Boolean(photoToDelete)}
        onClose={() => setPhotoToDelete(null)}
        onConfirm={() => {
          if (photoToDelete && canDeletePhoto) {
            delPhoto.mutate(photoToDelete);
          }
        }}
        loading={delPhoto.isPending}
        title="Delete this photo?"
        message="This photo will be permanently removed from the report."
        confirmLabel="Delete photo"
      />

      {/* ================================== */}
      {/* DELETE REPORT CONFIRMATION */}
      {/* ================================== */}

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        title="Delete this report?"
        message="The report and its photos will be removed permanently."
        confirmLabel="Delete report"
      />

    </div>
  );
}

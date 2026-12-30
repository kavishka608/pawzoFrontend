import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Building2, Pencil, Trash2, FileText, X, Phone, Mail, Globe, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, Button, StatusBadge, EmptyState, Skeleton, ConfirmDialog, Alert, Input, Badge } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { BusinessDocumentDownload } from '@/components/shared/BusinessDocumentDownload';
import { businessService } from '@/services/commerceService';
import { useApiMutation } from '@/hooks/useApi';
import { useBusinessTypes } from '@/hooks/useCategories';
import { formatDate } from '@/utils/format';

const DOC_TYPES = ['Business registration', 'Owner NIC / ID', 'Veterinary licence', 'Premises photo', 'Other'];

function DocumentsField({ values, setValue, errors }) {
  const docs = values.documents || [];
  const update = (i, patch) => setValue('documents', docs.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">
        Verification documents <span className="text-rose-500">*</span>
      </p>
      <p className="text-xs text-slate-500">1–5 files · PDF, JPG, PNG or WEBP · 10 MB each</p>
      {docs.map((d, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center">
          <Input list="doc-types" placeholder="Document type" value={d.type} onChange={(e) => update(i, { type: e.target.value })} className="sm:w-56" aria-label="Document type" maxLength={100} />
          <label className="flex flex-1 cursor-pointer items-center gap-2 truncate rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <FileText className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{d.file ? d.file.name : 'Choose file…'}</span>
            <input
              type="file"
              className="hidden"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && f.size > 10 * 1024 * 1024) {
                  toast.error('Each document must be 10 MB or smaller.');
                  return;
                }
                update(i, { file: f || null });
              }}
            />
          </label>
          {docs.length > 1 && (
            <button type="button" onClick={() => setValue('documents', docs.filter((_, idx) => idx !== i))} className="self-end rounded-lg p-2 text-slate-400 hover:bg-slate-100 sm:self-auto" aria-label="Remove document">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}
      <datalist id="doc-types">
        {DOC_TYPES.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {docs.length < 5 && (
        <Button size="sm" variant="ghost" icon={Plus} onClick={() => setValue('documents', [...docs, { type: '', file: null }])}>
          Add another document
        </Button>
      )}
      {errors.documents && <p className="text-xs font-medium text-rose-600">{errors.documents}</p>}
    </div>
  );
}

const baseFields = (types, isNew, includeDocuments = isNew) => [
  ...(isNew ? [{ name: 'business_type_id', label: 'Business type', type: 'select', required: true, options: types }] : []),
  { name: 'name', label: 'Business name', required: true, maxLength: 255 },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, maxLength: 20, pattern: /^(?:0[1-9][0-9]{8}|\+94[1-9][0-9]{8})$/, patternMessage: 'Enter a valid Sri Lankan phone number, e.g. 0771234567 or +94771234567.' },
  { name: 'email', label: 'Email', type: 'email', required: true, maxLength: 255 },
  { name: 'website', label: 'Website', type: 'url', maxLength: 255, placeholder: 'https://', pattern: /^https?:\/\/.+/, patternMessage: 'Enter a full URL starting with http(s)://' },
  { name: 'address', label: 'Address', maxLength: 255, span: 2 },
  { name: 'city', label: 'City', maxLength: 100 },
  { name: 'district', label: 'District', maxLength: 100 },
  { name: 'description', label: 'About the business', type: 'textarea', maxLength: 5000 },
  ...(includeDocuments
    ? [
        {
          name: 'documents',
          type: 'custom',
          render: (ctx) => <DocumentsField {...ctx} />,
          validate: (docs) => {
            if (docs.length > 5) return 'Upload no more than 5 documents.';
            if (docs.some((d) => !d.type.trim() || !d.file)) return 'Each document needs a type and a file.';
            if (docs.some((d) => d.file.size > 10 * 1024 * 1024)) return 'Each document must be 10 MB or smaller.';
            if (docs.some((d) => !/\.(pdf|jpe?g|png|webp)$/i.test(d.file.name))) return 'Choose a PDF, JPG, JPEG, PNG or WEBP file.';
            return undefined;
          },
          required: true,
          label: 'Documents',
        },
      ]
    : []),
];

const initial = (b) => ({
  business_type_id: '',
  name: b?.name || '',
  phone: b?.phone || '',
  email: b?.email || '',
  website: b?.website || '',
  address: b?.address || '',
  city: b?.city || '',
  district: b?.district || '',
  description: b?.description || '',
  documents: [{ type: 'Business registration', file: null }],
});

export default function BusinessesPage() {
  return (
    <>
      <PageHeader
        title="My business"
        description="Get verified to sell products, list pets for sale and publish pet services."
      />
      <Businesses />
    </>
  );
}

function Businesses() {
  const qc = useQueryClient();
  const types = useBusinessTypes();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [resubmitting, setResubmitting] = useState(null);
  const resubmittingRef = useRef(false);
  const [deleting, setDeleting] = useState(null);
  const { data, isLoading } = useQuery({ queryKey: ['businesses'], queryFn: businessService.list });
  const del = useApiMutation((b) => businessService.remove(b.id), { success: 'Business deleted.', invalidate: [['businesses']], onSuccess: () => setDeleting(null) });
  const mine = data?.my_businesses || [];
  const publicList = data?.public_businesses || [];

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <Button icon={Plus} onClick={() => setCreating(true)}>
          Apply for verification
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-48 rounded-2xl" />
      ) : mine.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="No business yet"
            description="Submit your business with registration documents. An admin reviews every application."
            action={
              <Button icon={Plus} onClick={() => setCreating(true)}>
                Start application
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {mine.map((b) => (
            <Card key={b.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
                    <Building2 className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900">{b.name}</h3>
                    <p className="text-sm text-slate-500">{b.business_type?.name}</p>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>
              {b.status === 'rejected' && b.rejection_reason && (
                <Alert tone="error" className="mt-4" title="Application rejected">
                  {b.rejection_reason}
                </Alert>
              )}
              {b.status === 'pending' && (
                <Alert tone="warning" className="mt-4">
                  Submitted {formatDate(b.submitted_at)} — waiting for admin review.
                </Alert>
              )}
              <ul className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {b.phone}</li>
                <li className="flex items-center gap-2 truncate"><Mail className="h-4 w-4 text-slate-400" /> {b.email}</li>
                {b.website && <li className="flex items-center gap-2 truncate"><Globe className="h-4 w-4 text-slate-400" /> {b.website}</li>}
                {(b.city || b.address) && <li className="flex items-center gap-2 truncate"><MapPin className="h-4 w-4 text-slate-400" /> {[b.address, b.city, b.district].filter(Boolean).join(', ')}</li>}
              </ul>
              {b.documents?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {b.documents.map((d) => (
                    <BusinessDocumentDownload key={d.id} businessId={b.id} documentInfo={d} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-primary-200">
                      <FileText className="h-3.5 w-3.5" /> {d.document_type}
                    </BusinessDocumentDownload>
                  ))}
                </div>
              )}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {b.status === 'rejected' && (
                  <Button size="sm" onClick={() => setResubmitting(b)}>
                    Resubmit for verification
                  </Button>
                )}
                {b.status !== 'approved' && (
                  <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditing(b)}>
                    Edit details
                  </Button>
                )}
                <Button size="sm" variant="danger-ghost" icon={Trash2} onClick={() => setDeleting(b)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {publicList.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Verified businesses on Pawzo</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {publicList.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-soft">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Building2 className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-800">{b.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {b.business_type?.name}
                    {b.city && ` · ${b.city}`}
                  </p>
                </div>
                <Badge tone="green" className="ml-auto">Verified</Badge>
              </div>
            ))}
          </div>
        </section>
      )}

      <FormModal
        open={Boolean(resubmitting)}
        onClose={() => { if (!resubmittingRef.current) setResubmitting(null); }}
        title="Resubmit for verification"
        size="xl"
        fields={baseFields(types, false, true)}
        initialValues={initial(resubmitting)}
        submitLabel="Resubmit for verification"
        notice={resubmitting && (
          <div className="space-y-3">
            {resubmitting.rejection_reason && <Alert tone="error" title="Application rejected">{resubmitting.rejection_reason}</Alert>}
            <Alert tone="warning">Upload a complete replacement set. Existing documents will be replaced after successful resubmission.</Alert>
            {resubmitting.documents?.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Existing verification documents</p>
                <div className="flex flex-wrap gap-2">
                  {resubmitting.documents.map((d) => (
                    <BusinessDocumentDownload key={d.id} businessId={resubmitting.id} documentInfo={d} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-primary-200">
                      <FileText className="h-3.5 w-3.5" /> {d.document_type}
                    </BusinessDocumentDownload>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        onSubmit={async (v) => {
          if (resubmittingRef.current) throw new Error('Submission already in progress.');
          resubmittingRef.current = true;
          try {
            const { business_type_id, documents, ...details } = v;
            const result = await businessService.resubmit(resubmitting.id, { ...details, documents: documents.map((d) => ({ type: d.type.trim(), file: d.file })) });
            qc.setQueryData(['businesses'], (current) => current && ({
              ...current,
              my_businesses: current.my_businesses?.map((b) => b.id === result.business.id ? result.business : b),
            }));
            toast.success('Application resubmitted — awaiting admin approval.');
            qc.invalidateQueries({ queryKey: ['businesses'] });
          } finally {
            resubmittingRef.current = false;
          }
        }}
      />
      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        title="Apply for business verification"
        size="xl"
        fields={baseFields(types, true)}
        initialValues={initial()}
        submitLabel="Submit application"
        onSubmit={async (v) => {
          await businessService.create({ ...v, documents: v.documents.map((d) => ({ type: d.type.trim(), file: d.file })) });
          toast.success('Application submitted — awaiting admin approval.');
          qc.invalidateQueries({ queryKey: ['businesses'] });
        }}
      />
      <FormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit business"
        fields={baseFields(types, false)}
        initialValues={initial(editing)}
        onSubmit={async (v) => {
          // eslint-disable-next-line no-unused-vars
          const { documents, business_type_id, ...rest } = v;
          await businessService.update(editing.id, Object.fromEntries(Object.entries(rest).map(([k, x]) => [k, x === '' ? null : x])));
          toast.success('Business updated.');
          qc.invalidateQueries({ queryKey: ['businesses'] });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => del.mutate(deleting)}
        loading={del.isPending}
        title={`Delete ${deleting?.name}?`}
        message="Its documents will be removed. Listings that depend on this business may stop working."
        confirmLabel="Delete"
      />
    </div>
  );
}

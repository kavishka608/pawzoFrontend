import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QrCode, Copy, Download, ShieldOff, RefreshCw, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { petService } from '@/services/petService';
import { getFieldErrors } from '@/services/apiClient';
import { Card, CardHeader, Button, Checkbox, Input, Spinner, ConfirmDialog, Alert, Badge } from '@/components/ui';
import { useApiMutation } from '@/hooks/useApi';
import { HEALTH_QR_SECTIONS } from '@/utils/constants';
import { formatDate, formatDateTime } from '@/utils/format';

/** The API returns a backend URL; the shareable link points to this app's /share/:token page. */
const shareLink = (token) => `${window.location.origin}/share/${token}`;

export default function HealthQrTab({ pet }) {
  const qc = useQueryClient();
  const key = ['pets', pet.id, 'health-qr'];
  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => petService.getHealthQr(pet.id) });
  const [include, setInclude] = useState({ pet_details: true, vaccinations: true, medical_history: true, medications: true, characteristics: false });
  const [expiresAt, setExpiresAt] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const generate = useApiMutation(() => petService.generateHealthQr(pet.id, { include, expires_at: expiresAt || null }), {
    success: 'Health QR generated.',
    onSuccess: (res) => {
      qc.setQueryData(key, res);
      setShowForm(false);
    },
    onError: (e) => setErrors(getFieldErrors(e)),
  });
  const revoke = useApiMutation(() => petService.revokeHealthQr(pet.id), {
    success: 'Share link revoked.',
    onSuccess: () => {
      qc.setQueryData(key, { share: null });
      setConfirmRevoke(false);
    },
  });

  const active = data?.share && data?.token;
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink(data.token));
      toast.success('Link copied.');
    } catch {
      toast.error('Could not copy — select the link manually.');
    }
  };

  if (isLoading) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }

  const form = (
    <Card>
      <CardHeader title={active ? 'Regenerate share link' : 'Create a share link'} description="Choose what a vet, sitter or shelter can see. Regenerating replaces the old link." icon={QrCode} />
      <div className="grid gap-3 sm:grid-cols-2">
        {HEALTH_QR_SECTIONS.map((s) => (
          <Checkbox key={s.key} label={s.label} checked={include[s.key]} onChange={(e) => setInclude((p) => ({ ...p, [s.key]: e.target.checked }))} />
        ))}
      </div>
      {errors.include && <p className="mt-2 text-xs font-medium text-rose-600">{errors.include}</p>}
      <Input className="mt-5 max-w-xs" label="Expires on (optional)" type="date" min={tomorrow} value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} error={errors.expires_at} />
      <div className="mt-5 flex gap-2">
        <Button
          icon={QrCode}
          loading={generate.isPending}
          onClick={() => {
            if (!Object.values(include).some(Boolean)) {
              setErrors({ include: 'At least one section must be included.' });
              return;
            }
            setErrors({});
            generate.mutate();
          }}
        >
          Generate QR
        </Button>
        {active && (
          <Button variant="secondary" onClick={() => setShowForm(false)}>
            Cancel
          </Button>
        )}
      </div>
    </Card>
  );

  if (!active || showForm) return form;

  const share = data.share;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
      <Card className="flex flex-col items-center text-center">
        <img src={data.qr_image} alt={`Health QR for ${pet.name}`} className="h-64 w-64 rounded-xl border border-slate-100" />
        <p className="mt-3 text-sm text-slate-500">Scan to view {pet.name}&apos;s shared health record</p>
        <Button as="a" href={data.qr_image} download={`${pet.name}-health-qr.png`} variant="secondary" icon={Download} className="mt-4">
          Download PNG
        </Button>
      </Card>
      <Card>
        <CardHeader title="Active share link" icon={Eye} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input readOnly value={shareLink(data.token)} className="flex-1" onFocus={(e) => e.target.select()} aria-label="Share link" />
          <Button variant="secondary" icon={Copy} onClick={copy}>
            Copy
          </Button>
        </div>
        <dl className="kv mt-6">
          <div>
            <dt>Created</dt>
            <dd>{formatDate(share.created_at)}</dd>
          </div>
          <div>
            <dt>Expires</dt>
            <dd>{share.expires_at ? formatDate(share.expires_at) : 'Never'}</dd>
          </div>
          <div>
            <dt>Views</dt>
            <dd>{share.view_count ?? 0}</dd>
          </div>
          <div>
            <dt>Last viewed</dt>
            <dd>{share.last_viewed_at ? formatDateTime(share.last_viewed_at) : '—'}</dd>
          </div>
        </dl>
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Included sections</p>
          <div className="flex flex-wrap gap-2">
            {HEALTH_QR_SECTIONS.filter((s) => share.include?.[s.key]).map((s) => (
              <Badge key={s.key} tone="primary">
                {s.label}
              </Badge>
            ))}
          </div>
        </div>
        <Alert tone="info" className="mt-6">
          Anyone with this link can view the selected sections until it expires or you revoke it.
        </Alert>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="secondary" icon={RefreshCw} onClick={() => setShowForm(true)}>
            Regenerate
          </Button>
          <Button variant="danger-ghost" icon={ShieldOff} onClick={() => setConfirmRevoke(true)}>
            Revoke link
          </Button>
        </div>
      </Card>
      <ConfirmDialog
        open={confirmRevoke}
        onClose={() => setConfirmRevoke(false)}
        onConfirm={() => revoke.mutate()}
        loading={revoke.isPending}
        title="Revoke share link?"
        message="The QR code and link will stop working immediately."
        confirmLabel="Revoke"
      />
    </div>
  );
}

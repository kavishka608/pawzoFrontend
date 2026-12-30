import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Check, X, Eye, FileText, Building2 } from 'lucide-react';
import { PageHeader, DataTable, StatusBadge, Button, ConfirmDialog, Modal, Spinner, Badge, EmptyState } from '@/components/ui';
import { BusinessDocumentDownload } from '@/components/shared/BusinessDocumentDownload';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { useApiMutation } from '@/hooks/useApi';
import { formatBytes, formatDate, formatDateTime, normalizePage } from '@/utils/format';
import { ApprovalTabs } from './ApprovalQueue';

export default function AdminBusinessesPage() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [action, setAction] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'businesses', status, page], queryFn: () => adminService.businesses({ status, page }), placeholderData: keepPreviousData });
  const { data: stats } = useQuery({ queryKey: ['admin', 'businesses', 'stats'], queryFn: adminService.businessStats });
  const p = normalizePage(data);
  const opts = { invalidate: [['admin', 'businesses'], ['admin', 'dashboard']], onSuccess: () => { setAction(null); setViewing(null); } };
  const approve = useApiMutation((b) => adminService.approveBusiness(b.id), opts);
  const reject = useApiMutation(({ b, reason }) => adminService.rejectBusiness(b.id, reason), opts);

  return (
    <>
      <PageHeader title="Business verification" description="Review documents before businesses can sell or list services." />
      <div className="mb-4">
        <ApprovalTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} stats={stats} />
      </div>
      <DataTable
        loading={isLoading}
        error={error && getErrorMessage(error)}
        onRetry={refetch}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={Building2} title="Nothing to review" />}
        columns={[
          { key: 'name', header: 'Business', render: (b) => <span><span className="font-semibold text-slate-900">{b.name}</span><span className="block text-xs text-slate-500">{b.business_type?.name}</span></span> },
          { key: 'owner', header: 'Owner', render: (b) => <span className="text-sm">{b.user?.name}<span className="block text-xs text-slate-400">{b.user?.email}</span></span> },
          { key: 'docs', header: 'Docs', hideOnMobile: true, render: (b) => <Badge tone="gray">{b.documents?.length || 0} files</Badge> },
          { key: 'submitted_at', header: 'Submitted', hideOnMobile: true, render: (b) => formatDate(b.submitted_at) },
          { key: 'status', header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (b) => (
              <div className="flex justify-end gap-1.5">
                <Button size="xs" variant="secondary" icon={Eye} onClick={() => setViewing(b)}>
                  Review
                </Button>
              </div>
            ),
          },
        ]}
      />
      <BusinessModal business={viewing} onClose={() => setViewing(null)} onApprove={() => setAction({ type: 'approve', b: viewing })} onReject={() => setAction({ type: 'reject', b: viewing })} />
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        tone={action?.type === 'approve' ? 'primary' : 'danger'}
        title={action?.type === 'approve' ? `Approve ${action?.b.name}?` : `Reject ${action?.b.name}?`}
        message={action?.type === 'approve' ? 'The owner will be notified and can start listing.' : undefined}
        reasonLabel={action?.type === 'reject' ? 'Reason (sent to the owner)' : undefined}
        confirmLabel={action?.type === 'approve' ? 'Approve' : 'Reject'}
        loading={approve.isPending || reject.isPending}
        onConfirm={(reason) => (action.type === 'approve' ? approve.mutate(action.b) : reject.mutate({ b: action.b, reason }))}
      />
    </>
  );
}

function BusinessModal({ business, onClose, onApprove, onReject }) {
  const { data: b, isLoading } = useQuery({ queryKey: ['admin', 'businesses', 'detail', business?.id], queryFn: () => adminService.business(business.id), enabled: Boolean(business) });
  return (
    <Modal
      open={Boolean(business)}
      onClose={onClose}
      title={business?.name}
      description={business?.business_type?.name}
      size="lg"
      footer={
        b?.status === 'pending' && (
          <>
            <Button variant="danger-ghost" icon={X} onClick={onReject}>
              Reject
            </Button>
            <Button variant="success" icon={Check} onClick={onApprove}>
              Approve
            </Button>
          </>
        )
      }
    >
      {isLoading || !b ? (
        <div className="grid place-items-center py-10"><Spinner /></div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-2"><StatusBadge status={b.status} />{b.approved_by && <span className="text-xs text-slate-500">by {b.approved_by?.name} · {formatDateTime(b.approved_at)}</span>}</div>
          {b.rejection_reason && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">Rejected: {b.rejection_reason}</p>}
          <dl className="kv">
            {[['Owner', `${b.user?.name} (${b.user?.email})`], ['Phone', b.phone], ['Email', b.email], ['Website', b.website], ['Address', [b.address, b.city, b.district].filter(Boolean).join(', ')], ['Submitted', formatDateTime(b.submitted_at)]].map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd className="break-words">{v || '—'}</dd></div>
            ))}
          </dl>
          {b.description && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{b.description}</p>}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Documents</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {b.documents?.map((d) => (
                <li key={d.id}>
                  <BusinessDocumentDownload businessId={b.id} documentInfo={d} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-primary-300 hover:bg-primary-50/30">
                    <FileText className="h-5 w-5 text-primary-600" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-800">{d.document_type}</span>
                      <span className="block truncate text-xs text-slate-500">{d.original_name} · {formatBytes(d.file_size)}</span>
                    </span>
                  </BusinessDocumentDownload>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
}

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DataTable, StatusBadge, Button, EmptyState } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { complaintService } from '@/services/communityService';
import { COMPLAINT_REASONS, COMPLAINT_TARGETS } from '@/utils/constants';
import { formatDate, normalizePage, titleCase } from '@/utils/format';

export default function ComplaintsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ['complaints', 'mine', page], queryFn: () => complaintService.mine({ page }) });
  const p = normalizePage(data);

  return (
    <>
      <PageHeader
        title="Complaints"
        description="Reports you've submitted to the moderation team and their outcomes."
        actions={
          <Button icon={Plus} onClick={() => setOpen(true)}>
            New complaint
          </Button>
        }
      />
      <DataTable
        loading={isLoading}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={Flag} title="No complaints" description="Use “Report” on any listing, or create one here." />}
        columns={[
          { key: 'target', header: 'Target', render: (c) => `${titleCase(String(c.target_type).split('\\').pop())} #${c.target_id}` },
          { key: 'reason', header: 'Reason', render: (c) => titleCase(c.reason) },
          { key: 'description', header: 'Details', hideOnMobile: true, render: (c) => <span className="line-clamp-2 max-w-xs text-sm text-slate-600">{c.description}</span> },
          { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
          { key: 'closed_at', header: 'Closed', hideOnMobile: true, render: (c) => (c.closed_at ? formatDate(c.closed_at) : '—') },
          { key: 'created_at', header: 'Submitted', render: (c) => formatDate(c.created_at) },
        ]}
      />
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="Submit a complaint"
        description="Tell us what you're reporting. You'll find IDs in each page's URL."
        size="md"
        initialValues={{ target_type: '', target_id: '', reason: '', description: '' }}
        fields={[
          { name: 'target_type', label: 'What are you reporting?', type: 'select', required: true, options: COMPLAINT_TARGETS },
          { name: 'target_id', label: 'ID', type: 'number', required: true, min: 1, step: '1' },
          { name: 'reason', label: 'Reason', type: 'select', required: true, options: COMPLAINT_REASONS, span: 2 },
          { name: 'description', label: 'Description', type: 'textarea', required: true, maxLength: 3000 },
        ]}
        submitLabel="Submit"
        onSubmit={async (v) => {
          const res = await complaintService.create({ ...v, target_id: Number(v.target_id) });
          toast.success(res.message || 'Complaint submitted.');
          qc.invalidateQueries({ queryKey: ['complaints'] });
        }}
      />
    </>
  );
}

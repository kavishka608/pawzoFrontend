import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Megaphone, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, DataTable, Button, Badge, EmptyState } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { adminService } from '@/services/adminService';
import { formatDateTime, normalizePage } from '@/utils/format';

const uuid = () =>
  crypto.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

export default function AdminAnnouncementsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [requestId, setRequestId] = useState(uuid);
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'announcements', page], queryFn: () => adminService.announcements({ page }) });
  const p = normalizePage(data);

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Send an in-app notification to everyone, or to specific users."
        actions={
          <Button
            icon={Megaphone}
            onClick={() => {
              setRequestId(uuid());
              setOpen(true);
            }}
          >
            New announcement
          </Button>
        }
      />
      <DataTable
        loading={isLoading}
        rows={p.items}
        pagination={p}
        onPageChange={setPage}
        empty={<EmptyState icon={Megaphone} title="No announcements sent yet" />}
        columns={[
          { key: 'title', header: 'Title', render: (a) => <span className="font-semibold text-slate-900">{a.title}</span> },
          { key: 'body', header: 'Message', hideOnMobile: true, render: (a) => <span className="line-clamp-2 max-w-md text-sm text-slate-600">{a.body}</span> },
          { key: 'audience', header: 'Audience', render: (a) => <Badge tone={a.audience === 'all' ? 'primary' : 'violet'}>{a.audience === 'all' ? 'Everyone' : `${a.user_ids?.length || 0} users`}</Badge> },
          { key: 'recipient_count', header: 'Delivered', render: (a) => a.recipient_count ?? '—' },
          { key: 'created_at', header: 'Sent', hideOnMobile: true, render: (a) => formatDateTime(a.created_at) },
        ]}
      />
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="New announcement"
        description="Rate-limited to 5 per minute. Re-submitting the same form won't send twice."
        size="lg"
        initialValues={{ title: '', body: '', audience: 'all', user_ids: '' }}
        submitLabel="Send"
        fields={[
          { name: 'title', label: 'Title', required: true, maxLength: 150, span: 2 },
          { name: 'body', label: 'Message', type: 'textarea', required: true, maxLength: 3000 },
          { name: 'audience', label: 'Audience', type: 'select', required: true, options: [{ value: 'all', label: 'All active users' }, { value: 'selected', label: 'Selected user IDs' }], placeholder: undefined },
          {
            name: 'user_ids',
            label: 'User IDs (comma separated)',
            required: (v) => v.audience === 'selected',
            hidden: (v) => v.audience !== 'selected',
            pattern: /^\s*\d+(\s*,\s*\d+)*\s*$/,
            patternMessage: 'Enter numeric IDs separated by commas.',
          },
        ]}
        onSubmit={async (v) => {
          const payload = { request_id: requestId, title: v.title, body: v.body, audience: v.audience };
          if (v.audience === 'selected') payload.user_ids = [...new Set(v.user_ids.split(',').map((x) => Number(x.trim())).filter(Boolean))];
          const res = await adminService.sendAnnouncement(payload);
          toast.success(res.message || 'Announcement sent.');
          qc.invalidateQueries({ queryKey: ['admin', 'announcements'] });
        }}
      />
      <span className="hidden">
        <Send />
      </span>
    </>
  );
}

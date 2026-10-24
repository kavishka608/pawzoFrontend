import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { Bell, CheckCheck, Trash2, GitCompare, Syringe, Pill, HeartPulse, Inbox, BadgeCheck, BadgeX, Megaphone, Scissors } from 'lucide-react';
import { PageHeader, Card, Button, Segmented, Select, EmptyState, Skeleton, Pagination } from '@/components/ui';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { notificationService } from '@/services/communityService';
import { useApiMutation } from '@/hooks/useApi';
import { NOTIFICATION_TYPES } from '@/utils/constants';
import { normalizePage, timeAgo } from '@/utils/format';
import { cn } from '@/components/ui/cn';

const ICONS = {
  smart_match_found: GitCompare,
  vaccination_reminder: Syringe,
  medicine_reminder: Pill,
  health_reminder: HeartPulse,
  rental_request: Inbox,
  business_approved: BadgeCheck,
  business_rejected: BadgeX,
  admin_announcement: Megaphone,
  service_approved: Scissors,
  service_rejected: Scissors,
  service_removed: Scissors,
};

/** Converts a backend action_url (often an /api/... URL) into an in-app route when possible. */
function toAppRoute(n) {
  const url = n.action_url || '';
  const m = url.match(/\/(?:api\/)?(lost-pets|found-pets|stray-reports|services|rentals|pets)\/(\d+)/);
  if (m) return `/${m[1]}/${m[2]}`;
  if (n.type === 'rental_request') return '/rental-requests';
  if (n.type?.startsWith('business_')) return '/businesses';
  if (n.data?.lost_pet_report_id) return `/lost-pets/${n.data.lost_pet_report_id}`;
  if (n.data?.pet_id) return `/pets/${n.data.pet_id}`;
  return null;
}

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notifications" description="Matches, reminders, approvals and announcements." />
      <VerifiedGate>
        <Notifications />
      </VerifiedGate>
    </>
  );
}

function Notifications() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['notifications', { status, type, page }],
    queryFn: () => notificationService.list({ status, type, page, per_page: 15 }),
    placeholderData: keepPreviousData,
  });
  const inv = { invalidate: [['notifications']] };
  const markRead = useApiMutation((n) => notificationService.markRead(n.id), { ...inv, success: null });
  const markAll = useApiMutation(notificationService.markAllRead, inv);
  const remove = useApiMutation((n) => notificationService.remove(n.id), { ...inv, success: 'Notification deleted.' });
  const p = normalizePage(data);

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          options={[
            { value: '', label: 'All' },
            { value: 'unread', label: 'Unread' },
            { value: 'read', label: 'Read' },
          ]}
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
        <div className="flex gap-2">
          <Select aria-label="Type" options={NOTIFICATION_TYPES} placeholder="All types" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} selectClassName="sm:w-56" />
          <Button variant="secondary" icon={CheckCheck} loading={markAll.isPending} onClick={() => markAll.mutate()}>
            Mark all read
          </Button>
        </div>
      </div>
      <Card padded={false}>
        {isLoading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : p.items.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {p.items.map((n) => {
              const Icon = ICONS[n.type] || Bell;
              const route = toAppRoute(n);
              return (
                <li key={n.id} className={cn('group flex items-start gap-4 px-5 py-4 transition', !n.is_read && 'bg-primary-50/40')}>
                  <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', n.is_read ? 'bg-slate-100 text-slate-500' : 'bg-primary-100 text-primary-700')}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <button
                    className="min-w-0 flex-1 text-left"
                    onClick={() => {
                      if (!n.is_read) markRead.mutate(n);
                      if (route) navigate(route);
                    }}
                  >
                    <p className={cn('text-sm text-slate-900', !n.is_read && 'font-semibold')}>{n.title}</p>
                    {n.body && <p className="mt-0.5 text-sm text-slate-600">{n.body}</p>}
                    <p className="mt-1 text-xs text-slate-400">{timeAgo(n.created_at)}</p>
                  </button>
                  <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                    {!n.is_read && (
                      <Button size="icon" variant="ghost" onClick={() => markRead.mutate(n)} aria-label="Mark as read">
                        <CheckCheck className="h-4 w-4" />
                      </Button>
                    )}
                    <Button size="icon" variant="danger-ghost" onClick={() => remove.mutate(n)} aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {p.lastPage > 1 && (
          <div className="border-t border-slate-100 px-5 py-3">
            <Pagination {...p} onChange={setPage} />
          </div>
        )}
      </Card>
    </>
  );
}

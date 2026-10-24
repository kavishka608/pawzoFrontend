import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PawPrint, BellRing, Bell, SearchX, Plus, ArrowRight, CalendarDays, Sparkles, Scissors, Store } from 'lucide-react';
import { PageHeader, StatCard, Card, CardHeader, Button, EmptyState, Skeleton, StatusBadge, Avatar } from '@/components/ui';
import { petService } from '@/services/petService';
import { notificationService, lostPetService } from '@/services/communityService';
import { storageUrl } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { formatDate, normalizePage, timeAgo, titleCase } from '@/utils/format';

const quick = [
  { to: '/pets', label: 'Add a pet', icon: Plus },
  { to: '/lost-pets', label: 'Report lost pet', icon: SearchX },
  { to: '/services', label: 'Find a service', icon: Scissors },
  { to: '/marketplace/products', label: 'Shop products', icon: Store },
  { to: '/pet-names', label: 'Name ideas', icon: Sparkles },
];

export default function DashboardPage() {
  const { user, isVerified } = useAuth();
  const pets = useQuery({ queryKey: ['pets'], queryFn: petService.list });
  const reminders = useQuery({ queryKey: ['reminders', { status: 'pending' }], queryFn: () => petService.reminders({ status: 'pending' }) });
  const overdue = useQuery({ queryKey: ['reminders', { status: 'overdue' }], queryFn: () => petService.reminders({ status: 'overdue' }) });
  const unread = useQuery({ queryKey: ['notifications', 'unread-count'], queryFn: notificationService.unreadCount, enabled: isVerified });
  const notifications = useQuery({ queryKey: ['notifications', 'recent'], queryFn: () => notificationService.list({ per_page: 5 }), enabled: isVerified });
  const myLost = useQuery({ queryKey: ['lost-pets', 'mine', 'dash'], queryFn: () => lostPetService.mine({ status: 'open', per_page: 5 }), enabled: isVerified });

  const upcoming = (reminders.data || []).slice(0, 5);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader title={`${greeting}, ${user?.name?.split(' ')[0] || 'there'}`} description="Here's what's happening with your pets today." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pets" value={pets.data?.length ?? '—'} icon={PawPrint} tone="primary" />
        <StatCard label="Upcoming reminders" value={reminders.data?.length ?? '—'} icon={BellRing} tone="blue" />
        <StatCard label="Overdue" value={overdue.data?.length ?? '—'} icon={CalendarDays} tone={overdue.data?.length ? 'red' : 'green'} />
        <StatCard label="Unread notifications" value={isVerified ? unread.data ?? '—' : '—'} icon={Bell} tone="amber" />
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {quick.map((q) => (
          <Button key={q.to} as={Link} to={q.to} variant="secondary" size="sm" icon={q.icon}>
            {q.label}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Your pets"
            icon={PawPrint}
            action={
              <Link to="/pets" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                Manage →
              </Link>
            }
          />
          {pets.isLoading ? (
            <Skeleton className="h-24" />
          ) : !pets.data?.length ? (
            <EmptyState icon={PawPrint} title="No pets yet" className="py-8" action={<Button as={Link} to="/pets" icon={Plus} size="sm">Add a pet</Button>} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {pets.data.slice(0, 6).map((p) => {
                const photo = p.photos?.find((x) => x.is_primary) || p.photos?.[0];
                return (
                  <Link key={p.id} to={`/pets/${p.id}`} className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3 transition hover:border-primary-200 hover:bg-primary-50/30">
                    <Avatar src={photo ? storageUrl(photo.path) : null} name={p.name} size="md" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{p.name}</p>
                      <p className="truncate text-xs text-slate-500">{[titleCase(p.type), p.breed].filter(Boolean).join(' · ')}</p>
                    </div>
                    <ArrowRight className="ml-auto h-4 w-4 text-slate-300" />
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Coming up"
            icon={BellRing}
            action={
              <Link to="/reminders" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                All →
              </Link>
            }
          />
          {reminders.isLoading ? (
            <Skeleton className="h-32" />
          ) : upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing due. 🎉</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((r) => (
                <li key={r.id} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-50 text-[11px] font-bold leading-tight text-primary-700">
                    {new Date(r.due_date).toLocaleDateString(undefined, { day: '2-digit' })}
                    <br />
                    {new Date(r.due_date).toLocaleDateString(undefined, { month: 'short' })}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{r.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {r.pet?.name} · {titleCase(r.type)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent notifications"
            icon={Bell}
            action={
              <Link to="/notifications" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                View all →
              </Link>
            }
          />
          {!isVerified ? (
            <p className="text-sm text-slate-500">Verify your email to receive notifications.</p>
          ) : notifications.isLoading ? (
            <Skeleton className="h-24" />
          ) : !normalizePage(notifications.data).items.length ? (
            <p className="text-sm text-slate-500">You&apos;re all caught up.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {normalizePage(notifications.data).items.map((n) => (
                <li key={n.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? 'bg-slate-200' : 'bg-primary-500'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                    {n.body && <p className="line-clamp-1 text-sm text-slate-500">{n.body}</p>}
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{timeAgo(n.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="My open lost reports" icon={SearchX} />
          {!isVerified ? (
            <p className="text-sm text-slate-500">Verify your email to use lost & found.</p>
          ) : !normalizePage(myLost.data).items.length ? (
            <p className="text-sm text-slate-500">No open lost pet reports.</p>
          ) : (
            <ul className="space-y-3">
              {normalizePage(myLost.data).items.map((r) => (
                <li key={r.id}>
                  <Link to={`/lost-pets/${r.id}`} className="flex items-center gap-3 rounded-lg p-1 hover:bg-slate-50">
                    <img src={r.photos?.[0]?.url} alt="" className="h-10 w-10 rounded-lg bg-slate-100 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{r.pet_name || titleCase(r.pet_type)}</p>
                      <p className="text-xs text-slate-500">Lost {formatDate(r.lost_at)}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

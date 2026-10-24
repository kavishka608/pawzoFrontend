import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Building2, Boxes, Store, Star, MessageSquareText, PawPrint, Hourglass, SearchX, HeartHandshake, Dog, Scissors, Home, CalendarClock, Receipt, Flag, GitCompare, TrendingUp, Activity } from 'lucide-react';
import { PageHeader, StatCard, Card, CardHeader, PageLoader, ErrorState, StatusBadge, Badge } from '@/components/ui';
import { adminService } from '@/services/adminService';
import { getErrorMessage } from '@/services/apiClient';
import { formatMoney, timeAgo, titleCase } from '@/utils/format';
import { TrendChart } from './TrendChart';

const PENDING_LINKS = { businesses: '/admin/businesses', products: '/admin/products', pet_sales: '/admin/pet-sales', reviews: '/admin/reviews', services: '/admin/services' };

function StatusList({ title, counts, icon: Icon }) {
  if (!counts) return null;
  const entries = Object.entries(counts).filter(([k]) => k !== 'total');
  return (
    <Card className="!p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          {Icon && <Icon className="h-4 w-4 text-primary-600" />} {title}
        </p>
        <span className="text-lg font-bold text-slate-900">{counts.total}</span>
      </div>
      <ul className="space-y-1.5">
        {entries.map(([k, v]) => (
          <li key={k} className="flex items-center justify-between text-sm">
            <StatusBadge status={k} />
            <span className="font-semibold text-slate-700">{v}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: adminService.dashboard });
  const { data: stats } = useQuery({ queryKey: ['admin', 'dashboard', 'stats'], queryFn: adminService.dashboardStats });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
  const s = data.summary || {};
  const pending = stats?.pending_by_module || {};
  const recent = data.recent_activity || {};

  return (
    <>
      <PageHeader eyebrow="Admin console" title="Platform overview" description="Live counts across every Pawzo module." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Users" value={s.total_users} icon={Users} hint={`${data.users?.new_this_week ?? 0} new this week`} />
        <StatCard label="Pending approvals" value={s.pending_approvals} icon={Hourglass} tone="amber" />
        <StatCard label="Pets" value={s.total_pets} icon={PawPrint} tone="violet" />
        <StatCard label="Businesses" value={s.total_businesses} icon={Building2} tone="green" />
        <StatCard label="Products" value={s.total_products} icon={Boxes} tone="blue" />
        <StatCard label="Pet sale listings" value={s.total_pet_sales} icon={Store} tone="blue" />
        <StatCard label="Reviews" value={s.total_reviews} icon={Star} tone="amber" />
        <StatCard label="Chatbot conversations" value={s.total_conversations} icon={MessageSquareText} hint={`${s.total_messages ?? 0} messages`} />
      </div>

      {Object.keys(pending).length > 0 && (
        <Card className="mt-6">
          <CardHeader title="Waiting for review" icon={Hourglass} />
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(pending).map(([k, v]) => (
              <Link key={k} to={PENDING_LINKS[k] || '/admin'} className="rounded-xl border border-slate-200 p-4 transition hover:border-amber-300 hover:bg-amber-50/40">
                <p className="text-sm font-medium text-slate-500">{titleCase(k)}</p>
                <p className={`mt-1 text-2xl font-bold ${v ? 'text-amber-600' : 'text-slate-900'}`}>{v}</p>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {data.trends && (
        <Card className="mt-6">
          <CardHeader title="Activity trends" icon={TrendingUp} description={`${data.trends.from} → ${data.trends.to} (${data.trends.timezone})`} />
          <TrendChart
            series={Object.fromEntries(Object.entries(data.trends).filter(([, v]) => Array.isArray(v)))}
          />
        </Card>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatusList title="Lost reports" counts={data.lost_found?.lost} icon={SearchX} />
        <StatusList title="Found reports" counts={data.lost_found?.found} icon={HeartHandshake} />
        <StatusList title="Stray reports" counts={data.stray_reports} icon={Dog} />
        <StatusList title="Services" counts={data.services} icon={Scissors} />
        <StatusList title="Rental listings" counts={data.rentals?.listings} icon={Home} />
        <StatusList title="Rental requests" counts={data.rentals?.requests} icon={Home} />
        <StatusList title="Complaints" counts={data.reports?.complaints} icon={Flag} />
        <StatusList title="Pet profile reports" counts={data.reports?.pet_profiles} icon={Flag} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Bookings" icon={CalendarClock} description={`${data.bookings?.total ?? 0} total`} />
          <div className="mb-4 flex flex-wrap gap-2">
            {['pending', 'accepted', 'completed', 'cancelled', 'rejected'].map((k) => (
              <Badge key={k} tone="gray">
                {titleCase(k)}: {data.bookings?.[k] ?? 0}
              </Badge>
            ))}
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Most booked services</p>
          <ul className="space-y-1.5 text-sm">
            {(data.bookings?.most_used_services || []).slice(0, 5).map((m) => (
              <li key={m.service_id} className="flex justify-between">
                <span className="truncate text-slate-700">{m.name || `Service #${m.service_id}`}</span>
                <span className="font-semibold">{m.completed_bookings}</span>
              </li>
            ))}
            {!data.bookings?.most_used_services?.length && <li className="text-slate-500">No completed bookings yet.</li>}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Marketplace orders" icon={Receipt} description={`${data.orders?.total ?? 0} total`} />
          <div className="flex flex-wrap gap-2">
            {['pending', 'accepted', 'completed', 'cancelled', 'rejected', 'product_orders', 'pet_sale_orders'].map((k) =>
              data.orders?.[k] !== undefined ? (
                <Badge key={k} tone="gray">
                  {titleCase(k)}: {data.orders[k]}
                </Badge>
              ) : null,
            )}
          </div>
          {data.lost_found && (
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm">
              <GitCompare className="h-5 w-5 text-primary-600" />
              <span>
                <span className="font-semibold">{data.lost_found.possible_matches}</span> smart matches ·{' '}
                <span className="font-semibold text-rose-600">{data.lost_found.flagged_matches}</span> flagged ·{' '}
                <span className="font-semibold text-emerald-600">{data.lost_found.lost_reports_marked_reunited}</span> reunited
              </span>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Recent activity" icon={Activity} />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[
            ['Newest users', recent.latest_users, (u) => `${u.name} · ${u.email}`, '/admin/users'],
            ['Businesses', recent.latest_businesses, (b) => `${b.name} · ${titleCase(b.status)}`, '/admin/businesses'],
            ['Products', recent.latest_products, (p) => `${p.name}${p.is_approved ? '' : ' · pending'}`, '/admin/products'],
            ['Pet sales', recent.latest_pet_sales, (p) => `${p.breed || titleCase(p.pet_type)} · ${titleCase(p.status)}`, '/admin/pet-sales'],
            ['Reviews', recent.latest_reviews, (r) => `${r.rating}★ by ${r.user?.name || 'user'}`, '/admin/reviews'],
            ['Orders', recent.latest_orders, (o) => `#${o.id} · ${formatMoney(o.total_price, o.currency)} · ${o.status}`, '/admin/transactions'],
          ].map(([title, rows, label, to]) => (
            <div key={title}>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
                <Link to={to} className="text-xs font-semibold text-primary-600">
                  Open →
                </Link>
              </div>
              <ul className="space-y-1.5">
                {(rows || []).map((r) => (
                  <li key={r.id} className="flex justify-between gap-3 text-sm">
                    <span className="truncate text-slate-700">{label(r)}</span>
                    <span className="shrink-0 text-xs text-slate-400">{timeAgo(r.created_at || r.last_message_at)}</span>
                  </li>
                ))}
                {!rows?.length && <li className="text-sm text-slate-400">—</li>}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}


import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import {
  PawPrint,
  BellRing,
  Bell,
  SearchX,
  Plus,
  ArrowRight,
  CalendarDays,
  CalendarCheck2,
  Inbox,
  Sparkles,
  Scissors,
  Store,
} from 'lucide-react';

import {
  StatCard,
  Card,
  CardHeader,
  Button,
  EmptyState,
  Skeleton,
  StatusBadge,
  Avatar,
} from '@/components/ui';

import { petService } from '@/services/petService';

import {
  notificationService,
  lostPetService,
} from '@/services/communityService';

import { storageUrl } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';

import {
  formatDate,
  normalizePage,
  timeAgo,
  titleCase,
} from '@/utils/format';

import './DashboardPage.css';
import { useTranslation } from 'react-i18next';

// ==========================================
// QUICK ACTIONS
// Original labels and routes preserved
// ==========================================

const quick = [
  {
    to: '/pets',
    label: 'dashboard.addPet',
    icon: Plus,
    iconBg: 'bg-[#EEE8FF]',
    iconColor: 'text-[#6242E8]',
    arrowColor: 'text-[#6242E8]',
    arrowBg: 'bg-[#F0EBFF]',
  },
  {
    to: '/lost-pets',
    label: 'dashboard.reportLost',
    icon: SearchX,
    iconBg: 'bg-[#FFE8F1]',
    iconColor: 'text-[#DE3688]',
    arrowColor: 'text-[#6946E8]',
    arrowBg: 'bg-[#F1ECFF]',
  },
  {
    to: '/services',
    label: 'dashboard.findService',
    icon: Scissors,
    iconBg: 'bg-[#E5FAEE]',
    iconColor: 'text-[#159447]',
    arrowColor: 'text-[#159447]',
    arrowBg: 'bg-[#EAF9F0]',
  },
  {
    to: '/marketplace/products',
    label: 'dashboard.shopProducts',
    icon: Store,
    iconBg: 'bg-[#FFF0E3]',
    iconColor: 'text-[#F47B20]',
    arrowColor: 'text-[#1D2433]',
    arrowBg: 'bg-[#F2F3F6]',
  },
  {
    to: '/pet-names',
    label: 'dashboard.nameIdeas',
    icon: Sparkles,
    iconBg: 'bg-[#F3EAFE]',
    iconColor: 'text-[#7847DE]',
    arrowColor: 'text-[#6946E8]',
    arrowBg: 'bg-[#F1ECFF]',
  },
];

// ==========================================
// QUICK ACTIONS COMPONENT
// ==========================================

function QuickActions() {
  const { t } = useTranslation();
  return (
    <section className="pawzo-quick relative mt-7 overflow-hidden rounded-[28px] border border-[#e6dcff] bg-[#efe7ff] px-4 pb-5 pt-5 sm:px-6">

      <PawPrint
        aria-hidden="true"
        className="pointer-events-none absolute left-[38%] top-10 h-12 w-12 -rotate-12 text-[#DED3FF]/60"
      />

      <PawPrint
        aria-hidden="true"
        className="pointer-events-none absolute right-[5%] top-10 h-11 w-11 rotate-12 text-[#DED3FF]/60"
      />

      <div className="relative mb-5 flex min-h-[56px] items-center">

        <div className="relative z-10 flex items-center gap-4">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#8a60ff] to-[#6238e7] text-white shadow-md">
            <PawPrint
              className="h-8 w-8"
              strokeWidth={2.2}
            />
          </div>

          <h2 className="text-[23px] font-extrabold tracking-tight text-[#19164C] sm:text-[27px]">
            {t('dashboard.quickActions')}
          </h2>

        </div>
      </div>

      <div className="pawzo-quick-grid relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">

        {quick.map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="
              group pawzo-quick-tile
              flex min-h-[180px] flex-col
              items-center justify-between
              rounded-[23px] border border-white
              bg-white px-3 py-5 text-center
              transition-all duration-300 ease-out
              hover:-translate-y-1.5
              hover:border-[#D7CAFF]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#6444E8]
              focus-visible:ring-offset-2
            "
          >

            <span
              className={`
                flex h-[66px] w-[66px]
                items-center justify-center
                rounded-[24px]
                transition-transform duration-300
                group-hover:scale-110
                ${q.iconBg}
                ${q.iconColor}
              `}
            >
              <q.icon
                className="h-8 w-8"
                strokeWidth={2.2}
              />
            </span>

            <span className="mt-4 text-[15px] font-bold leading-snug text-[#171735] sm:text-base">
              {t(q.label)}
            </span>

            <span
              className={`
                mt-4 flex h-9 w-9
                items-center justify-center
                rounded-full
                transition-all duration-300
                group-hover:translate-x-1
                ${q.arrowBg}
                ${q.arrowColor}
              `}
            >
              <ArrowRight
                className="h-5 w-5"
                strokeWidth={2.5}
              />
            </span>

          </Link>
        ))}

      </div>
    </section>
  );
}

// ==========================================
// DASHBOARD MAIN COMPONENT
// ==========================================

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const { user, isVerified } = useAuth();

  // Existing API queries
  const pets = useQuery({
    queryKey: ['pets'],
    queryFn: petService.list,
  });

  const reminders = useQuery({
    queryKey: ['reminders', { status: 'pending' }],
    queryFn: () =>
      petService.reminders({ status: 'pending' }),
  });

  const overdue = useQuery({
    queryKey: ['reminders', { status: 'overdue' }],
    queryFn: () =>
      petService.reminders({ status: 'overdue' }),
  });

  const unread = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.unreadCount,
    enabled: isVerified,
  });

  const notifications = useQuery({
    queryKey: ['notifications', 'recent'],
    queryFn: () =>
      notificationService.list({ per_page: 5 }),
    enabled: isVerified,
  });

  const myLost = useQuery({
    queryKey: ['lost-pets', 'mine', 'dash'],
    queryFn: () =>
      lostPetService.mine({
        status: 'open',
        per_page: 5,
      }),
    enabled: isVerified,
  });

  const upcoming = (reminders.data || []).slice(0, 5);

  const notificationItems = normalizePage(
    notifications.data
  ).items;

  const lostItems = normalizePage(
    myLost.data
  ).items;

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? t('dashboard.morning')
      : hour < 18
        ? t('dashboard.afternoon')
        : t('dashboard.evening');

  return (
    <div className="pawzo-dashboard">
      <div className="pawzo-dashboard-inner">

        {/* ================================== */}
        {/* 01. GREETING HERO */}
        {/* ================================== */}

        <header className="pawzo-dashboard-hero">

          <div className="pawzo-hero-copy">

            <h1>
              {greeting},{' '}
              <span>
                {user?.name?.split(' ')[0] || t('dashboard.greetingFallback')}
              </span>
            </h1>

            <p>
              {t('dashboard.todaySummary')}
            </p>

          </div>

          <PawPrint
            className="pawzo-hero-watermark"
            aria-hidden="true"
          />

          <img
            src="/images/dashboard/quick-actions-pets.png"
            className="pawzo-hero-mascot"
            alt=""
            aria-hidden="true"
          />

        </header>

        {/* ================================== */}
        {/* 02. STATISTICS */}
        {/* ================================== */}

        <div className="pawzo-dashboard-stats grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            label={t('dashboard.pets')}
            value={pets.data?.length ?? '—'}
            icon={PawPrint}
            tone="primary"
          />

          <StatCard
            label={t('dashboard.upcomingReminders')}
            value={reminders.data?.length ?? '—'}
            icon={BellRing}
            tone="blue"
          />

          <StatCard
            label={t('dashboard.overdue')}
            value={overdue.data?.length ?? '—'}
            icon={CalendarDays}
            tone={overdue.data?.length ? 'red' : 'green'}
          />

          <StatCard
            label={t('dashboard.unreadNotifications')}
            value={isVerified ? unread.data ?? '—' : '—'}
            icon={Bell}
            tone="amber"
          />

        </div>

        {/* ================================== */}
        {/* 03. QUICK ACTIONS */}
        {/* ================================== */}

        <QuickActions />

        {/* ================================== */}
        {/* 04. DASHBOARD DETAILS */}
        {/* ================================== */}

        <div className="pawzo-dashboard-panels mt-6 grid gap-5 lg:grid-cols-3">

          {/* ============================== */}
          {/* YOUR PETS */}
          {/* ============================== */}

          <Card className="pawzo-panel pawzo-pets-panel min-w-0 lg:col-span-2">

            <CardHeader
              title={t('dashboard.yourPets')}
              icon={PawPrint}
              action={
                <Link
                  to="/pets"
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  {t('dashboard.manage')}
                </Link>
              }
            />

            {pets.isLoading ? (

              <Skeleton className="h-24 rounded-2xl" />

            ) : !pets.data?.length ? (

              <EmptyState
                icon={PawPrint}
                title={t('dashboard.noPets')}
                className="py-8"
                action={
                  <Button
                    as={Link}
                    to="/pets"
                    icon={Plus}
                    size="sm"
                  >
                    {t('dashboard.addPet')}
                  </Button>
                }
              />

            ) : (

              <div className="grid gap-3 sm:grid-cols-2">

                {pets.data.slice(0, 6).map((p) => {
                  const photo =
                    p.photos?.find((x) => x.is_primary) ||
                    p.photos?.[0];

                  return (
                    <Link
                      key={p.id}
                      to={`/pets/${p.id}`}
                      className="
                        pawzo-pet-item group
                        flex min-w-0 items-center gap-3
                        rounded-2xl border
                        border-[#EAE6F5]
                        bg-[#FDFCFF] p-3.5
                        transition-all duration-300
                        hover:border-[#D8CAFF]
                        hover:bg-[#F8F5FF]
                      "
                    >

                      <span className="shrink-0 rounded-full ring-2 ring-[#F1EBFF]">
                        <Avatar
                          src={
                            photo
                              ? storageUrl(photo.path)
                              : null
                          }
                          name={p.name}
                          size="md"
                        />
                      </span>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-base font-bold text-[#1D1941]">
                          {p.name}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {[
                            titleCase(p.type),
                            p.breed,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>

                      </div>

                      <span
                        className="
                          flex h-8 w-8 shrink-0
                          items-center justify-center
                          rounded-full text-[#A5A7BC]
                          transition-all duration-300
                          group-hover:bg-[#EEE8FF]
                          group-hover:text-[#6845E9]
                        "
                      >
                        <ArrowRight className="h-4 w-4" />
                      </span>

                    </Link>
                  );
                })}

              </div>

            )}

          </Card>

          {/* ============================== */}
          {/* COMING UP */}
          {/* ============================== */}

          <Card className="pawzo-panel pawzo-reminders-panel min-w-0">

            <CardHeader
              title={t('dashboard.comingUp')}
              icon={BellRing}
              action={
                <Link
                  to="/reminders"
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  {t('dashboard.all')}
                </Link>
              }
            />

            {reminders.isLoading ? (

              <Skeleton className="h-32 rounded-2xl" />

            ) : upcoming.length === 0 ? (

              <div className="pawzo-empty-state flex min-h-[135px] flex-col items-center justify-center gap-3 py-3 text-center">

                <div className="pawzo-empty-icon relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4EEFF] text-[#8865E7]">

                  <CalendarCheck2
                    className="h-9 w-9"
                    strokeWidth={1.5}
                  />

                  <Sparkles
                    className="absolute -right-3 -top-2 h-5 w-5 text-[#B8A4F4]"
                  />

                </div>

                <p className="text-sm text-slate-500">
                  {t('dashboard.nothingDue')}
                </p>

              </div>

            ) : (

              <ul className="space-y-3">

                {upcoming.map((r) => (

                  <li
                    key={r.id}
                    className="
                      flex items-start gap-3
                      rounded-xl border
                      border-[#F0ECF8]
                      bg-[#FDFCFF] p-3
                    "
                  >

                    <span
                      className="
                        flex h-10 w-10 shrink-0
                        flex-col items-center justify-center
                        rounded-xl bg-[#F0EBFF]
                        text-center text-[11px]
                        font-bold leading-tight
                        text-[#6845E9]
                      "
                    >
                      <span>
                        {new Date(r.due_date).toLocaleDateString(
                          i18n.resolvedLanguage === 'si' ? 'si-LK' : i18n.resolvedLanguage === 'ta' ? 'ta-LK' : 'en-US',
                          { day: '2-digit' }
                        )}
                      </span>

                      <span>
                        {new Date(r.due_date).toLocaleDateString(
                          i18n.resolvedLanguage === 'si' ? 'si-LK' : i18n.resolvedLanguage === 'ta' ? 'ta-LK' : 'en-US',
                          { month: 'short' }
                        )}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">

                      <p className="truncate text-sm font-semibold text-slate-800">
                        {r.title}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {r.pet?.name} · {titleCase(r.type)}
                      </p>

                    </div>

                  </li>

                ))}

              </ul>

            )}

          </Card>

          {/* ============================== */}
          {/* RECENT NOTIFICATIONS */}
          {/* ============================== */}

          <Card className="pawzo-panel pawzo-notifications-panel min-w-0 lg:col-span-2">

            <CardHeader
              title={t('dashboard.recentNotifications')}
              icon={Bell}
              action={
                <Link
                  to="/notifications"
                  className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  {t('dashboard.viewAll')}
                </Link>
              }
            />

            {!isVerified ? (

              <p className="text-sm text-slate-500">
                {t('dashboard.verifyForNotifications')}
              </p>

            ) : notifications.isLoading ? (

              <Skeleton className="h-24 rounded-2xl" />

            ) : !notificationItems.length ? (

              <div className="pawzo-empty-state flex min-h-[120px] flex-col items-center justify-center gap-3 py-3 text-center">

                <div className="pawzo-empty-icon relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EDFF] text-[#8060DA]">

                  <Inbox
                    className="h-8 w-8"
                    strokeWidth={1.6}
                  />

                  <Sparkles
                    className="absolute -right-3 -top-2 h-5 w-5 text-[#B7A3F3]"
                  />

                </div>

                <p className="text-sm text-slate-500">
                  {t('dashboard.caughtUp')}
                </p>

              </div>

            ) : (

              <ul className="divide-y divide-[#F0ECF8]">

                {notificationItems.map((n) => (

                  <li
                    key={n.id}
                    className="flex items-start gap-3 py-3.5"
                  >

                    <span
                      className={`
                        mt-1.5 h-2.5 w-2.5
                        shrink-0 rounded-full
                        ${
                          n.is_read
                            ? 'bg-slate-200'
                            : 'bg-primary-500'
                        }
                      `}
                    />

                    <div className="min-w-0 flex-1">

                      <p className="text-sm font-semibold text-slate-800">
                        {n.title}
                      </p>

                      {n.body && (
                        <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                          {n.body}
                        </p>
                      )}

                    </div>

                    <span className="shrink-0 text-xs text-slate-400">
                      {timeAgo(n.created_at)}
                    </span>

                  </li>

                ))}

              </ul>

            )}

          </Card>

          {/* ============================== */}
          {/* MY OPEN LOST REPORTS */}
          {/* ============================== */}

          <Card className="pawzo-panel pawzo-lost-panel min-w-0">

            <CardHeader
              title={t('dashboard.myOpenLostReports')}
              icon={SearchX}
            />

            {!isVerified ? (

              <p className="text-sm text-slate-500">
                {t('dashboard.verifyForReports')}
              </p>

            ) : !lostItems.length ? (

              <p className="text-sm text-slate-500">
                {t('dashboard.noOpenLost')}
              </p>

            ) : (

              <ul className="space-y-3">

                {lostItems.map((r) => (

                  <li key={r.id}>

                    <Link
                      to={`/lost-pets/${r.id}`}
                      className="
                        pawzo-lost-item group
                        flex min-w-0 items-center gap-3
                        rounded-2xl border
                        border-[#ECE8F6]
                        bg-[#FDFCFF] p-3
                        transition-all duration-300
                        hover:border-[#D8CAFF]
                        hover:bg-[#F8F5FF]
                      "
                    >

                      <img
                        src={r.photos?.[0]?.url}
                        alt=""
                        className="
                          h-12 w-12 shrink-0
                          rounded-xl bg-slate-100
                          object-cover
                        "
                      />

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-bold text-[#1D1941]">
                          {r.pet_name || titleCase(r.pet_type)}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {t('dashboard.lost', { date: formatDate(r.lost_at) })}
                        </p>

                      </div>

                      <div className="shrink-0">
                        <StatusBadge status={r.status} />
                      </div>

                    </Link>

                  </li>

                ))}

              </ul>

            )}

          </Card>

        </div>

      </div>
    </div>
  );
}

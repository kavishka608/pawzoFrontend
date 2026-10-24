import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GitCompare, RefreshCw, ChevronDown } from 'lucide-react';
import { Card, CardHeader, Button, EmptyState, Skeleton, Pagination, StatusBadge } from '@/components/ui';
import { useApiMutation } from '@/hooks/useApi';
import { normalizePage, titleCase, formatDate } from '@/utils/format';
import { cn } from '@/components/ui/cn';

const scoreTone = (s) => (s >= 70 ? 'bg-emerald-500' : s >= 45 ? 'bg-amber-500' : 'bg-slate-400');

/** Smart-match candidates for the owner's lost/found report. Score is points out of 100. */
export default function MatchesPanel({ cfg, reportId }) {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);
  const key = [cfg.queryKey, reportId, 'matches', page];
  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => cfg.service.matches(reportId, { page, per_page: 5 }) });
  const refresh = useApiMutation(() => cfg.service.refreshMatches(reportId), {
    success: (d) => `Matches refreshed (${d.count ?? 0} found).`,
    invalidate: [[cfg.queryKey, reportId, 'matches']],
  });
  const p = normalizePage(data);
  const otherPath = cfg.kind === 'lost' ? '/found-pets' : '/lost-pets';

  return (
    <Card>
      <CardHeader
        title="Smart matches"
        icon={GitCompare}
        description={`Possible ${cfg.kind === 'lost' ? 'found' : 'lost'} reports ranked by similarity`}
        action={
          <Button size="sm" variant="secondary" icon={RefreshCw} loading={refresh.isPending} onClick={() => refresh.mutate()}>
            Refresh
          </Button>
        }
      />
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : p.items.length === 0 ? (
        <EmptyState icon={GitCompare} title="No matches yet" description="We re-check automatically when new reports arrive. You can also refresh now." className="py-8" />
      ) : (
        <ul className="space-y-3">
          {p.items.map((m) => {
            const c = m.candidate;
            const open = expanded === m.id;
            const score = Number(m.score);
            return (
              <li key={m.id} className="rounded-xl border border-slate-200">
                <div className="flex items-center gap-4 p-3">
                  <img src={c.photos?.[0]?.url} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-slate-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link to={`${otherPath}/${c.id}`} className="font-semibold text-slate-900 hover:text-primary-700">
                      {c.pet_name || `${titleCase(c.color)} ${titleCase(c.pet_type)}`}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {c.location_name} · {formatDate(c.found_at || c.lost_at)}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                        <div className={cn('h-full rounded-full', scoreTone(score))} style={{ width: `${Math.min(score, 100)}%` }} />
                      </div>
                      <span className="text-xs font-bold text-slate-700">{score.toFixed(0)} pts</span>
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                  <button onClick={() => setExpanded(open ? null : m.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Show breakdown">
                    <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
                  </button>
                </div>
                {open && m.details?.breakdown && (
                  <div className="grid gap-2 border-t border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2">
                    {Object.entries(m.details.breakdown).map(([name, b]) => (
                      <div key={name} className="text-xs">
                        <div className="flex justify-between font-semibold text-slate-700">
                          <span>{titleCase(name)}</span>
                          <span>
                            {b.points}/{b.maximum}
                          </span>
                        </div>
                        <p className="text-slate-500">{b.reason}</p>
                      </div>
                    ))}
                    <p className="text-xs text-slate-500 sm:col-span-2">
                      Distance {m.details.distance_km} km · {Math.round(m.details.days_between)} days apart
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {p.lastPage > 1 && <Pagination className="mt-4" {...p} onChange={setPage} />}
    </Card>
  );
}

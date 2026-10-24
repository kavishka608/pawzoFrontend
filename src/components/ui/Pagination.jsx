import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './cn';

/** Numbered pagination for Laravel paginators. */
export function Pagination({ page, lastPage, total, perPage, onChange, className }) {
  if (!lastPage || lastPage <= 1) {
    return total ? <p className={cn('px-1 text-xs text-slate-500', className)}>{total} result{total === 1 ? '' : 's'}</p> : null;
  }
  const pages = [];
  const push = (p) => pages.push(p);
  const window = 1;
  for (let p = 1; p <= lastPage; p += 1) {
    if (p === 1 || p === lastPage || (p >= page - window && p <= page + window)) push(p);
    else if (pages[pages.length - 1] !== '…') push('…');
  }
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  return (
    <div className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}>
      <p className="text-xs text-slate-500">
        Showing <span className="font-semibold text-slate-700">{from}</span>–<span className="font-semibold text-slate-700">{to}</span> of{' '}
        <span className="font-semibold text-slate-700">{total}</span>
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="px-1 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={cn(
                'h-8 min-w-8 rounded-lg px-2 text-sm font-semibold transition',
                p === page ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
              )}
            >
              {p}
            </button>
          ),
        )}
        <button
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40"
          disabled={page >= lastPage}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}

import { cn } from './cn';
import { TableSkeleton, EmptyState, ErrorState } from './Feedback';
import { Pagination } from './Pagination';

/**
 * Responsive data table.
 * columns: [{ key, header, render?(row), className?, hideOnMobile? }]
 * On small screens rows collapse into stacked cards.
 */
export function DataTable({
  columns,
  rows = [],
  loading,
  error,
  onRetry,
  empty,
  pagination,
  onPageChange,
  rowKey = (r) => r.id,
  onRowClick,
  toolbar,
  className,
}) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft', className)}>
      {toolbar && <div className="border-b border-slate-100 p-4">{toolbar}</div>}
      {loading ? (
        <TableSkeleton cols={Math.min(columns.length, 5)} />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : rows.length === 0 ? (
        empty || <EmptyState />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/80">
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className={cn('whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500', c.className)}>
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn('transition hover:bg-slate-50/70', onRowClick && 'cursor-pointer')}
                  >
                    {columns.map((c) => (
                      <td key={c.key} className={cn('px-5 py-3.5 align-middle text-slate-700', c.className)}>
                        {c.render ? c.render(row) : row[c.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {rows.map((row) => (
              <li key={rowKey(row)} className="space-y-2 px-4 py-4" onClick={onRowClick ? () => onRowClick(row) : undefined}>
                {columns
                  .filter((c) => !c.hideOnMobile)
                  .map((c) => (
                    <div key={c.key} className="flex items-start justify-between gap-4 text-sm">
                      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-400">{c.header}</span>
                      <span className="min-w-0 text-right text-slate-700">{c.render ? c.render(row) : row[c.key] ?? '—'}</span>
                    </div>
                  ))}
              </li>
            ))}
          </ul>
        </>
      )}
      {pagination && !loading && !error && rows.length > 0 && (
        <div className="border-t border-slate-100 px-5 py-3">
          <Pagination {...pagination} onChange={onPageChange} />
        </div>
      )}
    </div>
  );
}

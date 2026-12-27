import { cn } from './cn';
import { titleCase } from '@/utils/format';
import { useTranslation } from 'react-i18next';

const tones = {
  gray: 'bg-slate-100 text-slate-700 ring-slate-200',
  primary: 'bg-primary-50 text-primary-700 ring-primary-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  red: 'bg-rose-50 text-rose-700 ring-rose-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
};

export function Badge({ tone = 'gray', className, children, dot = false }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const STATUS_TONES = {
  // positive
  approved: 'green', active: 'green', accepted: 'green', completed: 'green', resolved: 'green',
  reunited: 'green', rescued: 'green', available: 'green', healthy: 'green', read: 'gray',
  // waiting
  pending: 'amber', investigating: 'amber', reserved: 'amber', paused: 'amber', open: 'blue', reviewed: 'blue', overdue: 'red',
  // negative
  rejected: 'red', removed: 'red', cancelled: 'gray', closed: 'gray', dismissed: 'gray', sold: 'violet',
  inactive: 'red', injured: 'red', sick: 'amber', flagged: 'red', unread: 'primary',
  lost: 'red', found: 'green', stray: 'amber',
};

/** Colour-coded pill for any backend status string. */
export function StatusBadge({ status, label, className }) {
  const { t } = useTranslation();
  if (status === null || status === undefined || status === '') return <span className="text-slate-400">—</span>;
  const key = String(status).toLowerCase();
  return (
    <Badge tone={STATUS_TONES[key] || 'gray'} dot className={className}>
      {label || t(`status.${key}`, { defaultValue: titleCase(key) })}
    </Badge>
  );
}

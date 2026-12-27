import { cn } from './cn';
import { useUiText } from '@/i18n/useUiText';

/** Underline tab bar. `tabs` = [{ value, label, icon?, count? }]. Scrolls horizontally on mobile. */
export function Tabs({ tabs, value, onChange, className }) {
  const uiText = useUiText();
  return (
    <div className={cn('-mx-1 overflow-x-auto', className)}>
      <div className="flex min-w-max gap-1 border-b border-slate-200 px-1" role="tablist">
        {tabs.map((t) => {
          const active = t.value === value;
          const Icon = t.icon;
          return (
            <button
              key={t.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(t.value)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition',
                active ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-800',
              )}
            >
              {Icon && <Icon className="h-4 w-4" />}
              {uiText(t.label)}
              {t.count !== undefined && t.count !== null && (
                <span className={cn('rounded-full px-1.5 text-[11px]', active ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-600')}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Pill-style segmented control for filters. */
export function Segmented({ options, value, onChange, className }) {
  const uiText = useUiText();
  return (
    <div className={cn('inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
            value === o.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {uiText(o.label)}
        </button>
      ))}
    </div>
  );
}

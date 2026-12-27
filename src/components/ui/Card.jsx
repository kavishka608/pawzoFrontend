import { cn } from './cn';
import { useUiText } from '@/i18n/useUiText';

export function Card({ className, children, padded = true, hover = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white shadow-soft',
        padded && 'p-5 sm:p-6',
        hover && 'transition hover:-translate-y-0.5 hover:shadow-lift',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, icon: Icon, className }) {
  const uiText = useUiText();
  return (
    <div className={cn('mb-5 flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div>
          <h3 className="text-base font-semibold text-slate-900">{uiText(title)}</h3>
          {description && <p className="mt-0.5 text-sm text-slate-500">{uiText(description)}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

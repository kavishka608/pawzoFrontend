import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from './cn';

const base =
  'block w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition ' +
  'focus:outline-none focus:ring-4 disabled:bg-slate-50 disabled:text-slate-500';
const ok = 'border-slate-200 focus:border-primary-500 focus:ring-primary-500/15';
const bad = 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15';

/** Label + hint + error wrapper used by every form control. */
export function FieldShell({ id, label, hint, error, required, className, children }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-xs font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ label, hint, error, required, className, inputClassName, icon: Icon, ...props }, ref) {
  const autoId = useId();
  const id = props.id || autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          className={cn(base, 'h-10', error ? bad : ok, Icon && 'pl-9', inputClassName)}
          {...props}
        />
      </div>
    </FieldShell>
  );
});

export const Textarea = forwardRef(function Textarea({ label, hint, error, required, className, rows = 4, ...props }, ref) {
  const autoId = useId();
  const id = props.id || autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea ref={ref} id={id} rows={rows} aria-invalid={Boolean(error)} className={cn(base, 'py-2.5', error ? bad : ok)} {...props} />
    </FieldShell>
  );
});

export const Select = forwardRef(function Select(
  { label, hint, error, required, className, options = [], placeholder, selectClassName, ...props },
  ref,
) {
  const autoId = useId();
  const id = props.id || autoId;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(base, 'h-10 appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9', error ? bad : ok, selectClassName)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")",
        }}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

export function Checkbox({ label, description, className, ...props }) {
  const id = useId();
  return (
    <label htmlFor={props.id || id} className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input
        id={props.id || id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
        {...props}
      />
      <span>
        <span className="block text-sm font-medium text-slate-700">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
    </label>
  );
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 disabled:opacity-60"
    >
      <span className={cn('relative h-5 w-9 rounded-full transition', checked ? 'bg-primary-600' : 'bg-slate-300')}>
        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition', checked ? 'left-[18px]' : 'left-0.5')} />
      </span>
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
    </button>
  );
}

import { Input, Textarea, Select, Checkbox, FileDropzone, StarRating, FieldShell } from '@/components/ui';
import { lazy, Suspense } from 'react';

// Leaflet is heavy — load the map picker only when a form needs it.
const LocationPicker = lazy(() => import('./LocationPicker').then((m) => ({ default: m.LocationPicker })));
import { cn } from '@/components/ui/cn';
import { useUiText } from '@/i18n/useUiText';

/**
 * Renders form controls from a declarative schema so every form in the app
 * shares validation, layout and error display.
 *
 * Field: { name, label, type, required, options, placeholder, hint, span: 1|2,
 *          hidden(values), render(ctx), accept, maxFiles, maxSizeMb, rows, ... }
 * Types: text | email | tel | url | number | password | date | datetime-local | time |
 *        textarea | select | checkbox | files | location | rating | custom | section
 * `location` writes to `latitude` / `longitude`.
 */
export function SchemaForm({ fields, values, errors = {}, setValue, columns = 2, className, disabled }) {
  const uiText = useUiText();
  return (
    <div className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2', className)}>
      {fields.map((f, idx) => {
        if (f.hidden?.(values)) return null;
        const span = f.span === 2 || ['textarea', 'files', 'location', 'section'].includes(f.type) ? 'sm:col-span-2' : '';
        const required = typeof f.required === 'function' ? f.required(values) : f.required;
        const common = {
          label: uiText(f.label),
          hint: uiText(f.hint),
          error: errors[f.name],
          required,
          placeholder: uiText(f.placeholder),
          disabled: disabled || f.disabled,
        };
        const key = f.name || `f-${idx}`;

        switch (f.type) {
          case 'section':
            return (
              <div key={key} className={cn(span, 'pt-2')}>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{uiText(f.label)}</p>
                {f.hint && <p className="mt-0.5 text-xs text-slate-500">{uiText(f.hint)}</p>}
              </div>
            );
          case 'textarea':
            return (
              <Textarea
                key={key}
                className={span}
                rows={f.rows || 4}
                maxLength={f.maxLength}
                value={values[f.name] ?? ''}
                onChange={(e) => setValue(f.name, e.target.value)}
                {...common}
              />
            );
          case 'select':
            return (
              <Select
                key={key}
                className={span}
                options={typeof f.options === 'function' ? f.options(values) : f.options || []}
                value={values[f.name] ?? ''}
                onChange={(e) => setValue(f.name, e.target.value)}
                {...common}
                placeholder={uiText(f.placeholder ?? 'Select…')}
              />
            );
          case 'checkbox':
            return (
              <div key={key} className={cn(span, 'flex items-end pb-2')}>
                <Checkbox
                  label={uiText(f.label)}
                  description={uiText(f.hint)}
                  checked={Boolean(values[f.name])}
                  onChange={(e) => setValue(f.name, e.target.checked)}
                  disabled={common.disabled}
                />
              </div>
            );
          case 'files':
            return (
              <div key={key} className={span}>
                <FileDropzone
                  label={uiText(f.label)}
                  required={required}
                  value={values[f.name] || []}
                  onChange={(files) => setValue(f.name, files)}
                  accept={f.accept}
                  maxFiles={f.maxFiles}
                  maxSizeMb={f.maxSizeMb}
                  multiple={f.multiple !== false}
                  error={errors[f.name]}
                  hint={f.hint}
                />
              </div>
            );
          case 'location':
            return (
              <div key={key} className={span}>
                <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-slate-100" />}>
                <LocationPicker
                  label={f.label}
                  required={required}
                  latitude={values.latitude}
                  longitude={values.longitude}
                  error={errors.latitude || errors.longitude || errors[f.name]}
                  onChange={(lat, lng) => {
                    setValue('latitude', lat);
                    setValue('longitude', lng);
                  }}
                />
                </Suspense>
              </div>
            );
          case 'rating':
            return (
                <FieldShell key={key} label={uiText(f.label)} required={required} error={errors[f.name]} className={span}>
                <StarRating size="lg" value={Number(values[f.name] || 0)} onChange={(n) => setValue(f.name, n)} />
              </FieldShell>
            );
          case 'custom':
            return (
              <div key={key} className={span}>
                {f.render({ values, setValue, errors })}
              </div>
            );
          default:
            return (
              <Input
                key={key}
                className={span}
                type={f.type || 'text'}
                value={values[f.name] ?? ''}
                onChange={(e) => setValue(f.name, e.target.value)}
                min={f.minValue}
                max={f.maxValue}
                step={f.step}
                maxLength={f.maxLength}
                autoComplete={f.autoComplete}
                icon={f.icon}
                {...common}
              />
            );
        }
      })}
    </div>
  );
}

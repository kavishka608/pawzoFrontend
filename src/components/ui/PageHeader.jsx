import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useUiText } from '@/i18n/useUiText';

export function PageHeader({ title, description, actions, back, eyebrow }) {
  const uiText = useUiText();
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-primary-600">
            <ChevronLeft className="h-4 w-4" /> {uiText(back.label || 'Back')}
          </Link>
        )}
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-primary-600">{uiText(eyebrow)}</p>}
        <h1 className="break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">{uiText(title)}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500 sm:text-[15px]">{uiText(description)}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

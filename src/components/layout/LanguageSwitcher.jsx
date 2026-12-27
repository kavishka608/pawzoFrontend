import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@/i18n';
import { Globe2 } from 'lucide-react';

export function LanguageSwitcher({ className = '', compact = false }) {
  const { t, i18n } = useTranslation();
  const language = supportedLanguages.includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en';

  return (
    <label className={`inline-flex items-center gap-1.5 rounded-xl border border-[#ECE8F6] bg-white px-2.5 py-2 text-sm font-semibold text-[#596277] shadow-sm focus-within:ring-2 focus-within:ring-[#7655EB] ${className}`}>
      <Globe2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#7655EB]" />
      <span className="sr-only">{t('language.label')}</span>
      <select
        aria-label={t('language.label')}
        value={language}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
        className={`cursor-pointer bg-transparent text-inherit outline-none ${compact ? 'max-w-[2.6rem] text-xs' : 'max-w-[6.5rem]'}`}
      >
        {supportedLanguages.map((code) => <option key={code} value={code}>{compact ? code.toUpperCase() : t(`language.${code}`)}</option>)}
      </select>
    </label>
  );
}

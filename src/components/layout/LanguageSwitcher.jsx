import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@/i18n';

const flags = { en: '🇬🇧', si: '🇱🇰', ta: '🇱🇰' };

export function LanguageSwitcher({ className = '' }) {
  const { t, i18n } = useTranslation();
  const language = supportedLanguages.includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en';

  return (
    <label className={`inline-flex items-center gap-1.5 rounded-xl border border-[#ECE8F6] bg-white px-2.5 py-2 text-sm font-semibold text-[#596277] shadow-sm focus-within:ring-2 focus-within:ring-[#7655EB] ${className}`}>
      <span aria-hidden="true">{flags[language]}</span>
      <span className="sr-only">{t('language.label')}</span>
      <select
        aria-label={t('language.label')}
        value={language}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
        className="max-w-[6.5rem] cursor-pointer bg-transparent text-inherit outline-none"
      >
        {supportedLanguages.map((code) => <option key={code} value={code}>{t(`language.${code}`)}</option>)}
      </select>
    </label>
  );
}

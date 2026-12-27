import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import si from './locales/si.json';
import ta from './locales/ta.json';

export const LANGUAGE_STORAGE_KEY = 'pawzo_language';
export const supportedLanguages = ['en', 'si', 'ta'];

let savedLanguage = 'en';
try {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (supportedLanguages.includes(stored)) savedLanguage = stored;
} catch {
  // Storage can be disabled; English remains the fallback.
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, si: { translation: si }, ta: { translation: ta } },
  lng: savedLanguage,
  fallbackLng: 'en',
  supportedLngs: supportedLanguages,
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
});

i18n.on('languageChanged', (language) => {
  if (!supportedLanguages.includes(language)) return;
  try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* Storage may be unavailable. */ }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
    document.documentElement.dataset.locale = language;
  }
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = savedLanguage;
  document.documentElement.dataset.locale = savedLanguage;
}

export default i18n;

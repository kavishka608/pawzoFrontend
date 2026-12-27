import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';

export const toLegacyKey = (value) => String(value)
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '');

/** Translate known shared UI copy while preserving dynamic or user supplied text. */
export function useUiText() {
  const { t } = useTranslation();
  return (value) => translateUiText(value, t);
}

export function translateUiText(value, translator = i18n.t.bind(i18n)) {
  if (typeof value !== 'string' || !value) return value;
  const key = toLegacyKey(value);
  return key ? translator(`uiText.${key}`, { defaultValue: value }) : value;
}

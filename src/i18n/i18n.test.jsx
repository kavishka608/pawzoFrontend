import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import i18n, { LANGUAGE_STORAGE_KEY } from './index';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { api } from '@/services/apiClient';
import { StatusBadge } from '@/components/ui/Badge';
import en from './locales/en.json';
import si from './locales/si.json';
import ta from './locales/ta.json';

const flattenKeys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => (
  child && typeof child === 'object'
    ? flattenKeys(child, prefix ? `${prefix}.${key}` : key)
    : [prefix ? `${prefix}.${key}` : key]
));

describe('language support', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('starts in English and switches to Sinhala immediately', async () => {
    render(<LanguageSwitcher />);
    const selector = screen.getByRole('combobox', { name: 'Language' });
    expect(selector).toHaveValue('en');
    fireEvent.change(selector, { target: { value: 'si' } });
    expect(await screen.findByRole('combobox', { name: 'භාෂාව' })).toHaveValue('si');
    expect(document.documentElement).toHaveAttribute('lang', 'si');
  });

  it('switches to Tamil and stores the selected language', async () => {
    render(<LanguageSwitcher />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'ta' } });
    expect(await screen.findByRole('combobox', { name: 'மொழி' })).toHaveValue('ta');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ta');
  });

  it('restores the saved language and keeps all locale catalogs in sync', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ta');
    await i18n.changeLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
    expect(i18n.resolvedLanguage).toBe('ta');
    expect(flattenKeys(si).sort()).toEqual(flattenKeys(en).sort());
    expect(flattenKeys(ta).sort()).toEqual(flattenKeys(en).sort());
  });

  it('sends the selected locale through the shared API client', async () => {
    await i18n.changeLanguage('si');
    let requestConfig;
    await api.get('/locale-test', {
      adapter: async (config) => {
        requestConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      },
    });
    expect(requestConfig.headers['X-Locale']).toBe('si');
  });

  it('translates a backend status for display without changing its source value', async () => {
    const status = 'open';
    const view = render(<StatusBadge status={status} />);
    expect(view.container).toHaveTextContent('Open');
    await i18n.changeLanguage('ta');
    expect(view.container).toHaveTextContent('திறந்தது');
    expect(status).toBe('open');
  });
});

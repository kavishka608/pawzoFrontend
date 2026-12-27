/** Display helpers shared across pages. */
import i18n from '@/i18n';

const localeCodes = { en: 'en-US', si: 'si-LK', ta: 'ta-LK' };
const activeLocale = () => localeCodes[i18n.resolvedLanguage] || localeCodes.en;

export const titleCase = (value) =>
  value == null
    ? ''
    : String(value)
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());

export function formatDate(value, opts = {}) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(activeLocale(), { year: 'numeric', month: 'short', day: 'numeric', ...opts });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(activeLocale(), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(value) {
  if (!value) return '';
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return new Intl.RelativeTimeFormat(activeLocale(), { numeric: 'auto' }).format(0, 'second');
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    const n = Math.floor(diff / secs);
    if (n >= 1) return new Intl.RelativeTimeFormat(activeLocale(), { numeric: 'auto' }).format(-n, unit);
  }
  return new Intl.RelativeTimeFormat(activeLocale(), { numeric: 'auto' }).format(0, 'second');
}

export function formatMoney(amount, currency = 'LKR') {
  if (amount === null || amount === undefined || amount === '') return '—';
  const n = Number(amount);
  if (Number.isNaN(n)) return String(amount);
  try {
  return new Intl.NumberFormat(activeLocale(), { style: 'currency', currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

export const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
};

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

/** Age from a date of birth, e.g. "2 yrs 3 mos". */
export function petAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 0) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo${m === 1 ? '' : 's'}`;
  return m ? `${y} yr${y > 1 ? 's' : ''} ${m} mo` : `${y} yr${y > 1 ? 's' : ''}`;
}

/**
 * Converts a <input type="datetime-local"> value ("2026-10-24T10:30") into
 * the backend's required `Y-m-d\TH:i:sP` format with the local UTC offset.
 */
export function toIsoWithOffset(localValue) {
  if (!localValue) return '';
  const d = new Date(localValue);
  if (Number.isNaN(d.getTime())) return localValue;
  const pad = (n) => String(Math.abs(Math.trunc(n))).padStart(2, '0');
  const offset = -d.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${pad(offset / 60)}:${pad(offset % 60)}`
  );
}

/** ISO string → value usable by <input type="datetime-local">. */
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO/date string → "YYYY-MM-DD" for <input type="date">. */
export const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

export const todayInput = () => new Date().toISOString().slice(0, 10);

export function nowLocalInput() {
  return toLocalInput(new Date().toISOString());
}

/**
 * Normalises the two pagination shapes the API returns:
 *  - Laravel paginator:       { data, current_page, last_page, total, per_page }
 *  - API resource collection: { data, meta: { current_page, last_page, total, per_page } }
 */
export function normalizePage(payload) {
  if (!payload) return { items: [], page: 1, lastPage: 1, total: 0, perPage: 15 };
  if (Array.isArray(payload)) return { items: payload, page: 1, lastPage: 1, total: payload.length, perPage: payload.length };
  const meta = payload.meta && typeof payload.meta.current_page !== 'undefined' ? payload.meta : payload;
  return {
    items: Array.isArray(payload.data) ? payload.data : [],
    page: Number(meta.current_page || 1),
    lastPage: Number(meta.last_page || 1),
    total: Number(meta.total ?? (payload.data?.length || 0)),
    perPage: Number(meta.per_page || 15),
    from: meta.from,
    to: meta.to,
  };
}

/** Builds a WhatsApp deep link from a phone number. */
export const whatsappLink = (phone) => (phone ? `https://wa.me/${String(phone).replace(/[^0-9]/g, '')}` : null);
export function formatNumber(value, options) {
  return new Intl.NumberFormat(activeLocale(), options).format(value);
}


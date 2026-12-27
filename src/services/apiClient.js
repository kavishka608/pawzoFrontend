import axios from 'axios';
import i18n from '@/i18n';

export const API_URL = import.meta.env.VITE_API_URL || '/api';
export const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || '/storage';

const TOKEN_KEY = 'pawzo_token';
const USER_KEY = 'pawzo_user';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* storage unavailable */
    }
  },
  getUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser: (user) => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      /* storage unavailable */
    }
  },
};

/**
 * Shared axios instance. Laravel Sanctum personal access tokens are sent as
 * `Authorization: Bearer <token>` on every request.
 */
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  config.headers['X-Locale'] = i18n.resolvedLanguage || 'en';
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let unauthorizedHandler = null;
/** AuthContext registers a callback so a 401 anywhere logs the user out. */
export const onUnauthorized = (fn) => {
  unauthorizedHandler = fn;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthCall = /\/(login|register|email\/verify)$/.test(url);
    if (status === 401 && !isAuthCall && tokenStore.get()) {
      tokenStore.clear();
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

/** Normalises any Laravel error payload into a single readable message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (!error?.response) {
    return 'Cannot reach the server. Check your connection or the API URL.';
  }
  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat()[0];
    if (first) return first;
  }
  if (typeof data?.message === 'string' && data.message) return data.message;
  if (error.response.status === 429) return 'Too many requests. Please wait a moment.';
  return fallback;
}

/** Returns `{ field: 'first message' }` from a 422 response, for inline form errors. */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!errors || typeof errors !== 'object') return {};
  return Object.fromEntries(
    Object.entries(errors).map(([key, messages]) => [key, Array.isArray(messages) ? messages[0] : String(messages)]),
  );
}

/**
 * Builds a multipart FormData body. Arrays become `key[]` entries (or
 * `key[i][sub]` for arrays of objects), booleans become 1/0, null/undefined
 * values are skipped.
 */
export function toFormData(values, { method } = {}) {
  const fd = new FormData();
  const append = (key, value) => {
    if (value === undefined || value === null || value === '') return;
    if (value instanceof File || value instanceof Blob) {
      fd.append(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => {
        if (item instanceof File || item instanceof Blob || typeof item !== 'object' || item === null) {
          append(`${key}[]`, item);
        } else {
          Object.entries(item).forEach(([sub, v]) => append(`${key}[${i}][${sub}]`, v));
        }
      });
    } else if (typeof value === 'boolean') {
      fd.append(key, value ? '1' : '0');
    } else if (typeof value === 'object') {
      Object.entries(value).forEach(([sub, v]) => append(`${key}[${sub}]`, v));
    } else {
      fd.append(key, value);
    }
  };
  Object.entries(values).forEach(([k, v]) => append(k, v));
  // PHP only parses multipart bodies on POST, so PUT/PATCH with files is spoofed.
  if (method) fd.append('_method', method.toUpperCase());
  return fd;
}

/** Turns a stored relative path (e.g. "pets/3/a.jpg") into a usable URL. */
export function storageUrl(path) {
  if (!path) return null;
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${STORAGE_URL.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`;
}

/** Removes empty values so they are not sent as query params. */
export function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all-any'),
  );
}

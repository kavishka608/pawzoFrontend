import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/services/apiClient';

/**
 * useMutation wrapper that shows success/error toasts and invalidates the
 * given query keys on success.
 */
export function useApiMutation(mutationFn, { success, invalidate = [], onSuccess, onError, silentError = false } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (data, vars, ctx) => {
      await Promise.all(invalidate.map((key) => qc.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] })));
      const msg = typeof success === 'function' ? success(data, vars) : success ?? data?.message;
      if (msg) toast.success(msg);
      onSuccess?.(data, vars, ctx);
    },
    onError: (error, vars, ctx) => {
      if (!silentError && error?.response?.status !== 422) toast.error(getErrorMessage(error));
      else if (!silentError && error?.response?.status === 422) toast.error(getErrorMessage(error, 'Please fix the highlighted fields.'));
      onError?.(error, vars, ctx);
    },
  });
}

export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Keeps list filters + page together; resetting page when filters change. */
export function useFilters(initial = {}) {
  const [filters, setFilters] = useState({ page: 1, ...initial });
  const update = (patch) => setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  const reset = () => setFilters({ page: 1, ...initial });
  return [filters, update, reset];
}

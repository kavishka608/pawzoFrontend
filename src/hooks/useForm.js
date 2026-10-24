import { useCallback, useState } from 'react';
import { getFieldErrors } from '@/services/apiClient';

/**
 * Validates `values` against a field schema.
 * Rules per field: required, minLength, maxLength, min, max, pattern, patternMessage,
 * match (other field name), validate(value, values) → message | undefined.
 */
export function validateSchema(fields, values) {
  const errors = {};
  fields.forEach((f) => {
    if (!f.name || f.hidden?.(values)) return;
    const label = f.label || f.name;
    if (f.type === 'location') {
      const req = typeof f.required === 'function' ? f.required(values) : f.required;
      const missing = values.latitude === '' || values.latitude == null || values.longitude === '' || values.longitude == null;
      if (req && missing) errors[f.name] = 'Drop a pin on the map.';
      return;
    }
    const v = values[f.name];
    const isEmpty = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
    const required = typeof f.required === 'function' ? f.required(values) : f.required;
    if (required && isEmpty) {
      errors[f.name] = `${label} is required.`;
      return;
    }
    if (isEmpty) return;
    if (f.minLength && String(v).length < f.minLength) errors[f.name] = `${label} must be at least ${f.minLength} characters.`;
    else if (f.maxLength && String(v).length > f.maxLength) errors[f.name] = `${label} may not exceed ${f.maxLength} characters.`;
    else if (f.min !== undefined && Number(v) < f.min) errors[f.name] = `${label} must be at least ${f.min}.`;
    else if (f.max !== undefined && Number(v) > f.max) errors[f.name] = `${label} may not be greater than ${f.max}.`;
    else if (f.pattern && !f.pattern.test(String(v))) errors[f.name] = f.patternMessage || `${label} format is invalid.`;
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) errors[f.name] = 'Enter a valid email address.';
    else if (f.match && v !== values[f.match]) errors[f.name] = f.matchMessage || `${label} does not match.`;
    if (!errors[f.name] && f.validate) {
      const msg = f.validate(v, values);
      if (msg) errors[f.name] = msg;
    }
  });
  return errors;
}

/** Minimal form state hook with client + server (422) error handling. */
export function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const setValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const bind = useCallback(
    (name) => ({
      name,
      value: values[name] ?? '',
      onChange: (e) => setValue(name, e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e),
      error: errors[name],
    }),
    [values, errors, setValue],
  );

  const validate = useCallback(
    (fields) => {
      const errs = validateSchema(fields, values);
      setErrors(errs);
      return Object.keys(errs).length === 0;
    },
    [values],
  );

  /** Maps Laravel 422 `errors` (incl. dotted keys like photos.0) onto fields. */
  const setServerErrors = useCallback((error) => {
    const fieldErrors = getFieldErrors(error);
    const mapped = {};
    Object.entries(fieldErrors).forEach(([k, msg]) => {
      const root = k.split('.')[0];
      if (!mapped[root]) mapped[root] = msg;
    });
    setErrors(mapped);
    return mapped;
  }, []);

  const reset = useCallback((next = initialValues) => {
    setValues(next);
    setErrors({});
  }, [initialValues]);

  return { values, setValues, setValue, errors, setErrors, bind, validate, setServerErrors, reset };
}

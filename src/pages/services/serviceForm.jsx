import { CURRENCIES, PHONE_PATTERN } from '@/utils/constants';
import { Input } from '@/components/ui';

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function OpeningHoursField({ values, setValue }) {
  const hours = values.opening_hours || {};
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">Opening hours</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {DAYS.map((d) => (
          <Input
            key={d}
            placeholder={`${d[0].toUpperCase()}${d.slice(1)} · e.g. 9:00–17:00 or Closed`}
            aria-label={`${d} hours`}
            maxLength={100}
            value={hours[d] || ''}
            onChange={(e) => setValue('opening_hours', { ...hours, [d]: e.target.value })}
          />
        ))}
      </div>
    </div>
  );
}

export const serviceFields = (typeOptions, { isNew }) => [
  { name: 'name', label: 'Service name', required: isNew, maxLength: 150 },
  { name: 'service_type', label: 'Service type', type: 'select', required: isNew, options: typeOptions },
  { name: 'short_description', label: 'Short description', maxLength: 500, span: 2 },
  { name: 'description', label: 'Full description', type: 'textarea', required: isNew, maxLength: 5000 },
  { name: 'price_from', label: 'Price from', type: 'number', required: isNew, min: 0, max: 9999999, step: '0.01' },
  {
    name: 'price_to',
    label: 'Price to (optional)',
    type: 'number',
    min: 0,
    max: 9999999,
    step: '0.01',
    validate: (v, all) => (all.price_from !== '' && Number(v) < Number(all.price_from) ? 'Must be at least the starting price.' : undefined),
  },
  { name: 'currency', label: 'Currency', type: 'select', options: CURRENCIES, placeholder: undefined },
  { name: 'contact_phone', label: 'Contact phone', type: 'tel', required: isNew, pattern: PHONE_PATTERN, patternMessage: 'Use 9–15 digits, optional leading +.' },
  { name: 'contact_email', label: 'Contact email', type: 'email', maxLength: 150 },
  { name: 'location_name', label: 'Location', required: isNew, maxLength: 255 },
  { name: 'map', label: 'Pin your location', type: 'location', required: isNew },
  { name: 'opening_hours', type: 'custom', span: 2, render: (ctx) => <OpeningHoursField {...ctx} /> },
  ...(isNew ? [{ name: 'photos', label: 'Photos', type: 'files', required: true, maxFiles: 5, maxSizeMb: 5 }] : []),
];

export const serviceInitial = (s) => ({
  name: s?.name || '',
  service_type: s?.service_type || '',
  short_description: s?.short_description || '',
  description: s?.description || '',
  price_from: s?.price_from ?? '',
  price_to: s?.price_to ?? '',
  currency: s?.currency || 'LKR',
  contact_phone: s?.contact_phone || '',
  contact_email: s?.contact_email || '',
  location_name: s?.location_name || '',
  latitude: s?.latitude ?? '',
  longitude: s?.longitude ?? '',
  opening_hours: s?.opening_hours || {},
  photos: [],
});

export function servicePayload(v, { isNew }) {
  // eslint-disable-next-line no-unused-vars
  const { photos, map, ...rest } = v;
  const hours = Object.fromEntries(Object.entries(rest.opening_hours || {}).filter(([, h]) => h && h.trim()));
  const out = { ...rest, opening_hours: Object.keys(hours).length ? hours : null };
  ['short_description', 'price_to', 'contact_email'].forEach((k) => {
    if (out[k] === '') out[k] = null;
  });
  if (isNew) {
    if (!out.opening_hours) delete out.opening_hours;
    Object.keys(out).forEach((k) => out[k] === null && delete out[k]);
    out.photos = photos;
  }
  return out;
}

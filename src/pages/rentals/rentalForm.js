import { GENDERS, PHONE_PATTERN } from '@/utils/constants';
import { todayInput, toDateInput } from '@/utils/format';

export const rentalFields = (typeOptions, { isNew }) => [
  { type: 'section', label: 'The pet' },
  { name: 'pet_name', label: 'Pet name', required: isNew, maxLength: 120 },
  { name: 'pet_type', label: 'Type', type: 'select', required: isNew, options: typeOptions },
  { name: 'breed', label: 'Breed', maxLength: 100 },
  { name: 'gender', label: 'Gender', type: 'select', required: isNew, options: GENDERS },
  { name: 'age', label: 'Age', maxLength: 50 },
  { name: 'color', label: 'Colour', maxLength: 100 },
  { name: 'characteristics', label: 'Temperament & characteristics', type: 'textarea', maxLength: 2000, rows: 2 },
  { type: 'section', label: 'The listing' },
  { name: 'purpose', label: 'Suitable for', maxLength: 200, placeholder: 'e.g. Photo shoots, companionship, events' },
  { name: 'price_per_day', label: 'Price per day (LKR)', type: 'number', required: isNew, min: 0.01, max: 100000, step: '0.01' },
  {
    name: 'available_from',
    label: 'Available from',
    type: 'date',
    required: isNew,
    minValue: todayInput(),
    validate: (v) => (v < todayInput() ? 'Must be today or later.' : undefined),
  },
  {
    name: 'available_to',
    label: 'Available to',
    type: 'date',
    required: isNew,
    validate: (v, all) => (all.available_from && v <= all.available_from ? 'Must be after the start date.' : undefined),
  },
  { name: 'contact_phone', label: 'Contact phone', type: 'tel', pattern: PHONE_PATTERN, patternMessage: 'Use 9–15 digits, optional leading +.' },
  { name: 'description', label: 'Description', type: 'textarea', required: isNew, maxLength: 5000 },
  { name: 'location_name', label: 'Location', required: isNew, maxLength: 255 },
  { name: 'map', label: 'Pin location', type: 'location', required: isNew },
  ...(isNew ? [{ name: 'photos', label: 'Photos', type: 'files', required: true, maxFiles: 5, maxSizeMb: 5 }] : []),
];

export const rentalInitial = (r) => ({
  pet_name: r?.pet_name || '',
  pet_type: r?.pet_type || '',
  breed: r?.breed || '',
  gender: r?.gender || '',
  age: r?.age || '',
  color: r?.color || '',
  characteristics: r?.characteristics || '',
  purpose: r?.purpose || '',
  price_per_day: r?.price_per_day ?? '',
  available_from: toDateInput(r?.available_from),
  available_to: toDateInput(r?.available_to),
  contact_phone: r?.contact_phone || '',
  description: r?.description || '',
  location_name: r?.location_name || '',
  latitude: r?.latitude ?? '',
  longitude: r?.longitude ?? '',
  photos: [],
});

export function rentalPayload(v, { isNew, original }) {
  // eslint-disable-next-line no-unused-vars
  const { photos, map, ...rest } = v;
  const out = { ...rest };
  ['breed', 'age', 'color', 'characteristics', 'purpose', 'contact_phone'].forEach((k) => {
    if (out[k] === '') out[k] = isNew ? undefined : null;
  });
  if (!isNew && original) {
    // Dates validate against "today", so only send them when they change.
    if (out.available_from === (original.available_from || '').slice(0, 10)) delete out.available_from;
    if (out.available_to === (original.available_to || '').slice(0, 10) && !out.available_from) delete out.available_to;
  }
  if (isNew) out.photos = photos;
  return out;
}

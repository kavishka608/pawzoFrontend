import { GENDERS } from '@/utils/constants';
import { todayInput, toDateInput } from '@/utils/format';

export const petFields = (typeOptions) => [
  { name: 'name', label: 'Name', required: true, maxLength: 100 },
  { name: 'type', label: 'Type', type: 'select', required: true, options: typeOptions },
  { name: 'breed', label: 'Breed', maxLength: 100 },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
  {
    name: 'date_of_birth',
    label: 'Date of birth',
    type: 'date',
    maxValue: todayInput(),
    validate: (v) => (v && v > todayInput() ? 'Date of birth cannot be in the future.' : undefined),
  },
  { name: 'color', label: 'Colour', maxLength: 50 },
  { name: 'weight', label: 'Weight (kg)', type: 'number', min: 0, max: 999.99, step: '0.01' },
  { name: 'characteristics', label: 'Characteristics & notes', type: 'textarea', maxLength: 2000, rows: 3 },
];

export const petInitial = (pet) => ({
  name: pet?.name || '',
  type: pet?.type || '',
  breed: pet?.breed || '',
  gender: pet?.gender || '',
  date_of_birth: toDateInput(pet?.date_of_birth),
  color: pet?.color || '',
  weight: pet?.weight ?? '',
  characteristics: pet?.characteristics || '',
});

/** Converts empty strings to null so optional columns are cleared, not rejected. */
export const nullify = (values) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? null : v]));

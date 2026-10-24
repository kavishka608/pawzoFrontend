import { SearchX, HeartHandshake, Dog } from 'lucide-react';
import { lostPetService, foundPetService, strayReportService } from '@/services/communityService';
import { GENDERS, REPORT_PET_TYPES, LOST_FOUND_STATUSES, STRAY_STATUSES, STRAY_CONDITIONS, PHONE_PATTERN } from '@/utils/constants';
import { nowLocalInput, toIsoWithOffset, toLocalInput } from '@/utils/format';

const phoneRule = { pattern: PHONE_PATTERN, patternMessage: 'Use 9–15 digits, optional leading +.' };

/** Per-module config so lost, found and stray reports share one set of pages. */
export const REPORT_CONFIG = {
  lost: {
    kind: 'lost',
    path: '/lost-pets',
    service: lostPetService,
    queryKey: 'lost-pets',
    title: 'Lost pets',
    singular: 'lost pet report',
    description: 'Pets reported missing by their owners. Open a report to see smart matches with found pets.',
    icon: SearchX,
    color: '#e11d48',
    dateKey: 'lost_at',
    dateLabel: 'Last seen',
    statuses: LOST_FOUND_STATUSES,
    resolvedStatus: 'reunited',
    ownerFlag: 'is_owner',
    whatsappRequired: true,
    hasMatches: true,
    complaintTarget: 'lost',
    createCta: 'Report a lost pet',
  },
  found: {
    kind: 'found',
    path: '/found-pets',
    service: foundPetService,
    queryKey: 'found-pets',
    title: 'Found pets',
    singular: 'found pet report',
    description: 'Pets found by the community. Matches against lost reports are calculated automatically.',
    icon: HeartHandshake,
    color: '#059669',
    dateKey: 'found_at',
    dateLabel: 'Found',
    statuses: LOST_FOUND_STATUSES,
    resolvedStatus: 'reunited',
    ownerFlag: 'is_owner',
    whatsappRequired: true,
    hasMatches: true,
    complaintTarget: 'found',
    createCta: 'Report a found pet',
  },
  stray: {
    kind: 'stray',
    path: '/stray-reports',
    service: strayReportService,
    queryKey: 'stray-reports',
    title: 'Stray reports',
    singular: 'stray report',
    description: 'Animals spotted without an owner — help rescuers find and care for them.',
    icon: Dog,
    color: '#d97706',
    dateKey: 'spotted_at',
    dateLabel: 'Spotted',
    statuses: STRAY_STATUSES,
    resolvedStatus: 'rescued',
    ownerFlag: 'is_reporter',
    whatsappRequired: false,
    hasMatches: false,
    hasCondition: true,
    complaintTarget: 'stray',
    createCta: 'Report a stray',
  },
};

/** Form schema. On update photos are managed separately and fields are optional. */
export function reportFields(cfg, { isNew }) {
  return [
    { type: 'section', label: 'About the animal' },
    { name: 'pet_name', label: cfg.kind === 'lost' ? 'Pet name' : 'Name (if known)', maxLength: 100 },
    { name: 'pet_type', label: 'Type', type: 'select', required: isNew, options: REPORT_PET_TYPES },
    { name: 'breed', label: 'Breed', maxLength: 100 },
    { name: 'gender', label: 'Gender', type: 'select', required: isNew, options: GENDERS },
    { name: 'color', label: 'Colour', required: isNew, maxLength: 100 },
    { name: 'age_description', label: 'Age (e.g. "about 2 years")', maxLength: 100 },
    ...(cfg.hasCondition ? [{ name: 'animal_condition', label: 'Condition', type: 'select', required: isNew, options: STRAY_CONDITIONS }] : []),
    { name: 'distinguishing_features', label: 'Distinguishing features', type: 'textarea', maxLength: 2000, rows: 2 },
    { name: 'description', label: 'Description', type: 'textarea', required: isNew, maxLength: 5000, rows: 3 },
    { type: 'section', label: 'When & where' },
    {
      name: 'occurred_at',
      label: `${cfg.dateLabel} at`,
      type: 'datetime-local',
      required: isNew,
      maxValue: nowLocalInput(),
      validate: (v) => (v && new Date(v) > new Date() ? 'This cannot be in the future.' : undefined),
    },
    { name: 'location_name', label: 'Location name', required: isNew, maxLength: 255, placeholder: 'e.g. Viharamahadevi Park, Colombo 07' },
    { name: 'map', label: 'Pin on map', type: 'location', required: isNew },
    { type: 'section', label: 'Contact' },
    { name: 'contact_name', label: 'Contact name', required: isNew, maxLength: 100 },
    { name: 'contact_phone', label: 'Contact phone', type: 'tel', required: isNew, ...phoneRule },
    { name: 'whatsapp_number', label: cfg.whatsappRequired ? 'WhatsApp number' : 'WhatsApp (optional)', type: 'tel', required: isNew && cfg.whatsappRequired, ...phoneRule },
    ...(isNew ? [{ name: 'photos', label: 'Photos', type: 'files', required: true, maxFiles: 5, maxSizeMb: 5, hint: '1–5 photos · JPG, PNG or WEBP · 5 MB each' }] : []),
  ];
}

export function reportInitial(cfg, r, user) {
  return {
    pet_name: r?.pet_name || '',
    pet_type: r?.pet_type || '',
    breed: r?.breed || '',
    gender: r?.gender || '',
    color: r?.color || '',
    age_description: r?.age_description || '',
    animal_condition: r?.animal_condition || '',
    distinguishing_features: r?.distinguishing_features || '',
    description: r?.description || '',
    occurred_at: r ? toLocalInput(r[cfg.dateKey]) : nowLocalInput(),
    location_name: r?.location_name || '',
    latitude: r?.latitude ?? '',
    longitude: r?.longitude ?? '',
    contact_name: r?.contact_name || user?.name || '',
    contact_phone: r?.contact_phone || user?.phone || '',
    whatsapp_number: r?.whatsapp_number || '',
    photos: [],
  };
}

/** Maps form values → API payload (renames the date key, formats with offset). */
export function reportPayload(cfg, values, { isNew }) {
  // eslint-disable-next-line no-unused-vars
  const { occurred_at: occurred, photos, map: _map, ...rest } = values;
  const out = { ...rest, [cfg.dateKey]: toIsoWithOffset(occurred) };
  if (!cfg.hasCondition) delete out.animal_condition;
  Object.keys(out).forEach((k) => {
    if (out[k] === '') out[k] = isNew ? undefined : null;
  });
  // Required fields must not be nulled on PATCH.
  if (!isNew) {
    ['pet_type', 'gender', 'color', 'description', 'location_name', 'contact_name', 'contact_phone', cfg.dateKey].forEach((k) => {
      if (out[k] === null) delete out[k];
    });
    if (cfg.whatsappRequired && out.whatsapp_number === null) delete out.whatsapp_number;
    if (out.latitude === null || out.longitude === null) {
      delete out.latitude;
      delete out.longitude;
    }
  }
  if (isNew) out.photos = photos;
  return out;
}

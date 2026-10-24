/**
 * Enumerations mirrored from the Laravel models (app/Models/*::CONST).
 * Keep these in sync with the backend.
 */

const opts = (values, labels = {}) =>
  values.map((v) => ({ value: v, label: labels[v] || v.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }));

export const GENDERS = opts(['male', 'female', 'unknown']);
export const REPORT_PET_TYPES = opts(['dog', 'cat', 'bird', 'rabbit', 'other']);
export const LOST_FOUND_STATUSES = opts(['open', 'reunited', 'closed']);
export const STRAY_STATUSES = opts(['open', 'rescued', 'closed']);
export const STRAY_CONDITIONS = opts(['healthy', 'injured', 'sick', 'unknown']);

export const HEALTH_RECORD_TYPES = opts(['medical_history', 'vet_visit', 'treatment', 'disease', 'medication']);
export const REMINDER_TYPES = opts(['vaccination', 'medication', 'deworming', 'vet_appointment', 'grooming']);
export const REMINDER_STATUSES = opts(['pending', 'overdue', 'completed', 'dismissed']);

export const PET_REPORT_REASONS = opts(['fake_profile', 'inappropriate_content', 'scam', 'animal_welfare', 'other']);
export const PET_REPORT_STATUSES = opts(['pending', 'reviewed', 'resolved', 'dismissed']);

export const PET_NAME_STYLES = opts(['Cute', 'Cool', 'Royal', 'Funny', 'Sinhala', 'English', 'Unique', 'Food-inspired']);

export const SERVICE_TYPES = opts(['veterinary', 'grooming', 'boarding', 'sitting', 'walking', 'training']);
export const SERVICE_STATUSES = opts(['pending', 'approved', 'rejected', 'removed']);
export const CURRENCIES = opts(['LKR', 'USD', 'EUR', 'GBP', 'INR'], { LKR: 'LKR', USD: 'USD', EUR: 'EUR', GBP: 'GBP', INR: 'INR' });

export const RENTAL_STATUSES = opts(['active', 'paused', 'closed']);
export const RENTAL_REQUEST_STATUSES = opts(['pending', 'accepted', 'rejected', 'cancelled']);

export const BOOKING_STATUSES = opts(['pending', 'accepted', 'rejected', 'completed', 'cancelled']);
export const ORDER_STATUSES = BOOKING_STATUSES;

export const PET_SALE_STATUSES = opts(['available', 'reserved', 'sold']);
export const BUSINESS_STATUSES = opts(['pending', 'approved', 'rejected']);

export const REVIEW_TYPES = opts(['product', 'business', 'pet-sale', 'service'], { 'pet-sale': 'Pet sale' });

export const COMPLAINT_TARGETS = opts(
  ['user', 'business', 'product', 'pet-sale', 'pet', 'lost', 'found', 'stray', 'service', 'rental', 'review', 'match'],
  { 'pet-sale': 'Pet sale', lost: 'Lost pet report', found: 'Found pet report', stray: 'Stray report', match: 'Smart match' },
);
export const COMPLAINT_REASONS = opts([
  'fake_account',
  'fake_business',
  'scam',
  'fake_report',
  'inappropriate_content',
  'suspicious_activity',
  'service_complaint',
  'incorrect_match',
  'animal_welfare',
  'other',
]);
export const COMPLAINT_STATUSES = opts(['pending', 'investigating', 'resolved', 'dismissed']);

export const NOTIFICATION_TYPES = opts([
  'smart_match_found',
  'vaccination_reminder',
  'medicine_reminder',
  'health_reminder',
  'rental_request',
  'business_approved',
  'business_rejected',
  'admin_announcement',
  'service_approved',
  'service_rejected',
  'service_removed',
]);

export const LISTING_CATEGORY_GROUPS = opts(['pet', 'service', 'rental']);

export const HEALTH_QR_SECTIONS = [
  { key: 'pet_details', label: 'Pet details' },
  { key: 'vaccinations', label: 'Vaccinations' },
  { key: 'medical_history', label: 'Medical history' },
  { key: 'medications', label: 'Medications' },
  { key: 'characteristics', label: 'Characteristics' },
];

/** Phone format accepted by the lost/found/stray/service validators. */
export const PHONE_PATTERN = /^\+?[0-9]{9,15}$/;

export const DEFAULT_CENTER = {
  lat: Number(import.meta.env.VITE_MAP_DEFAULT_LAT || 6.9271),
  lng: Number(import.meta.env.VITE_MAP_DEFAULT_LNG || 79.8612),
};

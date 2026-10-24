import { api, toFormData, cleanParams } from './apiClient';

/** Pets, photos, health records, vaccinations, reminders, health QR, medication schedules. */
export const petService = {
  list: () => api.get('/pets').then((r) => r.data.pets),
  get: (id) => api.get(`/pets/${id}`).then((r) => r.data.pet),
  create: (payload) => api.post('/pets', payload).then((r) => r.data.pet),
  update: (id, payload) => api.put(`/pets/${id}`, payload).then((r) => r.data.pet),
  remove: (id) => api.delete(`/pets/${id}`).then((r) => r.data),
  uploadPhotos: (id, files) => api.post(`/pets/${id}/photos`, toFormData({ photos: files })).then((r) => r.data.pet),
  deletePhoto: (id, photoId) => api.delete(`/pets/${id}/photos/${photoId}`).then((r) => r.data.pet),
  report: (id, payload) => api.post(`/pets/${id}/report`, payload).then((r) => r.data),
  generateNames: (payload) => api.post('/pet-names/generate', payload).then((r) => r.data),

  // Health records
  healthRecords: (petId, params) =>
    api.get(`/pets/${petId}/health-records`, { params: cleanParams(params) }).then((r) => r.data.records),
  healthSummary: (petId) => api.get(`/pets/${petId}/health-records/summary`).then((r) => r.data),
  createHealthRecord: (petId, payload) => api.post(`/pets/${petId}/health-records`, payload).then((r) => r.data.record),
  updateHealthRecord: (petId, id, payload) =>
    api.put(`/pets/${petId}/health-records/${id}`, payload).then((r) => r.data.record),
  deleteHealthRecord: (petId, id) => api.delete(`/pets/${petId}/health-records/${id}`).then((r) => r.data),
  uploadHealthDocuments: (petId, id, files) =>
    api.post(`/pets/${petId}/health-records/${id}/documents`, toFormData({ documents: files })).then((r) => r.data.record),
  deleteHealthDocument: (petId, id, docId) =>
    api.delete(`/pets/${petId}/health-records/${id}/documents/${docId}`).then((r) => r.data.record),

  // Medication schedules (ongoing medication records only)
  medicationSchedule: (recordId) => api.get(`/health-records/${recordId}/medication-schedule`).then((r) => r.data.data),
  createMedicationSchedule: (recordId, payload) =>
    api.post(`/health-records/${recordId}/medication-schedule`, payload).then((r) => r.data.data),
  toggleMedicationSchedule: (recordId, isActive) =>
    api.patch(`/health-records/${recordId}/medication-schedule`, { is_active: isActive }).then((r) => r.data.data),
  deleteMedicationSchedule: (recordId) => api.delete(`/health-records/${recordId}/medication-schedule`).then((r) => r.data),

  // Vaccinations
  vaccinations: (petId) => api.get(`/pets/${petId}/vaccinations`).then((r) => r.data.vaccinations),
  upcomingVaccinations: (petId) => api.get(`/pets/${petId}/vaccinations/upcoming`).then((r) => r.data),
  createVaccination: (petId, payload) => api.post(`/pets/${petId}/vaccinations`, payload).then((r) => r.data.vaccination),
  updateVaccination: (petId, id, payload) =>
    api.put(`/pets/${petId}/vaccinations/${id}`, payload).then((r) => r.data.vaccination),
  deleteVaccination: (petId, id) => api.delete(`/pets/${petId}/vaccinations/${id}`).then((r) => r.data),

  // Reminders
  reminders: (params) => api.get('/reminders', { params: cleanParams(params) }).then((r) => r.data.reminders),
  petReminders: (petId) => api.get(`/pets/${petId}/reminders`).then((r) => r.data.reminders),
  createReminder: (petId, payload) => api.post(`/pets/${petId}/reminders`, payload).then((r) => r.data.reminder),
  updateReminder: (id, payload) => api.put(`/reminders/${id}`, payload).then((r) => r.data.reminder),
  completeReminder: (id) => api.patch(`/reminders/${id}/complete`).then((r) => r.data.reminder),
  dismissReminder: (id) => api.patch(`/reminders/${id}/dismiss`).then((r) => r.data.reminder),
  deleteReminder: (id) => api.delete(`/reminders/${id}`).then((r) => r.data),

  // Health QR share
  getHealthQr: (petId) => api.get(`/pets/${petId}/health-qr`).then((r) => r.data),
  generateHealthQr: (petId, payload) => api.post(`/pets/${petId}/health-qr`, payload).then((r) => r.data),
  revokeHealthQr: (petId) => api.delete(`/pets/${petId}/health-qr`).then((r) => r.data),
  publicHealth: (token) => api.get(`/public/pets/${token}`).then((r) => r.data),
};

/** Admin-managed category lists (group: pet | service | rental). */
export const listingCategoryService = {
  list: (group) => api.get('/listing-categories', { params: { group } }).then((r) => r.data.data),
};

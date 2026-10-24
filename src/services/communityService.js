import { api, toFormData, cleanParams } from './apiClient';

/**
 * Lost pets, found pets and stray reports share an identical REST shape:
 *   GET / · GET /mine · POST / · GET /{id} · PATCH /{id} · DELETE /{id}
 *   PATCH /{id}/status · POST /{id}/photos · DELETE /{id}/photos/{photo}
 * Responses are Laravel API resources (`{ data, meta, links }`).
 */
const reportResource = (base) => ({
  list: (params) => api.get(`/${base}`, { params: cleanParams(params) }).then((r) => r.data),
  mine: (params) => api.get(`/${base}/mine`, { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => api.get(`/${base}/${id}`).then((r) => r.data.data),
  create: (values) => api.post(`/${base}`, toFormData(values)).then((r) => r.data.data),
  update: (id, values) => api.patch(`/${base}/${id}`, values).then((r) => r.data.data),
  remove: (id) => api.delete(`/${base}/${id}`).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/${base}/${id}/status`, { status }).then((r) => r.data.data),
  addPhotos: (id, files) => api.post(`/${base}/${id}/photos`, toFormData({ photos: files })).then((r) => r.data.data),
  deletePhoto: (id, photoId) => api.delete(`/${base}/${id}/photos/${photoId}`).then((r) => r.data),
});

export const lostPetService = {
  ...reportResource('lost-pets'),
  matches: (id, params) => api.get(`/lost-pets/${id}/matches`, { params: cleanParams(params) }).then((r) => r.data),
  refreshMatches: (id) => api.post(`/lost-pets/${id}/matches/refresh`).then((r) => r.data),
};

export const foundPetService = {
  ...reportResource('found-pets'),
  matches: (id, params) => api.get(`/found-pets/${id}/matches`, { params: cleanParams(params) }).then((r) => r.data),
  refreshMatches: (id) => api.post(`/found-pets/${id}/matches/refresh`).then((r) => r.data),
};

export const strayReportService = reportResource('stray-reports');

/** GeoJSON FeatureCollection of nearby lost/found/stray reports. */
export const mapService = {
  reports: (params) => api.get('/map/reports', { params: cleanParams(params) }).then((r) => r.data),
};

export const notificationService = {
  list: (params) => api.get('/notifications', { params: cleanParams(params) }).then((r) => r.data),
  unreadCount: () => api.get('/notifications/unread-count').then((r) => r.data.count),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: () => api.post('/notifications/read-all').then((r) => r.data),
  remove: (id) => api.delete(`/notifications/${id}`).then((r) => r.data),
};

export const complaintService = {
  create: (payload) => api.post('/complaints', payload).then((r) => r.data),
  mine: (params) => api.get('/complaints/mine', { params: cleanParams(params) }).then((r) => r.data),
};

/** Reviews: type is one of product | business | pet-sale | service. */
export const reviewService = {
  list: (params) => api.get('/reviews', { params: cleanParams(params) }).then((r) => r.data),
  mine: (params) => api.get('/reviews/mine', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload) => api.post('/reviews', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/reviews/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/reviews/${id}`).then((r) => r.data),
};

/** Chatbot works for guests (session_id) and signed-in users (token). */
export const chatbotService = {
  ask: (payload) => api.post('/chatbot/ask', payload).then((r) => r.data),
  conversations: (params) => api.get('/chatbot/conversations', { params: cleanParams(params) }).then((r) => r.data),
  get: (id, params) => api.get(`/chatbot/conversations/${id}`, { params: cleanParams(params) }).then((r) => r.data.data),
  remove: (id, params) => api.delete(`/chatbot/conversations/${id}`, { params: cleanParams(params) }).then((r) => r.data),
};

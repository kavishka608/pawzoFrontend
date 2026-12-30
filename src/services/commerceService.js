import { api, toFormData, cleanParams } from './apiClient';

/** Pet services (grooming, vets, …) + bookings. Requires an approved business to publish. */
export const petServiceListingService = {
  list: (params) => api.get('/services', { params: cleanParams(params) }).then((r) => r.data),
  mine: (params) => api.get('/services/mine', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => api.get(`/services/${id}`).then((r) => r.data.data),
  create: (values) => api.post('/services', toFormData(values)).then((r) => r.data.data),
  update: (id, values) => api.patch(`/services/${id}`, values).then((r) => r.data.data),
  remove: (id) => api.delete(`/services/${id}`).then((r) => r.data),
  addPhotos: (id, files) => api.post(`/services/${id}/photos`, toFormData({ photos: files })).then((r) => r.data.data),
  deletePhoto: (id, photoId) => api.delete(`/services/${id}/photos/${photoId}`).then((r) => r.data),
  book: (id, payload) => api.post(`/services/${id}/bookings`, payload).then((r) => r.data),
};

export const bookingService = {
  mine: (params) => api.get('/service-bookings/mine', { params: cleanParams(params) }).then((r) => r.data),
  incoming: (params) => api.get('/service-bookings/incoming', { params: cleanParams(params) }).then((r) => r.data),
  respond: (id, payload) => api.patch(`/service-bookings/${id}`, payload).then((r) => r.data),
};

/** Pet rentals (owner listings) and rental requests (renter side). */
export const rentalService = {
  list: (params) => api.get('/rentals', { params: cleanParams(params) }).then((r) => r.data),
  mine: (params) => api.get('/rentals/mine', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => api.get(`/rentals/${id}`).then((r) => r.data.data),
  create: (values) => api.post('/rentals', toFormData(values)).then((r) => r.data.data),
  update: (id, values) => api.patch(`/rentals/${id}`, values).then((r) => r.data.data),
  remove: (id) => api.delete(`/rentals/${id}`).then((r) => r.data),
  addPhotos: (id, files) => api.post(`/rentals/${id}/photos`, toFormData({ photos: files })).then((r) => r.data.data),
  deletePhoto: (id, photoId) => api.delete(`/rentals/${id}/photos/${photoId}`).then((r) => r.data),
  requests: (id) => api.get(`/rentals/${id}/requests`).then((r) => r.data.data),
  sendRequest: (id, payload) => api.post(`/rentals/${id}/requests`, payload).then((r) => r.data),
  myRequests: () => api.get('/rental-requests/mine').then((r) => r.data.data),
  respondRequest: (requestId, payload) => api.patch(`/rental-requests/${requestId}`, payload).then((r) => r.data),
};

/** Businesses — a user applies with verification documents; admins approve. */
export const businessService = {
  list: () => api.get('/businesses').then((r) => r.data),
  get: (id) => api.get(`/businesses/${id}`).then((r) => r.data.data),
  create: (values) => api.post('/businesses', toFormData(values)).then((r) => r.data),
  resubmit: (id, values) => {
    const data = toFormData(values);
    ['description', 'address', 'city', 'district', 'website'].forEach((key) => {
      if (values[key] === '') data.set(key, '');
    });
    return api.post(`/businesses/${id}/resubmit`, data).then((r) => r.data);
  },
  update: (id, payload) => api.put(`/businesses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/businesses/${id}`).then((r) => r.data),
  types: () => api.get('/business-types').then((r) => r.data.data),
  downloadDocument: (businessId, documentId) =>
  api.get(
    `/businesses/${businessId}/documents/${documentId}`,
    { responseType: 'blob' }
  ).then((r) => r.data),
};

/** Marketplace products (Laravel length-aware paginator responses). */
export const productService = {
  list: (params) => api.get('/products', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => api.get(`/products/${id}`).then((r) => r.data.data),
  create: (values) => api.post('/products', toFormData(values)).then((r) => r.data),
  update: (id, values) => api.post(`/products/${id}`, toFormData(values, { method: 'PUT' })).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  categories: () => api.get('/product-categories').then((r) => r.data.data),
};

/** Pets for sale (requires an approved business to list). */
export const petSaleService = {
  list: (params) => api.get('/pet-sales', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => api.get(`/pet-sales/${id}`).then((r) => r.data.data),
  create: (values) => api.post('/pet-sales', toFormData(values)).then((r) => r.data),
  update: (id, values) => api.post(`/pet-sales/${id}`, toFormData(values, { method: 'PUT' })).then((r) => r.data),
  remove: (id) => api.delete(`/pet-sales/${id}`).then((r) => r.data),
};

/** Order requests for products / pet-sale listings. */
export const orderService = {
  mine: (params) => api.get('/marketplace-orders/mine', { params: cleanParams(params) }).then((r) => r.data),
  incoming: (params) => api.get('/marketplace-orders/incoming', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload) => api.post('/marketplace-orders', payload).then((r) => r.data),
  respond: (id, status) => api.patch(`/marketplace-orders/${id}`, { status }).then((r) => r.data),
};

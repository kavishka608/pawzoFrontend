import { api, cleanParams } from './apiClient';

const get = (url, params) => api.get(url, { params: cleanParams(params) }).then((r) => r.data);

/** Every /api/admin/* endpoint (requires role = admin). */
export const adminService = {
  dashboard: () => get('/admin/dashboard'),
  dashboardStats: () => get('/admin/dashboard/stats'),

  // Users
  users: (params) => get('/admin/users', params),
  user: (id) => get(`/admin/users/${id}`),
  userActivity: (id) => get(`/admin/users/${id}/activity`),
  setUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { is_active: isActive }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),

  // Pets & pet profile reports
  pets: (params) => get('/admin/pets', params),
  pet: (id) => get(`/admin/pets/${id}`),
  deletePet: (id) => api.delete(`/admin/pets/${id}`).then((r) => r.data),
  restorePet: (id) => api.patch(`/admin/pets/${id}/restore`).then((r) => r.data),
  petReports: (params) => get('/admin/pet-reports', params),
  reviewPetReport: (id, payload) => api.patch(`/admin/pet-reports/${id}`, payload).then((r) => r.data),

  // Business verification
  businesses: (params) => get('/admin/business-verifications', params),
  businessStats: () => get('/admin/business-verifications/stats'),
  business: (id) => get(`/admin/business-verifications/${id}`).then((d) => d.data),
  approveBusiness: (id) => api.post(`/admin/business-verifications/${id}/approve`).then((r) => r.data),
  rejectBusiness: (id, reason) => api.post(`/admin/business-verifications/${id}/reject`, { reason }).then((r) => r.data),

  // Business types / product categories / listing categories
  businessTypes: () => get('/admin/business-types').then((d) => d.data),
  createBusinessType: (payload) => api.post('/admin/business-types', payload).then((r) => r.data),
  updateBusinessType: (id, payload) => api.put(`/admin/business-types/${id}`, payload).then((r) => r.data),
  deleteBusinessType: (id) => api.delete(`/admin/business-types/${id}`).then((r) => r.data),
  productCategories: () => get('/admin/product-categories').then((d) => d.data),
  createProductCategory: (payload) => api.post('/admin/product-categories', payload).then((r) => r.data),
  updateProductCategory: (id, payload) => api.put(`/admin/product-categories/${id}`, payload).then((r) => r.data),
  deleteProductCategory: (id) => api.delete(`/admin/product-categories/${id}`).then((r) => r.data),
  listingCategories: (group) => get('/admin/listing-categories', { group }).then((d) => d.data),
  createListingCategory: (payload) => api.post('/admin/listing-categories', payload).then((r) => r.data),
  updateListingCategory: (id, payload) => api.put(`/admin/listing-categories/${id}`, payload).then((r) => r.data),
  deleteListingCategory: (id) => api.delete(`/admin/listing-categories/${id}`).then((r) => r.data),

  // Product & pet-sale approval / removal
  products: (params) => get('/admin/products', params),
  productStats: () => get('/admin/products/stats'),
  approveProduct: (id) => api.post(`/admin/products/${id}/approve`).then((r) => r.data),
  rejectProduct: (id, reason) => api.post(`/admin/products/${id}/reject`, { reason }).then((r) => r.data),
  removeProduct: (id, reason) => api.patch(`/admin/products/${id}/remove`, { reason }).then((r) => r.data),
  petSales: (params) => get('/admin/pet-sales', params),
  petSaleStats: () => get('/admin/pet-sales/stats'),
  approvePetSale: (id) => api.post(`/admin/pet-sales/${id}/approve`).then((r) => r.data),
  rejectPetSale: (id, reason) => api.post(`/admin/pet-sales/${id}/reject`, { reason }).then((r) => r.data),
  removePetSale: (id, reason) => api.patch(`/admin/pet-sales/${id}/remove`, { reason }).then((r) => r.data),

  // Pet services moderation
  services: (params) => get('/admin/services', params),
  respondService: (id, payload) => api.patch(`/admin/services/${id}`, payload).then((r) => r.data),
  deleteService: (id) => api.delete(`/admin/services/${id}`).then((r) => r.data),

  // Reviews moderation
  reviews: (params) => get('/admin/reviews', params),
  approveReview: (id) => api.patch(`/admin/reviews/${id}/approve`).then((r) => r.data),
  rejectReview: (id, reason) => api.patch(`/admin/reviews/${id}/reject`, { reason }).then((r) => r.data),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data),

  // Lost / found moderation
  lostPets: (params) => get('/admin/lost-pets', params),
  deleteLostPet: (id) => api.delete(`/admin/lost-pets/${id}`).then((r) => r.data),
  flagLostPet: (id, reason) => api.patch(`/admin/lost-pets/${id}/flag`, { reason }).then((r) => r.data),
  unflagLostPet: (id) => api.patch(`/admin/lost-pets/${id}/unflag`).then((r) => r.data),
  foundPets: (params) => get('/admin/found-pets', params),
  deleteFoundPet: (id) => api.delete(`/admin/found-pets/${id}`).then((r) => r.data),
  flagFoundPet: (id, reason) => api.patch(`/admin/found-pets/${id}/flag`, { reason }).then((r) => r.data),
  unflagFoundPet: (id) => api.patch(`/admin/found-pets/${id}/unflag`).then((r) => r.data),

  // Smart matching monitoring
  matches: (params) => get('/admin/matches', params),
  flagMatch: (id, reason) => api.patch(`/admin/matches/${id}/flag`, { reason }).then((r) => r.data),
  unflagMatch: (id) => api.patch(`/admin/matches/${id}/unflag`).then((r) => r.data),

  // Chatbot monitoring
  chatbotConversations: (params) => get('/admin/chatbot/conversations', params),
  chatbotConversation: (id) => get(`/admin/chatbot/conversations/${id}`).then((d) => d.data),
  deleteChatbotConversation: (id) => api.delete(`/admin/chatbot/conversations/${id}`).then((r) => r.data),
  chatbotStats: () => get('/admin/chatbot/stats'),

  // Complaints
  complaints: (params) => get('/admin/complaints', params),
  complaint: (id) => get(`/admin/complaints/${id}`).then((d) => d.data),
  respondComplaint: (id, payload) => api.patch(`/admin/complaints/${id}`, payload).then((r) => r.data),

  // Transactions (bookings / orders)
  transactions: (kind, params) => get(`/admin/${kind}`, params),
  cancelTransaction: (kind, id, reason) => api.patch(`/admin/${kind}/${id}/cancel`, { reason }).then((r) => r.data),

  // Announcements & audit
  announcements: (params) => get('/admin/announcements', params),
  sendAnnouncement: (payload) => api.post('/admin/announcements', payload).then((r) => r.data),
  auditLogs: (params) => get('/admin/audit-logs', params),

  // Admin profile & security
  profile: () => get('/admin/profile'),
  updateProfile: (payload) => api.put('/admin/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.post('/admin/profile/change-password', payload).then((r) => r.data),
  logoutAll: () => api.post('/admin/profile/logout-all').then((r) => r.data),
  activity: () => get('/admin/profile/activity'),
};

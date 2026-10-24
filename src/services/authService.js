import { api, toFormData } from './apiClient';

/** Authentication, profile and account security — /api/register, /api/login, … */
export const authService = {
  register: (payload) => api.post('/register', payload).then((r) => r.data),
  login: (payload) => api.post('/login', payload).then((r) => r.data),
  logout: () => api.post('/logout').then((r) => r.data),
  verifyEmail: (payload) => api.post('/email/verify', payload).then((r) => r.data),
  resendOtp: (email) => api.post('/email/resend-otp', { email }).then((r) => r.data),
  forgotPassword: (email) => api.post('/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/reset-password', payload).then((r) => r.data),

  me: () => api.get('/user').then((r) => r.data),
  getProfile: () => api.get('/profile').then((r) => r.data.user),
  updateProfile: (payload) => api.put('/profile', payload).then((r) => r.data),
  uploadAvatar: (file) => api.post('/profile/avatar', toFormData({ avatar: file })).then((r) => r.data),
  removeAvatar: () => api.delete('/profile/avatar').then((r) => r.data),
  changePassword: (payload) => api.put('/password', payload).then((r) => r.data),

  // Social login. The backend stores an OAuth `state` in its session cookie,
  // so these two calls must carry cookies (withCredentials).
  socialRedirect: (provider) =>
    api.get(`/auth/${provider}/redirect`, { withCredentials: true }).then((r) => r.data),
  socialCallback: (provider, query) =>
    api.get(`/auth/${provider}/callback${query}`, { withCredentials: true }).then((r) => r.data),
};

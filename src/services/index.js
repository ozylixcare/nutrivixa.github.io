/**
 * Domain services. Every page gets its data from these functions.
 * The paths below are the contract for the Phase 2 backend.
 */
import { api } from './client'

export const catalogService = {
  listProducts: (params) => api.get('/products', params),
  getProduct: (slug) => api.get(`/products/${encodeURIComponent(slug)}`),
  relatedProducts: (id) => api.get(`/products/${id}/related`),
  listCategories: () => api.get('/categories'),
  listConcerns: () => api.get('/concerns'),
  listReviews: (productId) => api.get(`/products/${productId}/reviews`),
  submitReview: (productId, review) => api.post(`/products/${productId}/reviews`, review),
}

export const contentService = {
  banners: () => api.get('/banners'),
  articles: (params) => api.get('/articles', params),
  article: (slug) => api.get(`/articles/${encodeURIComponent(slug)}`),
  faqs: () => api.get('/faqs'),
  settings: () => api.get('/settings'),
  page: (key) => api.get(`/pages/${key}`),
  subscribe: (email) => api.post('/newsletter', { email }),
  contact: (message) => api.post('/contact', message),
}

export const authService = {
  me: () => api.get('/auth/me'),
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
}

export const accountService = {
  updateProfile: (data) => api.patch('/account/profile', data),
  deleteAccount: () => api.del('/account'),
  addresses: () => api.get('/account/addresses'),
  addAddress: (a) => api.post('/account/addresses', a),
  updateAddress: (id, a) => api.patch(`/account/addresses/${id}`, a),
  deleteAddress: (id) => api.del(`/account/addresses/${id}`),
  orders: () => api.get('/account/orders'),
  order: (id) => api.get(`/account/orders/${id}`),
  returns: () => api.get('/account/returns'),
  requestReturn: (data) => api.post('/account/returns', data),
}

export const orderService = {
  checkoutOptions: () => api.get('/checkout/options'),
  validateCoupon: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }),
  quote: (data) => api.post('/orders/quote', data),
  place: (data) => api.post('/orders', data),
  get: (id) => api.get(`/orders/${id}`),
}

export const adminService = {
  login: (adminId, password) => api.post('/admin/login', { adminId, password }),
  logout: () => api.post('/admin/logout'),
  stats: () => api.get('/admin/stats'),
  list: (collection) => api.get(`/admin/${collection}`),
  get: (collection, id) => api.get(`/admin/${collection}/${id}`),
  create: (collection, data) => api.post(`/admin/${collection}`, data),
  update: (collection, id, data) => api.patch(`/admin/${collection}/${id}`, data),
  remove: (collection, id) => api.del(`/admin/${collection}/${id}`),
  customers: () => api.get('/admin/customers'),
  settings: () => api.get('/admin/settings'),
  saveSettings: (s) => api.put('/admin/settings', s),
  page: (key) => api.get(`/admin/pages/${key}`),
  savePage: (key, data) => api.put(`/admin/pages/${key}`, data),
  resetMockData: () => api.post('/admin/reset'),
}

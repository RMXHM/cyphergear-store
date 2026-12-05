import { request } from './client'

function queryString(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const api = {
  health: () => request('/api/health'),
  home: () => request('/api/home'),
  catalog: () => request('/api/catalog'),
  products: (params) => request(`/api/products${queryString(params)}`),
  product: (id) => request(`/api/products/${encodeURIComponent(id)}`),
  forgeLab: () => request('/api/forge-lab'),

  csrf: () => request('/api/auth/csrf'),
  me: () => request('/api/auth/me'),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  logout: () => request('/api/auth/logout', { method: 'POST', body: {} }),

  createOrder: (payload) => request('/api/orders', { method: 'POST', body: payload }),
  accountOrders: () => request('/api/account/orders'),
  accountOrder: (reference) => request(`/api/account/orders/${encodeURIComponent(reference)}`),

  adminSummary: () => request('/api/admin/summary'),
  adminProducts: () => request('/api/admin/products'),
  adminProduct: (slug) => request(`/api/admin/products/${encodeURIComponent(slug)}`),
  createProduct: (payload) => request('/api/admin/products', { method: 'POST', body: payload }),
  updateProduct: (slug, payload) =>
    request(`/api/admin/products/${encodeURIComponent(slug)}`, { method: 'PUT', body: payload }),
  deleteProduct: (slug) =>
    request(`/api/admin/products/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  uploadProductImage: (slug, file) => {
    const form = new FormData()
    form.append('file', file)
    return request(`/api/admin/products/${encodeURIComponent(slug)}/image`, {
      method: 'POST',
      body: form,
    })
  },

  adminCategories: () => request('/api/admin/categories'),
  adminCategoryGroups: () => request('/api/admin/category-groups'),
  createCategory: (payload) => request('/api/admin/categories', { method: 'POST', body: payload }),
  updateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: payload }),
  deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: 'DELETE' }),

  adminBrands: () => request('/api/admin/brands'),
  createBrand: (payload) => request('/api/admin/brands', { method: 'POST', body: payload }),
  updateBrand: (id, payload) =>
    request(`/api/admin/brands/${id}`, { method: 'PUT', body: payload }),
  deleteBrand: (id) => request(`/api/admin/brands/${id}`, { method: 'DELETE' }),

  adminOrders: (params) => request(`/api/admin/orders${queryString(params)}`),
  adminOrder: (id) => request(`/api/admin/orders/${id}`),
  updateOrderStatus: (id, status) =>
    request(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: { status } }),
}

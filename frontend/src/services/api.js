const API_BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  return localStorage.getItem('ykp_token') || '';
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/api/health'),
  getCategories: () => request('/api/products/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    });
    return request(`/api/products?${qs.toString()}`);
  },
  getProductById: (id) => request(`/api/products/${id}`),

  // Auth
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/api/auth/me'),
  changePassword: (payload) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Orders & Customer Orders
  createOrder: (payload) =>
    request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => request('/api/orders/my'),

  // Inquiries / RFQ
  submitInquiry: (payload) =>
    request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Operations
  adminCreateProduct: (payload) =>
    request('/api/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (id, payload) =>
    request(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (id) =>
    request(`/api/products/${id}`, {
      method: 'DELETE',
    }),
  adminGetOrders: () => request('/api/orders'),
  adminUpdateOrderStatus: (id, payload) =>
    request(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminGetInquiries: () => request('/api/inquiries'),
  adminGetCustomers: () => request('/api/auth/customers'),
  adminUpdateInquiryStatus: (id, status) =>
    request(`/api/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

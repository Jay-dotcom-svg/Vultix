import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'vultix_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message || error.message || 'An unexpected error occurred';

    if (status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    return Promise.reject(normalizedError);
  }
);

export const healthAPI = {
  check: async () => {
    const { data } = await api.get('/health');
    return data;
  },
};

export const authAPI = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    return data.data;
  },
};

export const goalsAPI = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/goals', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/goals/${id}`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post('/goals', payload);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.patch(`/goals/${id}`, payload);
    return data.data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/goals/${id}`);
    return data;
  },
  deposit: async (id, payload) => {
    const { data } = await api.post(`/goals/${id}/deposit`, payload);
    return data.data;
  },
  withdraw: async (id, payload) => {
    const { data } = await api.post(`/goals/${id}/withdraw`, payload);
    return data.data;
  },
  getTransactions: async (id, params = {}) => {
    const { data } = await api.get(`/goals/${id}/transactions`, { params });
    return data;
  },
};

export const transactionsAPI = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/transactions', { params });
    return data;
  },
};

export default api;

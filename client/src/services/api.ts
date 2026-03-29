import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5010/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData: any) => api.post('/auth/register', userData),
  login: (credentials: any) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
};

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getByRole: (role: string) => api.get(`/users/role/${role}`),
  getTeam: () => api.get('/users/team'),
  create: (userData: any) => api.post('/users', userData),
  update: (id: string, userData: any) => api.put(`/users/${id}`, userData),
  delete: (id: string) => api.delete(`/users/${id}`),
  getById: (id: string) => api.get(`/users/${id}`),
};

// Expenses API
export const expensesAPI = {
  getAll: (params?: any) => api.get('/expenses', { params }),
  getById: (id: string) => api.get(`/expenses/${id}`),
  create: (formData: FormData) => api.post('/expenses', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  update: (id: string, data: any) => api.put(`/expenses/${id}`, data),
  approve: (id: string, comments?: string) => api.put(`/expenses/${id}/approve`, { comments }),
  reject: (id: string, comments: string, reason?: string) => api.put(`/expenses/${id}/reject`, { comments, reason }),
  getPendingApprovals: () => api.get('/expenses/pending/approvals'),
};

// OCR API
export const ocrAPI = {
  scanReceipt: (formData: FormData) => api.post('/ocr/scan-receipt', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

// Countries API
export const countriesAPI = {
  getAll: () => api.get('/countries'),
  getExchangeRates: (baseCurrency: string) => api.get(`/countries/exchange-rates/${baseCurrency}`),
  convertCurrency: (data: any) => api.post('/countries/convert', data),
  getCurrencies: () => api.get('/countries/currencies'),
};

export default api;

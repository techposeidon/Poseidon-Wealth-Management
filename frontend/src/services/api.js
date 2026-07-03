import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // ✅ CRITICAL: This ensures cookies are sent
  headers: {
    'Content-Type': 'application/json'
  }
});

// ✅ Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    console.error('📤 Request Error:', error);
    return Promise.reject(error);
  }
);

// ✅ Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('📥 Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

// ============ ADMIN AUTH APIs ============
export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const login = async (credentials) => {
  // ✅ Uses api instance with withCredentials: true
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const completeAdminSetup = async (newEmail, newPassword) => {
  // ✅ Uses api instance with withCredentials: true
  const response = await api.post('/auth/complete-admin-setup', { newEmail, newPassword });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPassword = async (token, newPassword) => {
  const response = await api.post('/auth/reset-password', { token, newPassword });
  return response.data;
};

// ============ LEAD SUBMISSION ============
export const submitLead = async (leadData) => {
  const response = await api.post('/leads/submit', leadData);
  return response.data;
};

// ============ ADMIN CLIENT MANAGEMENT ============
export const getAllClients = async () => {
  const response = await api.get('/clients/all');
  return response.data;
};

export const getClientById = async (id) => {
  const response = await api.get(`/clients/${id}`);
  return response.data;
};

export const updateClientStatus = async (id, status, notes) => {
  const response = await api.put(`/clients/${id}/status`, { status, notes });
  return response.data;
};

export const approveLead = async (id, notes) => {
  const response = await api.post(`/admin/leads/${id}/approve`, { notes });
  return response.data;
};

export const deleteClient = async (id) => {
  const response = await api.delete(`/clients/${id}`);
  return response.data;
};

export const getClientStats = async () => {
  const response = await api.get('/clients/stats/summary');
  return response.data;
};

// ============ CLIENT AUTH APIs ============
export const clientRegister = async (email, password) => {
  const response = await api.post('/client-auth/register', { email, password });
  return response.data;
};

export const clientLogin = async (email, password) => {
  const response = await api.post('/client-auth/login', { email, password });
  return response.data;
};

export const clientLogout = async () => {
  const response = await api.post('/client-auth/logout');
  return response.data;
};

export const getClientProfile = async () => {
  const response = await api.get('/client-auth/me');
  return response.data;
};

export const completeClientProfile = async (profileData) => {
  const response = await api.put('/client-auth/profile/complete', profileData);
  return response.data;
};

export const updateClientProfile = async (profileData) => {
  const response = await api.put('/client-auth/profile', profileData);
  return response.data;
};

// ============ CSV EXPORT ============
export const exportClientsCSV = async () => {
  const response = await api.get('/clients/export/csv', {
    responseType: 'blob',
  });
  return response.data;
};

export default api;
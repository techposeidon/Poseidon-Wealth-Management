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

// ✅ Track if we're currently refreshing the token
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ✅ Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ Add response interceptor with token refresh logic
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Client authentication must not trigger admin token refresh.
    if (originalRequest?.url?.startsWith('/client-auth/')) {
      return Promise.reject(error);
    }

    // ✅ If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't try to refresh if it's a login or refresh request itself
      if (originalRequest.url === '/auth/login' ||
        originalRequest.url === '/auth/refresh' ||
        originalRequest.url === '/auth/logout') {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest._retry = true;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Try to refresh the token
        await api.post('/auth/refresh');

        // Process queued requests
        processQueue(null);

        // Retry the original request
        return api(originalRequest);
      }
      //   catch (refreshError) {
      //     processQueue(refreshError);

      //     // If refresh fails, clear local data and redirect to login
      //     localStorage.removeItem('adminUser');
      //     localStorage.removeItem('adminToken');
      //     localStorage.removeItem('refreshToken');
      //     localStorage.removeItem('clientUser');
      //     localStorage.removeItem('clientToken');

      //     // Only redirect if not already on login page
      //     if (window.location.pathname !== '/client-login' &&
      //       window.location.pathname !== '/admin-login') {
      //       window.location.href = '/';
      //     }

      //     return Promise.reject(refreshError);


      // } 

      catch (refreshError) {
        processQueue(refreshError);

        console.warn(
          'Session refresh failed. User is not authenticated.'
        );

        // Do not reload the browser.
        // Do not force navigation to the homepage.
        // Let the AuthContext handle the unauthenticated state.

        return Promise.reject(refreshError);
      }


      finally {
        isRefreshing = false;
      }
    }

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
  try {
    const response = await api.post('/auth/logout');
    return response.data;
  } catch (error) {
    // If logout fails (e.g., token already expired), don't throw error
    return { message: 'Logged out' };
  }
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
  try {
    const response = await api.post('/client-auth/logout');
    return response.data;
  } catch (error) {
    return { message: 'Logged out' };
  }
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

export const completeCorporateProfile = async (profileData) => {
  const response = await api.put('/client-auth/corporate-profile/complete', profileData);
  return response.data;
};

// ============ CSV EXPORT ============
export const exportClientsCSV = async () => {
  const response = await api.get('/clients/export/csv', {
    responseType: 'blob',
  });
  return response.data;
};

// ============ ADMIN-APPROVAL REGISTRATION FLOW ============
export const requestRegistration = async (email, password) => {
  console.log("the  email will be " + email);
  const response = await api.post('/client-auth/request-registration', { email, password });
  console.log("reponse datai i " + response.data);
  return response.data;
};

export const getRegistrationStatus = async (requestId) => {
  console.log("inside the getRegistration functions");
  const response = await api.get(`/client-auth/registration-status/${requestId}`);
  console.log("response data from same" + response.data);
  return response.data;
};

export const getRegistrationRequests = async () => {
  const response = await api.get('/admin/registration-requests');
  return response.data;
};

export const approveRegistrationRequest = async (id) => {
  const response = await api.post(`/admin/registration-requests/${id}/approve`);
  return response.data;
};

export const rejectRegistrationRequest = async (id, reason) => {
  const response = await api.post(`/admin/registration-requests/${id}/reject`, { reason });
  return response.data;
};

// ✅ Financial ratio comparison of two Excel reports (admin only).
// The multipart header stops axios from converting the FormData to JSON (the instance default);
// the browser then sets the multipart boundary itself.
export const compareCompanies = async (formData) => {
  const response = await api.post('/admin/comparison/compare', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000,
  });
  return response.data;
};

export default api;

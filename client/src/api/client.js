import axios from 'axios';

// In production VITE_API_URL points at the deployed backend.
// In dev it's empty, so requests go to /api and Vite proxies them.
const baseURL = (import.meta.env.VITE_API_URL || '') + '/api';

const api = axios.create({ baseURL });

// Attach the JWT (from localStorage) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear the stored session and bounce to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

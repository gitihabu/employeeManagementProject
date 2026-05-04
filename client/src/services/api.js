/**
 * Shared Axios API client.
 * Sets the backend base URL, automatically attaches the JWT token from localStorage and normalizes API errors.
 */
import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

// All frontend requests use this single Axios instance.
const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

// Before every request, attach Authorization: Bearer <token> when the user is logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Convert backend errors into normal JavaScript Error objects so slices can store readable messages.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);

export default api;

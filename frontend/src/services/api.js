import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUrl = configuredApiUrl || (import.meta.env.DEV ? '/api' : '');
const productionApiUrlMissing = import.meta.env.PROD && (!apiUrl || apiUrl.startsWith('/'));

const api = axios.create({
  baseURL: apiUrl || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    if (productionApiUrlMissing) {
      return Promise.reject(
        new Error('The production API URL is not configured. Set VITE_API_URL to your deployed backend URL, ending in /api.')
      );
    }

    const token = localStorage.getItem('saath_token');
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
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthEndpoint) {
        localStorage.removeItem('saath_token');
        window.dispatchEvent(new Event('saath:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;

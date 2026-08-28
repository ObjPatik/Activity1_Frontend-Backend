import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to automatically attach JWT token on every outgoing request
API.interceptors.request.use(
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

// Response interceptor to handle unauthenticated responses
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if we are already on login or registering
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('token');
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Authentication Endpoints
export const loginUser = (credentials) => API.post('/login', credentials);
export const registerUser = (userData) => API.post('/register', userData);

// Service Request Endpoints
export const getMyRequests = () => API.get('/requests');
export const getRequestById = (id) => API.get(`/requests/${id}`);
export const createRequest = (requestData) => API.post('/requests', requestData);
export const updateRequest = (id, requestData) => API.put(`/requests/${id}`, requestData);
export const deleteRequest = (id) => API.delete(`/requests/${id}`);

export default API;
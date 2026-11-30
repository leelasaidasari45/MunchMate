import axios from 'axios';

// Create a single Axios instance for all API calls
// The base URL comes from .env so we can easily switch between dev and production
const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// Remove trailing slash if present to avoid double-slash endpoints like //restaurants
let baseURL = rawApiUrl.replace(/\/+$/, '');
// Automatically append /api if omitted in environment variables
if (!baseURL.endsWith('/api')) {
  baseURL = `${baseURL}/api`;
}

const API = axios.create({
  baseURL,
});

// Interceptor: automatically attach the JWT token to every request
// This runs BEFORE each request is sent
API.interceptors.request.use((config) => {
  // Get the token from localStorage (we store it after login)
  const token = localStorage.getItem('munchmate_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── AUTH APIs ────────────────────────────────────────────────────────────────
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/update-profile', data);
export const changePassword = (data) => API.put('/auth/change-password', data);

// ─── RESTAURANT APIs ──────────────────────────────────────────────────────────
export const getAllRestaurants = (params) => API.get('/restaurants', { params });
export const getRestaurantById = (id) => API.get(`/restaurants/${id}`);
export const getMyRestaurant = () => API.get('/restaurants/owner/my-restaurant');
export const setupRestaurant = (data) => API.post('/restaurants/setup', data);
export const updateRestaurant = (id, data) => API.put(`/restaurants/${id}`, data);
export const toggleRestaurantAvailability = (id) => API.put(`/restaurants/${id}/availability`);

// ─── MENU APIs ────────────────────────────────────────────────────────────────
export const getMenuByRestaurant = (restaurantId) => API.get(`/menu/${restaurantId}`);
export const addMenuItem = (restaurantId, data) => API.post(`/menu/${restaurantId}`, data);
export const updateMenuItem = (id, data) => API.put(`/menu/${id}`, data);
export const deleteMenuItem = (id) => API.delete(`/menu/${id}`);
export const toggleMenuItemAvailability = (id) => API.put(`/menu/${id}/toggle`);

// ─── TABLE APIs ───────────────────────────────────────────────────────────────
export const getTablesByRestaurant = (restaurantId) => API.get(`/tables/${restaurantId}`);
export const getAvailableTables = (restaurantId, params) =>
  API.get(`/tables/${restaurantId}/available`, { params });
export const addTable = (restaurantId, data) => API.post(`/tables/${restaurantId}`, data);
export const updateTable = (id, data) => API.put(`/tables/${id}`, data);
export const deleteTable = (id) => API.delete(`/tables/${id}`);

// ─── ORDER APIs ───────────────────────────────────────────────────────────────
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my-orders');
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const updateOrderStatus = (id, data) => API.put(`/orders/${id}/status`, data);
export const cancelOrder = (id, data) => API.put(`/orders/${id}/cancel`, data);
export const markNoShow = (id) => API.put(`/orders/${id}/no-show`);
export const getRestaurantOrders = (restaurantId, params) =>
  API.get(`/orders/restaurant/${restaurantId}`, { params });
export const processPayment = (id, data) => API.post(`/orders/${id}/payment`, data);
export const getAnalytics = (restaurantId) =>
  API.get(`/orders/restaurant/${restaurantId}/analytics`);

// ─── CONTACT API ──────────────────────────────────────────────────────────────
export const submitContactForm = (data) => API.post('/contact', data);

export default API;


import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: false,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const verifyEmail = (token) => API.get(`/auth/verify-email/${token}`);
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => API.post(`/auth/reset-password/${token}`, { password });
export const resendVerification = (email) => API.post('/auth/resend-verification', { email });
export const getMe = () => API.get('/auth/me');

// Pizzas
export const getPizzas = (category) => API.get(`/pizzas${category ? `?category=${category}` : ''}`);
export const getPizza = (id) => API.get(`/pizzas/${id}`);

// Orders
export const getMyOrders = () => API.get('/orders/my-orders');
export const getOrder = (id) => API.get(`/orders/${id}`);

// Payment
export const createRazorpayOrder = (amount) => API.post('/payment/create-order', { amount });
export const verifyPayment = (data) => API.post('/payment/verify', data);
export const testPaymentSuccess = (orderData) => API.post('/payment/test-success', { orderData });

// Admin - Inventory
export const getInventory = (category) => API.get(`/admin/inventory${category ? `?category=${category}` : ''}`);
export const getInventoryStats = () => API.get('/admin/inventory/stats');
export const updateInventoryItem = (id, data) => API.put(`/admin/inventory/${id}`, data);
export const createInventoryItem = (data) => API.post('/admin/inventory', data);
export const deleteInventoryItem = (id) => API.delete(`/admin/inventory/${id}`);

// Admin - Orders
export const getAdminOrders = (status, page) => API.get(`/admin/orders?status=${status || 'all'}&page=${page || 1}`);
export const getAdminOrderStats = () => API.get('/admin/orders/stats');
export const updateOrderStatus = (id, status, note) => API.patch(`/admin/orders/${id}/status`, { status, note });

// Admin - Users
export const getAdminUsers = () => API.get('/admin/users');

export default API;

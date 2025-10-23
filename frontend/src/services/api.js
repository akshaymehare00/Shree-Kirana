import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API endpoints
export const apiEndpoints = {
  // Dashboard
  dashboardStats: () => api.get('/dashboard/stats/'),
  salesChartData: (period = 'daily') => api.get(`/dashboard/chart-data/?period=${period}`),

  // Units
  getUnits: () => api.get('/units/'),
  createUnit: (data) => api.post('/units/', data),
  updateUnit: (id, data) => api.put(`/units/${id}/`, data),
  deleteUnit: (id) => api.delete(`/units/${id}/`),

  // Categories
  getCategories: () => api.get('/categories/'),
  createCategory: (data) => api.post('/categories/', data),
  updateCategory: (id, data) => api.put(`/categories/${id}/`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}/`),

  // Products
  getProducts: () => api.get('/products/'),
  getProduct: (id) => api.get(`/products/${id}/`),
  createProduct: (data) => api.post('/products/', data),
  updateProduct: (id, data) => api.put(`/products/${id}/`, data),
  deleteProduct: (id) => api.delete(`/products/${id}/`),
  getLowStockProducts: () => api.get('/products/low_stock/'),
  getExpiringProducts: () => api.get('/products/expiring_soon/'),
  adjustStock: (id, data) => api.post(`/products/${id}/adjust_stock/`, data),

  // Purchases
  getPurchases: () => api.get('/purchases/'),
  getPurchase: (id) => api.get(`/purchases/${id}/`),
  createPurchase: (data) => api.post('/purchases/', data),
  updatePurchase: (id, data) => api.put(`/purchases/${id}/`, data),
  deletePurchase: (id) => api.delete(`/purchases/${id}/`),

  // Sales
  getSales: () => api.get('/sales/'),
  getSale: (id) => api.get(`/sales/${id}/`),
  createSale: (data) => api.post('/sales/', data),
  updateSale: (id, data) => api.put(`/sales/${id}/`, data),
  deleteSale: (id) => api.delete(`/sales/${id}/`),
  sellByAmount: (data) => api.post('/sales/sell_by_amount/', data),

  // Stock Transactions
  getStockTransactions: (productId = null) => {
    const url = productId ? `/stock-transactions/?product_id=${productId}` : '/stock-transactions/';
    return api.get(url);
  },

  // Shop Settings
  getShopSettings: () => api.get('/shop-settings/'),
  updateShopSettings: (id, data) => api.put(`/shop-settings/${id}/`, data),
  createShopSettings: (data) => api.post('/shop-settings/', data),
};

// Helper functions for common operations
export const apiHelpers = {
  // Format currency for display
  formatCurrency: (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  },

  // Format date for display
  formatDate: (date) => {
    return new Date(date).toLocaleDateString('en-IN');
  },

  // Format datetime for display
  formatDateTime: (datetime) => {
    return new Date(datetime).toLocaleString('en-IN');
  },

  // Handle API errors
  handleError: (error) => {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.data?.error || 'An error occurred';
      return message;
    } else if (error.request) {
      // Request was made but no response received
      return 'Network error. Please check your connection.';
    } else {
      // Something else happened
      return error.message || 'An unexpected error occurred';
    }
  },

  // Generate invoice number
  generateInvoiceNumber: (prefix = 'INV') => {
    const now = new Date();
    const year = now.getFullYear().toString().substr(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const time = now.getTime().toString().substr(-4);
    return `${prefix}${year}${month}${day}${time}`;
  },
};

export default api;
// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Store token in localStorage
let currentUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
let authToken = localStorage.getItem('token') || null;

// Axios default config
axios.defaults.headers.common['Authorization'] = authToken ? `Bearer ${authToken}` : '';

// API calls
const API = {
  // Auth
  login: (email, password) => axios.post(`${API_BASE_URL}/auth/login`, { email, password }),
  signup: (data) => axios.post(`${API_BASE_URL}/auth/signup`, data),
  sellerSignup: (data) => axios.post(`${API_BASE_URL}/auth/seller-signup`, data),
  getCurrentUser: () => axios.get(`${API_BASE_URL}/auth/me`),
  logout: () => axios.post(`${API_BASE_URL}/auth/logout`),

  // Products
  getProducts: (page = 1, limit = 12, category = '', search = '') =>
    axios.get(`${API_BASE_URL}/products`, { params: { page, limit, category, search } }),
  getProductDetails: (id) => axios.get(`${API_BASE_URL}/products/${id}`),
  getCategories: () => axios.get(`${API_BASE_URL}/products/categories`),
  getFeaturedProducts: () => axios.get(`${API_BASE_URL}/products/featured`),
  searchProducts: (q, page = 1) => axios.get(`${API_BASE_URL}/products/search`, { params: { q, page } }),

  // Buyer
  addToCart: (productId, quantity) => axios.post(`${API_BASE_URL}/buyer/cart`, { productId, quantity }),
  getCart: () => axios.get(`${API_BASE_URL}/buyer/cart`),
  removeFromCart: (cartItemId) => axios.delete(`${API_BASE_URL}/buyer/cart/${cartItemId}`),
  updateCartQuantity: (cartItemId, quantity) => axios.put(`${API_BASE_URL}/buyer/cart/${cartItemId}/quantity`, { quantity }),
  checkout: (addressId, paymentMethod) => axios.post(`${API_BASE_URL}/buyer/checkout`, { addressId, paymentMethod }),
  getMyOrders: (page = 1) => axios.get(`${API_BASE_URL}/buyer/orders`, { params: { page } }),
  getProfile: () => axios.get(`${API_BASE_URL}/buyer/profile`),
  updateProfile: (data) => axios.put(`${API_BASE_URL}/buyer/profile`, data),
  getAddresses: () => axios.get(`${API_BASE_URL}/buyer/addresses`),
  addAddress: (data) => axios.post(`${API_BASE_URL}/buyer/addresses`, data),
  updateAddress: (id, data) => axios.put(`${API_BASE_URL}/buyer/addresses/${id}`, data),
  deleteAddress: (id) => axios.delete(`${API_BASE_URL}/buyer/addresses/${id}`),
  getWallet: () => axios.get(`${API_BASE_URL}/buyer/wallet`),
  getWishlist: () => axios.get(`${API_BASE_URL}/buyer/wishlist`),
  addToWishlist: (productId) => axios.post(`${API_BASE_URL}/buyer/wishlist`, { productId }),
  removeFromWishlist: (id) => axios.delete(`${API_BASE_URL}/buyer/wishlist/${id}`),
  getBuyerDashboardStats: () => axios.get(`${API_BASE_URL}/buyer/dashboard`),

  // Seller
  addProduct: (data) => axios.post(`${API_BASE_URL}/seller/products`, data),
  updateProduct: (id, data) => axios.put(`${API_BASE_URL}/seller/products/${id}`, data),
  deleteProduct: (id) => axios.delete(`${API_BASE_URL}/seller/products/${id}`),
  getSellerProducts: (page = 1) => axios.get(`${API_BASE_URL}/seller/products`, { params: { page } }),
  getSellerOrders: (page = 1, status = '') => axios.get(`${API_BASE_URL}/seller/orders`, { params: { page, status } }),
  updateOrderStatus: (id, status, trackingNumber) => axios.put(`${API_BASE_URL}/seller/orders/${id}/status`, { status, trackingNumber }),
  getSellerDashboardStats: () => axios.get(`${API_BASE_URL}/seller/dashboard`),
  getSellerAffiliateStats: () => axios.get(`${API_BASE_URL}/seller/affiliate-stats`),
  getSellerWallet: () => axios.get(`${API_BASE_URL}/seller/wallet`),
  getStoreProfile: () => axios.get(`${API_BASE_URL}/seller/store`),
  updateStoreProfile: (data) => axios.put(`${API_BASE_URL}/seller/store`, data),

  // Admin
  getPendingSellers: (page = 1) => axios.get(`${API_BASE_URL}/admin/sellers/pending`, { params: { page } }),
  getAllSellers: (page = 1, status = '') => axios.get(`${API_BASE_URL}/admin/sellers`, { params: { page, status } }),
  approveSeller: (id) => axios.post(`${API_BASE_URL}/admin/sellers/${id}/approve`),
  rejectSeller: (id, rejectionReason) => axios.post(`${API_BASE_URL}/admin/sellers/${id}/reject`, { rejectionReason }),
  getAllOrders: (page = 1, status = '') => axios.get(`${API_BASE_URL}/admin/orders`, { params: { page, status } }),
  getAdminDashboardStats: () => axios.get(`${API_BASE_URL}/admin/dashboard`),
  getAdminAffiliateStats: () => axios.get(`${API_BASE_URL}/admin/affiliate-stats`),
  getWithdrawals: (page = 1, status = '') => axios.get(`${API_BASE_URL}/admin/withdrawals`, { params: { page, status } }),
  approveWithdrawal: (id) => axios.post(`${API_BASE_URL}/admin/withdrawals/${id}/approve`),
  rejectWithdrawal: (id, rejectionReason) => axios.post(`${API_BASE_URL}/admin/withdrawals/${id}/reject`, { rejectionReason }),

  // Wallet
  getWalletDetails: () => axios.get(`${API_BASE_URL}/wallet`),
  getTransactionHistory: (page = 1) => axios.get(`${API_BASE_URL}/wallet/transactions`, { params: { page } }),
  requestWithdrawal: (amount, method, accountDetails) => axios.post(`${API_BASE_URL}/wallet/withdrawal`, { amount, method, accountDetails }),
  getWithdrawalHistory: (page = 1) => axios.get(`${API_BASE_URL}/wallet/withdrawals`, { params: { page } }),
  getWalletSummary: () => axios.get(`${API_BASE_URL}/wallet/summary`),
};

// Error handling for API calls
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      currentUser = null;
      authToken = null;
      navigate('/login');
      showAlert('Session expired. Please login again.', 'error');
    }
    return Promise.reject(error);
  }
);

// Component functions for rendering different pages

// Home page
async function renderHomePage() {
  showPage('home-page');

  // Load featured products
  try {
    const response = await API.getFeaturedProducts();
    const html = response.data.data.slice(0, 4).map(product => renderProductCard(product)).join('');
    document.getElementById('featured-products').innerHTML = html || '<p>No products available yet.</p>';
  } catch (error) {
    document.getElementById('featured-products').innerHTML = '<p>Error loading products.</p>';
  }

  // Load categories
  try {
    const response = await API.getCategories();
    const categories = response.data.data || [];
    const html = categories.map(cat => `
      <div onclick="navigate('/products?category=${cat}')" class="bg-white p-6 rounded-lg shadow cursor-pointer hover:shadow-lg transition text-center">
        <i class="fas fa-box text-3xl text-blue-600 mb-2"></i>
        <p class="font-bold">${cat}</p>
      </div>
    `).join('');
    document.getElementById('categories').innerHTML = html;
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

// Products page
async function renderProductsPage() {
  showPage('products-page');

  const urlParams = new URLSearchParams(window.location.search);
  const page = parseInt(urlParams.get('page')) || 1;
  const category = urlParams.get('category') || '';
  const sort = urlParams.get('sort') || 'newest';

  try {
    const response = await API.getProducts(page, 12, category, '');
    const products = response.data.data || [];
    const pagination = response.data.pagination || {};

    // Render products
    const html = products.map(product => renderProductCard(product)).join('');
    document.getElementById('products-grid').innerHTML = html || '<p>No products found.</p>';

    // Render pagination
    let paginationHtml = '';
    for (let i = 1; i <= pagination.pages; i++) {
      paginationHtml += `
        <button onclick="navigate('/products?page=${i}${category ? `&category=${category}` : ''}')" 
          class="px-4 py-2 border rounded ${i === page ? 'bg-blue-600 text-white' : 'bg-white'} hover:bg-blue-100">
          ${i}
        </button>
      `;
    }
    document.getElementById('pagination').innerHTML = paginationHtml;

    // Load categories for filter
    const catResponse = await API.getCategories();
    const categories = catResponse.data.data || [];
    const catHtml = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    document.getElementById('category-filter').innerHTML = '<option value="">All Categories</option>' + catHtml;
    if (category) document.getElementById('category-filter').value = category;

  } catch (error) {
    document.getElementById('products-grid').innerHTML = '<p>Error loading products.</p>';
  }

  // Setup filter listeners
  document.getElementById('category-filter').addEventListener('change', function() {
    const newUrl = this.value ? `/products?category=${this.value}` : '/products';
    navigate(newUrl);
  });

  document.getElementById('sort-filter').addEventListener('change', function() {
    navigate(`/products?sort=${this.value}${category ? `&category=${category}` : ''}`);
  });
}

// Product details page
async function renderProductDetailsPage() {
  showPage('product-details-page');
  
  const productId = window.location.hash.split('/')[2];

  try {
    const response = await API.getProductDetails(productId);
    const product = response.data.data;

    const html = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <img src="${product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/500'}" 
            alt="${product.name}" class="w-full rounded-lg shadow-lg">
          <div class="mt-4 flex gap-2">
            ${(product.images || []).slice(1).map((img, i) => `
              <img src="${img}" alt="Preview ${i+1}" class="w-20 h-20 rounded cursor-pointer hover:opacity-75">
            `).join('')}
          </div>
        </div>

        <div>
          <h1 class="text-3xl font-bold mb-2">${product.name}</h1>
          <p class="text-gray-600 mb-4">Category: ${product.category}</p>

          <div class="mb-6">
            <div class="flex items-center gap-4">
              <span class="text-4xl font-bold text-blue-600">${formatPrice(product.finalPrice)}</span>
              ${product.discount > 0 ? `
                <span class="text-xl text-gray-500 line-through">${formatPrice(product.price)}</span>
                <span class="bg-red-500 text-white px-3 py-1 rounded">${product.discount}% OFF</span>
              ` : ''}
            </div>
          </div>

          <p class="text-gray-600 mb-4">${product.description}</p>

          <div class="mb-6">
            <p class="text-sm text-gray-600">Seller: <strong>${product.Seller?.User?.firstName || 'Store'}</strong></p>
            <p class="text-sm text-gray-600">Stock: <strong>${product.stock} available</strong></p>
          </div>

          <div class="flex gap-4 mb-6">
            <button onclick="addToLocalCart({id: '${product.id}', name: '${product.name}', price: ${product.finalPrice}}, 1)"
              class="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold">
              Add to Cart
            </button>
            <button onclick="addToWishlist('${product.id}')" class="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 font-bold">
              <i class="fas fa-heart"></i> Wishlist
            </button>
          </div>

          <div class="bg-gray-100 p-4 rounded-lg">
            <h3 class="font-bold mb-4">Reviews (${product.totalReviews})</h3>
            ${product.reviews && product.reviews.length > 0 ? product.reviews.map(review => `
              <div class="border-b pb-4 mb-4">
                <div class="flex items-center gap-2 mb-2">
                  <strong>${review.buyer?.firstName}</strong>
                  <span class="text-yellow-500">${'★'.repeat(review.rating)}</span>
                </div>
                <p class="text-gray-600 text-sm">${review.comment}</p>
              </div>
            `).join('') : '<p class="text-gray-600">No reviews yet.</p>'}
          </div>
        </div>
      </div>
    `;

    document.getElementById('product-detail-container').innerHTML = html;
  } catch (error) {
    document.getElementById('product-detail-container').innerHTML = '<p>Product not found.</p>';
  }
}

// Login page
function renderLoginPage() {
  if (currentUser) {
    navigate(`/${currentUser.role === 'seller' ? 'seller' : currentUser.role === 'admin' ? 'admin' : 'buyer'}/dashboard`);
    return;
  }

  showPage('login-page');

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      const response = await API.login(data.email, data.password);
      const { user, token } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      currentUser = user;
      authToken = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      updateNavBar();
      showAlert('Login successful!', 'success');
      navigate(`/${user.role === 'seller' ? 'seller' : user.role === 'admin' ? 'admin' : 'buyer'}/dashboard`);
    } catch (error) {
      showAlert(error.response?.data?.message || 'Login failed', 'error');
    }
  });
}

// Signup page
function renderSignupPage() {
  if (currentUser) {
    navigate('/');
    return;
  }

  showPage('signup-page');

  document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      const response = await API.signup(data);
      const { user, token } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      currentUser = user;
      authToken = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      updateNavBar();
      showAlert('Signup successful!', 'success');
      navigate('/buyer/dashboard');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Signup failed', 'error');
    }
  });
}

// Seller signup page
function renderSellerSignupPage() {
  showPage('seller-signup-page');

  document.getElementById('seller-signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      const response = await API.sellerSignup(data);
      const { user, token } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      currentUser = user;
      authToken = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      updateNavBar();
      showAlert('Seller registration submitted for approval!', 'success');
      navigate('/seller/dashboard');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Registration failed', 'error');
    }
  });
}

// Cart page
async function renderCartPage() {
  showPage('cart-page');

  const cart = getLocalCart();

  if (cart.length === 0) {
    document.getElementById('cart-items').innerHTML = `
      <p class="text-center text-gray-600 py-8">Your cart is empty</p>
      <a href="#/products" class="text-blue-600 hover:underline">Continue Shopping</a>
    `;
    return;
  }

  const html = cart.map((item, i) => `
    <div class="flex gap-4 border-b pb-4 mb-4">
      <div class="w-20 h-20 bg-gray-200 rounded flex-shrink-0"></div>
      <div class="flex-1">
        <h3 class="font-bold">${item.name}</h3>
        <p class="text-gray-600">${formatPrice(item.price)}</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="updateCartItemQty(${i}, -1)" class="px-2 py-1 bg-gray-200 rounded">-</button>
        <span>${item.quantity}</span>
        <button onclick="updateCartItemQty(${i}, 1)" class="px-2 py-1 bg-gray-200 rounded">+</button>
      </div>
      <div class="text-right">
        <p class="font-bold">${formatPrice(item.price * item.quantity)}</p>
        <button onclick="removeFromLocalCart('${item.id}')" class="text-red-600 text-sm hover:underline">Remove</button>
      </div>
    </div>
  `).join('');

  document.getElementById('cart-items').innerHTML = html;

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  document.getElementById('subtotal').textContent = formatPrice(total);
  document.getElementById('tax').textContent = formatPrice(total * 0.1);
  document.getElementById('total').textContent = formatPrice(total * 1.1);
}

function updateCartItemQty(index, change) {
  localCart[index].quantity += change;
  if (localCart[index].quantity <= 0) {
    localCart.splice(index, 1);
  }
  localStorage.setItem('cart', JSON.stringify(localCart));
  updateCartCount();
  renderCartPage();
}

function showCart() {
  navigate('/cart');
}

// Checkout page
async function renderCheckoutPage() {
  if (!currentUser || currentUser.role !== 'buyer') {
    showAlert('Please login as a buyer first', 'error');
    navigate('/login');
    return;
  }

  showPage('checkout-page');

  try {
    const addresses = await API.getAddresses();
    const html = addresses.data.data.map(addr => `
      <option value="${addr.id}">${addr.fullName} - ${addr.address}</option>
    `).join('');
    document.getElementById('address-select').innerHTML = '<option value="">Select an address</option>' + html;
  } catch (error) {
    console.error('Error loading addresses:', error);
  }

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const addressId = formData.get('addressId');
    const paymentMethod = formData.get('paymentMethod');

    try {
      const response = await API.checkout(addressId, paymentMethod);
      clearLocalCart();
      showAlert('Order placed successfully!', 'success');
      navigate('/buyer/dashboard');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Checkout failed', 'error');
    }
  });
}

function proceedToCheckout() {
  if (!currentUser) {
    showAlert('Please login first', 'error');
    navigate('/login');
    return;
  }
  navigate('/checkout');
}

// Add to wishlist
async function addToWishlist(productId) {
  if (!currentUser) {
    showAlert('Please login first', 'error');
    navigate('/login');
    return;
  }

  try {
    await API.addToWishlist(productId);
    showAlert('Added to wishlist!', 'success');
  } catch (error) {
    showAlert(error.response?.data?.message || 'Failed to add to wishlist', 'error');
  }
}

// Buyer Dashboard
async function renderBuyerDashboardPage() {
  if (!currentUser || currentUser.role !== 'buyer') {
    navigate('/login');
    return;
  }

  showPage('buyer-dashboard-page');
  setupTabNavigation();

  try {
    const stats = await API.getBuyerDashboardStats();
    document.getElementById('stat-total-orders').textContent = stats.data.data.totalOrders;
    document.getElementById('stat-total-spent').textContent = formatPrice(stats.data.data.totalSpent);
    document.getElementById('stat-wallet-balance').textContent = formatPrice(stats.data.data.walletBalance);
    document.getElementById('stat-wishlist-count').textContent = stats.data.data.wishlistCount;

    // Load orders
    const orders = await API.getMyOrders();
    const ordersHtml = orders.data.data.map(order => `
      <div class="border rounded-lg p-4">
        <div class="flex justify-between items-start mb-2">
          <div>
            <p class="font-bold">${order.Product?.name}</p>
            <p class="text-sm text-gray-600">Order: ${order.orderNumber}</p>
          </div>
          <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm">${order.status}</span>
        </div>
        <p class="text-sm text-gray-600">Quantity: ${order.quantity} × ${formatPrice(order.productPrice)}</p>
        <p class="font-bold mt-2">${formatPrice(order.totalPrice)}</p>
      </div>
    `).join('');
    document.getElementById('buyer-orders').innerHTML = ordersHtml || '<p>No orders yet</p>';

  } catch (error) {
    console.error('Error loading buyer dashboard:', error);
  }

  // Setup profile form
  document.getElementById('buyer-profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await API.updateProfile(data);
      showAlert('Profile updated!', 'success');
    } catch (error) {
      showAlert('Failed to update profile', 'error');
    }
  });
}

// Seller Dashboard
async function renderSellerDashboardPage() {
  if (!currentUser || currentUser.role !== 'seller') {
    navigate('/login');
    return;
  }

  showPage('seller-dashboard-page');
  setupTabNavigation();

  try {
    const stats = await API.getSellerDashboardStats();
    const data = stats.data.data;
    document.getElementById('seller-stat-products').textContent = data.totalProducts;
    document.getElementById('seller-stat-orders').textContent = data.totalOrders;
    document.getElementById('seller-stat-earnings').textContent = formatPrice(data.totalEarnings);
    document.getElementById('seller-stat-balance').textContent = formatPrice(data.walletBalance);

    // Load products
    const products = await API.getSellerProducts();
    const productsHtml = products.data.data.map(p => `
      <div class="border rounded-lg p-4 flex justify-between items-start">
        <div class="flex-1">
          <p class="font-bold">${p.name}</p>
          <p class="text-sm text-gray-600">${p.category} - Stock: ${p.stock}</p>
          <p class="font-bold mt-2">${formatPrice(p.finalPrice)}</p>
        </div>
        <div class="flex gap-2">
          <button onclick="editProduct('${p.id}')" class="text-blue-600 hover:underline text-sm">Edit</button>
          <button onclick="deleteProduct('${p.id}')" class="text-red-600 hover:underline text-sm">Delete</button>
        </div>
      </div>
    `).join('');
    document.getElementById('seller-products').innerHTML = productsHtml || '<p>No products</p>';

    // Load orders
    const orders = await API.getSellerOrders();
    const ordersHtml = orders.data.data.map(order => `
      <div class="border rounded-lg p-4">
        <div class="flex justify-between items-start mb-2">
          <div>
            <p class="font-bold">Order: ${order.orderNumber}</p>
            <p class="text-sm text-gray-600">Buyer: ${order.buyer?.firstName}</p>
          </div>
          <select onchange="updateOrderStatus('${order.id}', this.value)" class="px-3 py-1 border rounded text-sm">
            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
            <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
            <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </div>
        <p class="text-sm">Product: ${order.Product?.name}</p>
        <p class="font-bold mt-2">${formatPrice(order.sellerEarning)}</p>
      </div>
    `).join('');
    document.getElementById('seller-orders').innerHTML = ordersHtml || '<p>No orders</p>';

    // Load affiliate stats
    const affiliate = await API.getSellerAffiliateStats();
    document.getElementById('affiliate-code-input').value = affiliate.data.data.affiliateCode;
    document.getElementById('seller-affiliate-stats').innerHTML = `
      <div class="bg-gray-100 p-4 rounded">
        <p class="text-gray-600">Total Clicks</p>
        <p class="text-2xl font-bold">${affiliate.data.data.totalClicks}</p>
      </div>
      <div class="bg-gray-100 p-4 rounded">
        <p class="text-gray-600">Total Sales</p>
        <p class="text-2xl font-bold">${affiliate.data.data.totalSales}</p>
      </div>
      <div class="bg-gray-100 p-4 rounded">
        <p class="text-gray-600">Total Earnings</p>
        <p class="text-2xl font-bold">${formatPrice(affiliate.data.data.totalEarnings)}</p>
      </div>
      <div class="bg-gray-100 p-4 rounded">
        <p class="text-gray-600">Pending</p>
        <p class="text-2xl font-bold">${formatPrice(affiliate.data.data.pendingEarnings)}</p>
      </div>
    `;

  } catch (error) {
    console.error('Error loading seller dashboard:', error);
  }

  // Setup store profile form
  document.getElementById('seller-profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await API.updateStoreProfile(data);
      showAlert('Store profile updated!', 'success');
    } catch (error) {
      showAlert('Failed to update store profile', 'error');
    }
  });
}

function showAddProduct() {
  document.getElementById('add-product-modal').classList.remove('hidden');
}

function closeAddProduct() {
  document.getElementById('add-product-modal').classList.add('hidden');
}

document.getElementById('add-product-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);

  try {
    await API.addProduct(data);
    showAlert('Product added successfully!', 'success');
    closeAddProduct();
    renderSellerDashboardPage();
  } catch (error) {
    showAlert(error.response?.data?.message || 'Failed to add product', 'error');
  }
});

async function deleteProduct(productId) {
  if (!confirm('Are you sure?')) return;

  try {
    await API.deleteProduct(productId);
    showAlert('Product deleted!', 'success');
    renderSellerDashboardPage();
  } catch (error) {
    showAlert('Failed to delete product', 'error');
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await API.updateOrderStatus(orderId, status, '');
    showAlert('Order status updated!', 'success');
    renderSellerDashboardPage();
  } catch (error) {
    showAlert('Failed to update order', 'error');
  }
}

function copyAffiliateCode() {
  const code = document.getElementById('affiliate-code-input').value;
  copyToClipboard(code);
}

// Admin Dashboard
async function renderAdminDashboardPage() {
  if (!currentUser || currentUser.role !== 'admin') {
    navigate('/login');
    return;
  }

  showPage('admin-dashboard-page');
  setupTabNavigation();

  try {
    const stats = await API.getAdminDashboardStats();
    const data = stats.data.data;
    document.getElementById('admin-stat-users').textContent = data.totalUsers;
    document.getElementById('admin-stat-sellers').textContent = data.totalSellers;
    document.getElementById('admin-stat-pending').textContent = data.pendingSellers;
    document.getElementById('admin-stat-revenue').textContent = formatPrice(data.totalRevenue);

    // Load pending sellers
    const pendingSellers = await API.getPendingSellers();
    const pendingHtml = pendingSellers.data.data.map(seller => `
      <div class="border rounded-lg p-4">
        <div class="flex justify-between items-start mb-2">
          <div>
            <p class="font-bold">${seller.storeName}</p>
            <p class="text-sm text-gray-600">${seller.User?.email}</p>
          </div>
          <div class="flex gap-2">
            <button onclick="approveSeller('${seller.id}')" class="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">Approve</button>
            <button onclick="rejectSellerModal('${seller.id}')" class="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">Reject</button>
          </div>
        </div>
      </div>
    `).join('');
    document.getElementById('pending-sellers').innerHTML = pendingHtml || '<p>No pending sellers</p>';

  } catch (error) {
    console.error('Error loading admin dashboard:', error);
  }
}

async function approveSeller(sellerId) {
  try {
    await API.approveSeller(sellerId);
    showAlert('Seller approved!', 'success');
    renderAdminDashboardPage();
  } catch (error) {
    showAlert('Failed to approve seller', 'error');
  }
}

function rejectSellerModal(sellerId) {
  const reason = prompt('Enter rejection reason:');
  if (reason) {
    rejectSeller(sellerId, reason);
  }
}

async function rejectSeller(sellerId, reason) {
  try {
    await API.rejectSeller(sellerId, reason);
    showAlert('Seller rejected!', 'success');
    renderAdminDashboardPage();
  } catch (error) {
    showAlert('Failed to reject seller', 'error');
  }
}

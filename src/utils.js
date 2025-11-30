// Utility functions
function showAlert(message, type = 'info') {
  const alertDiv = document.createElement('div');
  const bgColor = type === 'error' ? 'bg-red-500' : type === 'success' ? 'bg-green-500' : 'bg-blue-500';
  alertDiv.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 fade-in`;
  alertDiv.textContent = message;
  document.body.appendChild(alertDiv);
  
  setTimeout(() => alertDiv.remove(), 3000);
}

function hideAllPages() {
  document.querySelectorAll('[id$="-page"]').forEach(page => page.classList.add('hidden'));
}

function showPage(pageId) {
  hideAllPages();
  const page = document.getElementById(pageId);
  if (page) page.classList.remove('hidden');
}

function navigate(path) {
  window.location.hash = path;
}

function getCurrentRoute() {
  return window.location.hash.slice(1) || '/';
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price);
}

function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showAlert('Copied to clipboard!', 'success');
  });
}

function truncateText(text, length = 50) {
  return text && text.length > length ? text.substring(0, length) + '...' : text;
}

// Local cart management (for frontend only)
let localCart = JSON.parse(localStorage.getItem('cart')) || [];

function getLocalCart() {
  return localCart;
}

function addToLocalCart(product, quantity = 1) {
  const existing = localCart.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    localCart.push({ ...product, quantity });
  }
  localStorage.setItem('cart', JSON.stringify(localCart));
  updateCartCount();
  showAlert('Added to cart!', 'success');
}

function removeFromLocalCart(productId) {
  localCart = localCart.filter(item => item.id !== productId);
  localStorage.setItem('cart', JSON.stringify(localCart));
  updateCartCount();
}

function updateCartCount() {
  const count = localCart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cart-count').textContent = count;
}

function clearLocalCart() {
  localCart = [];
  localStorage.setItem('cart', JSON.stringify(localCart));
  updateCartCount();
}

// Render product card
function renderProductCard(product) {
  const discount = product.discount > 0 ? `<span class="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm">${product.discount}% OFF</span>` : '';
  
  return `
    <div class="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
      ${discount}
      <div class="relative pb-full bg-gray-200 h-48 overflow-hidden cursor-pointer" onclick="navigate('/product/${product.id}')">
        <img src="${product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/300'}" 
          alt="${product.name}" class="w-full h-full object-cover hover:scale-105 transition">
      </div>
      <div class="p-4">
        <h3 class="font-bold text-sm mb-2 line-clamp-2">${product.name}</h3>
        <p class="text-gray-600 text-xs mb-3">${product.Seller ? product.Seller.storeName : 'Store'}</p>
        <div class="flex items-center gap-2 mb-3">
          <span class="text-lg font-bold text-blue-600">${formatPrice(product.finalPrice)}</span>
          ${product.discount > 0 ? `<span class="text-sm text-gray-500 line-through">${formatPrice(product.price)}</span>` : ''}
        </div>
        <div class="flex gap-2">
          <button onclick="addToLocalCart({id: '${product.id}', name: '${product.name}', price: ${product.finalPrice}}, 1)" 
            class="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700">Add Cart</button>
          <button onclick="navigate('/product/${product.id}')" class="flex-1 bg-gray-200 text-gray-700 py-2 rounded text-sm hover:bg-gray-300">View</button>
        </div>
      </div>
    </div>
  `;
}

// Tab switching
function setupTabNavigation() {
  document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', function() {
      const tabName = this.dataset.tab;
      document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('border-b-2', 'border-blue-600'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
      
      this.classList.add('border-b-2', 'border-blue-600');
      document.getElementById(tabName).classList.remove('hidden');
    });
  });

  document.querySelectorAll('.seller-tab-button').forEach(button => {
    button.addEventListener('click', function() {
      const tabName = this.dataset.tab;
      document.querySelectorAll('.seller-tab-button').forEach(b => b.classList.remove('border-b-2', 'border-blue-600'));
      document.querySelectorAll('.seller-tab-content').forEach(c => c.classList.add('hidden'));
      
      this.classList.add('border-b-2', 'border-blue-600');
      document.getElementById(tabName).classList.remove('hidden');
    });
  });

  document.querySelectorAll('.admin-tab-button').forEach(button => {
    button.addEventListener('click', function() {
      const tabName = this.dataset.tab;
      document.querySelectorAll('.admin-tab-button').forEach(b => b.classList.remove('border-b-2', 'border-blue-600'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
      
      this.classList.add('border-b-2', 'border-blue-600');
      document.getElementById(tabName).classList.remove('hidden');
    });
  });
}

function updateNavBar() {
  const authMenu = document.getElementById('auth-menu');
  authMenu.innerHTML = '';

  if (currentUser) {
    authMenu.innerHTML = `
      <span class="text-gray-700">${currentUser.email}</span>
      <div class="relative group">
        <button class="text-gray-700 hover:text-blue-600">
          <i class="fas fa-user-circle"></i>
        </button>
        <div class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg hidden group-hover:block">
          <a href="#/${currentUser.role === 'seller' ? 'seller' : currentUser.role === 'admin' ? 'admin' : 'buyer'}/dashboard" class="block px-4 py-2 text-gray-700 hover:bg-gray-100">Dashboard</a>
          <a href="#/" onclick="logout()" class="block px-4 py-2 text-gray-700 hover:bg-gray-100">Logout</a>
        </div>
      </div>
    `;
  } else {
    authMenu.innerHTML = `
      <a href="#/login" class="text-gray-700 hover:text-blue-600">Login</a>
      <a href="#/signup" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Sign Up</a>
    `;
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
  authToken = null;
  axios.defaults.headers.common['Authorization'] = '';
  navigate('/');
  updateNavBar();
  showAlert('Logged out successfully!', 'success');
}

// Initialize on load
updateCartCount();
updateNavBar();

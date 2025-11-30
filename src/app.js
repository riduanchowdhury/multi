// Main App Router

// Route handler
async function handleRoute() {
  const route = getCurrentRoute();
  const path = route.split('?')[0];

  // Search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        navigate(`/products?search=${searchInput.value}`);
      }
    });
  }

  // Route matching
  if (path === '/' || path === '') {
    await renderHomePage();
  } else if (path === '/products') {
    await renderProductsPage();
  } else if (path.startsWith('/product/')) {
    await renderProductDetailsPage();
  } else if (path === '/login') {
    renderLoginPage();
  } else if (path === '/signup') {
    renderSignupPage();
  } else if (path === '/seller-signup') {
    renderSellerSignupPage();
  } else if (path === '/cart') {
    await renderCartPage();
  } else if (path === '/checkout') {
    await renderCheckoutPage();
  } else if (path === '/buyer/dashboard') {
    await renderBuyerDashboardPage();
  } else if (path === '/seller/dashboard') {
    await renderSellerDashboardPage();
  } else if (path === '/admin/dashboard') {
    await renderAdminDashboardPage();
  } else {
    showPage('home-page');
  }
}

// Listen for hash changes
window.addEventListener('hashchange', handleRoute);

// Initial load
handleRoute();

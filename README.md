# Frontend Quick Start Guide

## Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (Python, Node.js http-server, or similar)

## Installation & Setup

### Option 1: Using Python (Recommended)
```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

### Option 2: Using Node.js http-server
```bash
npm install -g http-server
http-server -p 8080
```

### Option 3: Using VS Code Live Server
1. Install "Live Server" extension
2. Right-click `public/index.html`
3. Select "Open with Live Server"

## Access the Application

Once the server is running, open in your browser:
```
http://localhost:8080
```

## Configuration

### API Configuration
The API base URL is set in `src/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

If your backend is running on a different host/port, update this URL.

## Project Structure

```
frontend/
├── public/
│   └── index.html          # Main HTML file
├── src/
│   ├── app.js              # Router and app initialization
│   ├── api.js              # API client configuration
│   ├── utils.js            # Utility functions
│   └── components.js       # Page components and rendering
├── package.json
└── README.md
```

## User Roles & Test Accounts

### 1. Register as Buyer
- Click "Sign Up" on homepage
- Fill in details
- You're now a buyer with access to shopping

### 2. Register as Seller
- Click "Become a Seller" on homepage
- Fill in store details
- Wait for admin approval
- Access seller dashboard after approval

### 3. Admin Account
- Use the backend to create an admin account
- Or contact admin to create one
- Access `/admin/dashboard`

## Key Features

### Buyer Features
- Browse products by category
- Search for products
- Add to cart and wishlist
- Manage addresses
- Checkout with COD
- Track orders
- View order history

### Seller Features
- Add/edit/delete products
- Manage orders
- View sales analytics
- Affiliate program
- Store profile management

### Admin Features
- Approve/reject sellers
- View all orders
- Manage withdrawals
- View platform analytics

## Navigation

- **Home**: `http://localhost:8080/#/`
- **Products**: `http://localhost:8080/#/products`
- **Login**: `http://localhost:8080/#/login`
- **Sign Up**: `http://localhost:8080/#/signup`
- **Seller Sign Up**: `http://localhost:8080/#/seller-signup`
- **Buyer Dashboard**: `http://localhost:8080/#/buyer/dashboard`
- **Seller Dashboard**: `http://localhost:8080/#/seller/dashboard`
- **Admin Dashboard**: `http://localhost:8080/#/admin/dashboard`

## Important Notes

1. **Ensure Backend is Running**
   - Backend must be running on `http://localhost:5000`
   - Check browser console (F12) for API errors

2. **Local Storage**
   - Cart is saved in browser's localStorage
   - Tokens are saved for session management
   - Clear cache if having login issues

3. **CORS**
   - If getting CORS errors, verify backend is configured properly
   - Backend should have `cors()` middleware enabled

## Troubleshooting

### API Not Responding
1. Check if backend is running on port 5000
2. Open browser console (F12) and check for errors
3. Verify API_BASE_URL in `src/api.js`

### Login Not Working
1. Clear localStorage: Open DevTools → Application → Local Storage → Clear
2. Try logging in again
3. Check backend API logs

### Products Not Loading
1. Verify backend is running
2. Check if database has sample products
3. Check browser console for errors

### Navigation Not Working
- Make sure you're using hash-based routing (#)
- Links should start with `#/`

## Development Tips

- Use browser DevTools (F12) to inspect network requests
- Check Console tab for JavaScript errors
- Use Network tab to debug API calls
- All data is stored in MySQL database (check backend)

## Performance Notes

- Frontend uses vanilla JavaScript (no build step needed)
- TailwindCSS is loaded from CDN
- Axios is loaded from CDN
- Font Awesome icons from CDN
- No webpack/bundler required

## Building for Production

1. Minify HTML/CSS/JS files
2. Update API_BASE_URL to production server
3. Enable HTTPS
4. Add security headers
5. Deploy to hosting (Netlify, Vercel, GitHub Pages, etc.)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Security Notes

- Never commit API keys to Git
- Change JWT_SECRET in production
- Use HTTPS in production
- Validate all user inputs on backend
- Implement CSRF protection

## Next Steps

1. Start the backend server first
2. Start the frontend development server
3. Create a test account
4. Explore the marketplace features

---

For detailed API documentation, see `../backend/API_DOCUMENTATION.md`

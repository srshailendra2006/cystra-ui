# Cystra UI - Setup Guide

## Quick Start

Follow these steps to get the Cystra UI application running:

## 1. Environment Configuration

Create a `.env` file in the root directory with the following content:

```bash
# API Configuration
REACT_APP_API_URL=http://localhost:8081

# Environment
NODE_ENV=development
```

**Note:** Update `REACT_APP_API_URL` if your backend API runs on a different port or domain.

## 2. Install Dependencies

```bash
npm install
```

## 3. Start Backend API Server

In a **separate terminal**, navigate to your backend directory and start the server:

```bash
# Example (adjust based on your backend setup)
node server.js
```

Your backend should be running on `http://localhost:8081`

## 4. Start React Application

```bash
npm start
```

The application will open at `http://localhost:3000`

## 5. Login

You'll be redirected to the login page. Use credentials from your backend database to login.

---

## API Configuration

The application connects to your backend API at the URL specified in `.env`:

### Default Configuration
- **Backend API:** `http://localhost:8081`
- **Frontend:** `http://localhost:3000`

### API Endpoints

The UI is configured to call these backend endpoints:

#### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration  
- `GET /api/v1/auth/me` - Get current user

#### Users
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get user by ID
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

---

## Authentication Flow

1. **User enters credentials** on login page
2. **POST request** sent to `/api/v1/auth/login`
3. **Backend validates** and returns:
   ```json
   {
     "status": "success",
     "message": "Login successful",
     "data": {
       "user": {
         "id": 1,
         "name": "John Doe",
         "email": "john@example.com"
       },
       "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     }
   }
   ```
4. **Token stored** in localStorage
5. **User redirected** to dashboard
6. **All subsequent requests** include token in Authorization header

---

## Troubleshooting

### Cannot connect to API

**Error:** "No response from server. Please check your connection."

**Solution:**
1. Verify backend server is running
2. Check `.env` file has correct API URL
3. Ensure no CORS issues (backend should allow frontend origin)
4. Check backend console for errors

### Login fails

**Error:** "Invalid credentials" or 401 Unauthorized

**Solution:**
1. Verify user exists in backend database
2. Check password is correct
3. Check backend authentication logic
4. Verify backend `/api/v1/auth/login` endpoint is working

### Token expired or invalid

**Error:** Redirected to login after being logged in

**Solution:**
1. Check token expiration time in backend
2. Verify JWT secret matches between backend sessions
3. Clear browser localStorage and login again

---

## Production Deployment

### Environment Variables

Create `.env.production`:

```bash
REACT_APP_API_URL=https://api.yourproductiondomain.com
NODE_ENV=production
```

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `build/` folder.

### Deploy

Deploy the `build/` folder to your hosting service:
- Netlify
- Vercel
- AWS S3 + CloudFront
- Any static hosting service

**Important:** Update CORS settings on your backend to allow your production domain.

---

## Need Help?

Check the main [README.md](./README.md) for more information about the project structure and features.


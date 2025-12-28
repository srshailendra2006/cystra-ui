# Cystra UI

A modern, responsive React dashboard application with a professional layout structure.

## Features

✨ **Modern UI Design**
- Clean and professional dashboard layout
- Gradient-based color scheme
- Smooth animations and transitions
- Fully responsive design (mobile & desktop)

🔐 **Authentication System**
- Login page integrated with backend API
- JWT token-based authentication
- Protected routes with automatic redirects
- Persistent login sessions
- Logout functionality with dropdown menu

🎨 **Components Included**
- **Login Page**: Beautiful animated login with API integration
- **Header**: Top navigation bar with search, notifications, and user menu
- **Sidebar**: Collapsible navigation menu with nested submenu support
- **Dashboard**: Example dashboard page with stats cards and activity feed
- **Layout System**: Flexible layout structure for easy page management

📱 **Responsive Design**
- Mobile-friendly interface
- Collapsible sidebar for smaller screens
- Optimized for all device sizes

🔌 **API Integration**
- Axios-based HTTP client
- API service layer for clean architecture
- Automatic token injection in requests
- Global error handling
- Authentication service
- User service

## Project Structure

```
Cystra UI Code/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── app/
│   │   └── pages/
│   │       └── Dashboards/
│   │           ├── Dashboard.js
│   │           └── Dashboard.css
│   ├── shared/
│   │   ├── components/
│   │   │   ├── Header.js
│   │   │   ├── Header.css
│   │   │   ├── Sidebar.js
│   │   │   └── Sidebar.css
│   │   └── layouts/
│   │       ├── MainLayout.js
│   │       └── MainLayout.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   ├── index.css
│   └── reportWebVitals.js
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```bash
   REACT_APP_API_URL=http://localhost:8081
   NODE_ENV=development
   ```

3. **Start the backend API server** (in a separate terminal)
   ```bash
   # Navigate to your backend directory and start the server
   node server.js
   ```

4. **Start the React development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)
   
   You'll be redirected to the login page. Use your registered credentials to login.

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Customization Guide

### Adding New Pages

1. Create a new component in `src/app/pages/`
2. Add the route in `src/App.js`:

```javascript
<Route path="/your-page" element={<YourPage />} />
```

3. Add menu item in `src/shared/components/Sidebar.js`:

```javascript
{
  id: 'your-page',
  title: 'Your Page',
  icon: '🎯',
  path: '/your-page'
}
```

### Customizing Colors

The main color scheme uses CSS gradients. Update these in the respective CSS files:

- **Primary Gradient**: `#667eea` to `#764ba2`
- **Sidebar**: `#2c3e50` to `#34495e`

### Customizing the Header

Edit `src/shared/components/Header.js` to:
- Change the logo/title
- Modify user information
- Add/remove header buttons

### Customizing the Sidebar

Edit `src/shared/components/Sidebar.js` to:
- Add/remove menu items
- Change icons
- Modify navigation structure

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm test`
Launches the test runner in interactive watch mode

### `npm run build`
Builds the app for production to the `build` folder

### `npm run eject`
**Note: this is a one-way operation!**

## API Integration

The application is configured to work with your Cystra backend API:

### API Endpoints Used

- **POST** `/api/v1/auth/login` - User login
- **POST** `/api/v1/auth/register` - User registration
- **GET** `/api/v1/auth/me` - Get current user profile
- **GET** `/api/v1/users` - Get all users
- **GET** `/api/v1/users/:id` - Get user by ID
- **PUT** `/api/v1/users/:id` - Update user
- **DELETE** `/api/v1/users/:id` - Delete user

### API Services

All API calls are organized in the `src/core/services/` directory:

- **api.js** - Axios configuration with interceptors
- **authService.js** - Authentication-related API calls
- **userService.js** - User management API calls

### Using API Services in Components

```javascript
import { authService, userService } from '../../core/services';

// Login
const response = await authService.login(email, password);

// Get users
const users = await userService.getAllUsers();
```

## Next Steps

This structure is now ready for production use. You can:

1. ✅ Add more pages and components
2. ✅ Extend API services for other endpoints
3. ✅ Add state management (Redux, Zustand) if needed
4. ✅ Install UI libraries (Material-UI, Ant Design, etc.)
5. ✅ Add charting libraries (Chart.js, Recharts, etc.)
6. ✅ Implement role-based authorization
7. ✅ Add form validation libraries
8. ✅ Add unit and integration tests

## Recommended Libraries

- **State Management**: Redux Toolkit, Zustand, Recoil
- **UI Components**: Material-UI, Ant Design, Chakra UI
- **Charts**: Chart.js, Recharts, ApexCharts
- **Forms**: React Hook Form, Formik
- **HTTP Client**: Axios
- **Date Handling**: date-fns, Day.js
- **Icons**: React Icons, Font Awesome

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## About Cystra UI

Cystra UI is a modern React-based dashboard solution designed for enterprise applications. Built with scalability and maintainability in mind, it provides a solid foundation for building complex web applications with integrated authentication, API services, and a beautiful UI.

## License

This project is open source and available for your use.

## Support

For questions or issues, please contact Cystra Technologies or refer to the project documentation.

---

**Happy Coding! 🚀**


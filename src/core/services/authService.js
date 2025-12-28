import api from './api';

class AuthService {
  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} Response with user data and token
   */
  async login(email, password) {
    try {
      const response = await api.post('/api/v1/auth/login', {
        email,
        password
      });

      if (response.data.status === 'success') {
        const { user, token } = response.data.data;
        
        // Store token in localStorage
        if (token) {
          localStorage.setItem('token', token);
        }
        
        // Store user data
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
        }
        
        return {
          success: true,
          user,
          token,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw {
        success: false,
        message: error.message || 'Login failed. Please try again.'
      };
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise} Response with user data and token
   */
  async register(userData) {
    try {
      const response = await api.post('/api/v1/auth/register', userData);

      if (response.data.status === 'success') {
        const { userId, token } = response.data.data;
        
        if (token) {
          localStorage.setItem('token', token);
        }
        
        return {
          success: true,
          userId,
          token,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw {
        success: false,
        message: error.message || 'Registration failed. Please try again.'
      };
    }
  }

  /**
   * Get current user profile
   * @returns {Promise} Current user data
   */
  async getCurrentUser() {
    try {
      const response = await api.get('/api/v1/auth/me');

      if (response.data.status === 'success') {
        const user = response.data.data;
        localStorage.setItem('user', JSON.stringify(user));
        return {
          success: true,
          user
        };
      } else {
        throw new Error(response.data.message || 'Failed to get user data');
      }
    } catch (error) {
      console.error('Get current user error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to get user data'
      };
    }
  }

  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    const token = localStorage.getItem('token');
    return !!token;
  }

  /**
   * Get stored token
   * @returns {string|null}
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Get stored user
   * @returns {Object|null}
   */
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
}

export default new AuthService();


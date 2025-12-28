import api from './api';

class UserService {
  /**
   * Get all users
   * @returns {Promise} List of users
   */
  async getAllUsers() {
    try {
      const response = await api.get('/api/v1/users');
      
      if (response.data.status === 'success') {
        return {
          success: true,
          users: response.data.data,
          results: response.data.results
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Get users error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch users'
      };
    }
  }

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Promise} User data
   */
  async getUserById(id) {
    try {
      const response = await api.get(`/api/v1/users/${id}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          user: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch user');
      }
    } catch (error) {
      console.error('Get user error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch user'
      };
    }
  }

  /**
   * Update user
   * @param {number} id - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise} Update result
   */
  async updateUser(id, userData) {
    try {
      const response = await api.put(`/api/v1/users/${id}`, userData);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update user');
      }
    } catch (error) {
      console.error('Update user error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update user'
      };
    }
  }

  /**
   * Delete user
   * @param {number} id - User ID
   * @returns {Promise} Delete result
   */
  async deleteUser(id) {
    try {
      const response = await api.delete(`/api/v1/users/${id}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete user'
      };
    }
  }

  /**
   * Create new user (Admin creates user)
   * @param {Object} userData - New user data
   * @param {number} userData.company_id - Company ID
   * @param {number} userData.branch_id - Branch ID
   * @param {string} userData.username - Username
   * @param {string} userData.email - Email address
   * @param {string} userData.password - Password (will be hashed by API)
   * @param {string} userData.first_name - First name
   * @param {string} userData.last_name - Last name (optional)
   * @param {string} userData.phone - Phone number (optional)
   * @param {number} userData.role_id - Role ID
   * @returns {Promise} Create result with new user ID
   */
  async createUser(userData) {
    try {
      const response = await api.post('/api/v1/users', userData);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message || 'User created successfully',
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to create user');
      }
    } catch (error) {
      console.error('Create user error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create user'
      };
    }
  }

  /**
   * Get users by company and/or branch
   * @param {Object} filters - Filter options
   * @param {number} filters.company_id - Company ID
   * @param {number} filters.branch_id - Branch ID (optional)
   * @returns {Promise} List of users
   */
  async getUsersByCompany(filters) {
    try {
      const params = new URLSearchParams();
      if (filters.company_id) params.append('company_id', filters.company_id);
      if (filters.branch_id) params.append('branch_id', filters.branch_id);
      
      const response = await api.get(`/api/v1/users?${params.toString()}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          users: response.data.data,
          results: response.data.results
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Get users by company error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch users'
      };
    }
  }
}

export default new UserService();


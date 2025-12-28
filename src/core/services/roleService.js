import api from './api';

class RoleService {
  /**
   * Get all active roles
   * @returns {Promise} List of roles
   */
  async getAllRoles() {
    try {
      const response = await api.get('/api/v1/roles');
      
      if (response.data.status === 'success') {
        return {
          success: true,
          roles: response.data.data,
          results: response.data.results
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch roles');
      }
    } catch (error) {
      console.error('Get roles error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch roles'
      };
    }
  }

  /**
   * Get roles available for assignment based on creator's permission level
   * @param {number} permissionLevel - Creator's permission level
   * @returns {Promise} List of assignable roles
   */
  async getAssignableRoles(permissionLevel) {
    try {
      const response = await api.get(`/api/v1/roles?max_permission_level=${permissionLevel}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          roles: response.data.data,
          results: response.data.results
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch roles');
      }
    } catch (error) {
      console.error('Get assignable roles error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch roles'
      };
    }
  }

  /**
   * Get role by ID
   * @param {number} id - Role ID
   * @returns {Promise} Role data
   */
  async getRoleById(id) {
    try {
      const response = await api.get(`/api/v1/roles/${id}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          role: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch role');
      }
    } catch (error) {
      console.error('Get role error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch role'
      };
    }
  }
}

export default new RoleService();


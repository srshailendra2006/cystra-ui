import api from './api';

class BranchService {
  /**
   * Get all branches for a company
   * @param {number} companyId - Company ID
   * @returns {Promise} List of branches
   */
  async getBranchesByCompany(companyId) {
    try {
      const response = await api.get(`/api/v1/branches?company_id=${companyId}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          branches: response.data.data,
          results: response.data.results
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch branches');
      }
    } catch (error) {
      console.error('Get branches error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch branches'
      };
    }
  }

  /**
   * Get branch by ID
   * @param {number} id - Branch ID
   * @returns {Promise} Branch data
   */
  async getBranchById(id) {
    try {
      const response = await api.get(`/api/v1/branches/${id}`);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          branch: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch branch');
      }
    } catch (error) {
      console.error('Get branch error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch branch'
      };
    }
  }
}

export default new BranchService();


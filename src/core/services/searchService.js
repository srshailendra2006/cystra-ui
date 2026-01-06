import api from './api';

class SearchService {
  /**
   * Global search across entities
   * GET /api/v1/search?q=...&company_id=...&branch_id=...
   * @param {string} q
   * @param {Object} scope
   * @param {number} scope.company_id
   * @param {number} scope.branch_id
   * @returns {Promise}
   */
  async search(q, scope = {}) {
    try {
      const params = { q };
      if (scope.company_id) params.company_id = scope.company_id;
      if (scope.branch_id) params.branch_id = scope.branch_id;

      const response = await api.get('/api/v1/search', { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Search failed');
      }
    } catch (error) {
      console.error('Global search error:', error);
      throw {
        success: false,
        message: error.message || 'Search failed'
      };
    }
  }
}

export default new SearchService();



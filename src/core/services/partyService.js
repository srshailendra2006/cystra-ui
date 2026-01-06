import api from './api';

class PartyService {
  /**
   * Get parties with pagination and filters
   * GET /api/v1/parties?company_id=...&branch_id=...&page=...&limit=...&search=...
   */
  async getParties(params) {
    try {
      const response = await api.get('/api/v1/parties', { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          pagination: response.data.pagination
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch parties');
      }
    } catch (error) {
      console.error('Get parties error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch parties'
      };
    }
  }

  /**
   * Create party
   * POST /api/v1/parties
   */
  async createParty(partyData) {
    try {
      const response = await api.post('/api/v1/parties', partyData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to create party');
      }
    } catch (error) {
      console.error('Create party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create party'
      };
    }
  }

  /**
   * Update party
   * PUT /api/v1/parties/:id
   */
  async updateParty(id, partyData) {
    try {
      const response = await api.put(`/api/v1/parties/${id}`, partyData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update party');
      }
    } catch (error) {
      console.error('Update party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update party'
      };
    }
  }

  /**
   * Delete party (soft delete)
   * DELETE /api/v1/parties/:id?company_id=...&branch_id=...
   */
  async deleteParty(id, params) {
    try {
      const response = await api.delete(`/api/v1/parties/${id}`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete party');
      }
    } catch (error) {
      console.error('Delete party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete party'
      };
    }
  }
}

export default new PartyService();



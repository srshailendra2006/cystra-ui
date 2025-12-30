import api from './api';

class CylinderService {
  /**
   * Create a new cylinder
   * @param {Object} cylinderData - Cylinder data
   * @param {number} cylinderData.company_id - Company ID
   * @param {number} cylinderData.branch_id - Branch ID
   * @param {string} cylinderData.cylinder_code - Cylinder code (required)
   * @param {string} cylinderData.serial_number - Serial number (required)
   * @param {string} cylinderData.barcode_number - Barcode number (required)
   * @param {string} cylinderData.cylinder_type - Cylinder type
   * @param {number} cylinderData.capacity - Capacity
   * @param {string} cylinderData.capacity_unit - Capacity unit
   * @param {string} cylinderData.manufacturer - Manufacturer
   * @param {string} cylinderData.manufacture_date - Manufacture date
   * @param {string} cylinderData.last_test_date - Last test date
   * @param {string} cylinderData.next_test_date - Next test date
   * @param {string} cylinderData.status - Status
   * @param {number} cylinderData.created_by - User ID who created
   * @returns {Promise}
   */
  async createCylinder(cylinderData) {
    try {
      const response = await api.post('/api/v1/cylinders', cylinderData);
      
      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to create cylinder');
      }
    } catch (error) {
      console.error('Create cylinder error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create cylinder'
      };
    }
  }

  /**
   * Get all cylinders with pagination and filters
   * @param {Object} params - Query parameters
   * @returns {Promise}
   */
  async getCylinders(params) {
    try {
      const response = await api.get('/api/v1/cylinders', { params });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          pagination: response.data.pagination
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch cylinders');
      }
    } catch (error) {
      console.error('Get cylinders error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinders'
      };
    }
  }

  /**
   * Get cylinder statistics
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async getCylinderStats(company_id, branch_id) {
    try {
      const response = await api.get('/api/v1/cylinders/stats', {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          stats: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch stats');
      }
    } catch (error) {
      console.error('Get cylinder stats error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder statistics'
      };
    }
  }

  /**
   * Get cylinders due for testing
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @param {number} days - Days ahead to check
   * @returns {Promise}
   */
  async getCylindersDueForTest(company_id, branch_id, days = 30) {
    try {
      const response = await api.get('/api/v1/cylinders/due-for-test', {
        params: { company_id, branch_id, days }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch due cylinders');
      }
    } catch (error) {
      console.error('Get due cylinders error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinders due for test'
      };
    }
  }

  /**
   * Get cylinder by code
   * @param {string} code - Cylinder code
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async getCylinderByCode(code, company_id, branch_id) {
    try {
      const response = await api.get(`/api/v1/cylinders/code/${code}`, {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          cylinder: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Cylinder not found');
      }
    } catch (error) {
      console.error('Get cylinder by code error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder'
      };
    }
  }

  /**
   * Get cylinder by serial number
   * @param {string} serial - Serial number
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async getCylinderBySerialNumber(serial, company_id, branch_id) {
    try {
      const response = await api.get(`/api/v1/cylinders/serial/${serial}`, {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          cylinder: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Cylinder not found');
      }
    } catch (error) {
      console.error('Get cylinder by serial error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder'
      };
    }
  }

  /**
   * Get cylinder by ID
   * @param {number} id - Cylinder ID
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async getCylinderById(id, company_id, branch_id) {
    try {
      const response = await api.get(`/api/v1/cylinders/${id}`, {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          cylinder: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Cylinder not found');
      }
    } catch (error) {
      console.error('Get cylinder by ID error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder'
      };
    }
  }

  /**
   * Update cylinder
   * @param {number} id - Cylinder ID
   * @param {Object} cylinderData - Updated cylinder data
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async updateCylinder(id, cylinderData, company_id, branch_id) {
    try {
      const response = await api.put(`/api/v1/cylinders/${id}`, cylinderData, {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update cylinder');
      }
    } catch (error) {
      console.error('Update cylinder error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update cylinder'
      };
    }
  }

  /**
   * Delete cylinder (soft delete)
   * @param {number} id - Cylinder ID
   * @param {number} company_id - Company ID
   * @param {number} branch_id - Branch ID
   * @returns {Promise}
   */
  async deleteCylinder(id, company_id, branch_id) {
    try {
      const response = await api.delete(`/api/v1/cylinders/${id}`, {
        params: { company_id, branch_id }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete cylinder');
      }
    } catch (error) {
      console.error('Delete cylinder error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete cylinder'
      };
    }
  }

  /**
   * Upload cylinders in bulk
   * @param {FormData} formData - Form data containing file
   * @returns {Promise}
   */
  async uploadCylinders(formData) {
    try {
      const response = await api.post('/api/v1/cylinders/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to upload cylinders');
      }
    } catch (error) {
      console.error('Upload cylinders error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to upload cylinders'
      };
    }
  }

  /**
   * Get cylinder testing history for a cylinder
   * Endpoint: GET /api/v1/cylinders/:cylinder_id/tests?company_id=...&branch_id=...
   * @param {number} cylinderId
   * @param {Object} params
   * @param {number} params.company_id
   * @param {number} params.branch_id
   * @returns {Promise}
   */
  async getCylinderTests(cylinderId, params) {
    try {
      const response = await api.get(`/api/v1/cylinders/${cylinderId}/tests`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data || []
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch cylinder tests');
      }
    } catch (error) {
      console.error('Get cylinder tests error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder tests'
      };
    }
  }

  /**
   * Create a new cylinder test record
   * Endpoint: POST /api/v1/cylinders/:cylinder_id/tests
   * NOTE: Auth token is automatically attached by api.js interceptor.
   * @param {number} cylinderId
   * @param {Object} testData
   * @returns {Promise}
   */
  async createCylinderTest(cylinderId, testData) {
    try {
      const response = await api.post(`/api/v1/cylinders/${cylinderId}/tests`, testData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to create test record');
      }
    } catch (error) {
      console.error('Create cylinder test error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create test record'
      };
    }
  }

  /**
   * Update an existing cylinder test record
   * Suggested endpoint: PUT /api/v1/cylinder-tests/:test_id
   * (If your API uses a different path, tell me and we'll align it.)
   * NOTE: Auth token is automatically attached by api.js interceptor.
   * @param {number} testId
   * @param {Object} testData
   * @returns {Promise}
   */
  async updateCylinderTest(testId, testData) {
    try {
      const response = await api.put(`/api/v1/cylinder-tests/${testId}`, testData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update test record');
      }
    } catch (error) {
      console.error('Update cylinder test error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update test record'
      };
    }
  }

  /**
   * Delete a cylinder test record
   * Suggested endpoint: DELETE /api/v1/cylinder-tests/:test_id
   * NOTE: Auth token is automatically attached by api.js interceptor.
   * @param {number} testId
   * @param {Object} params
   * @param {number} params.company_id
   * @param {number} params.branch_id
   * @returns {Promise}
   */
  async deleteCylinderTest(testId, params) {
    try {
      const response = await api.delete(`/api/v1/cylinder-tests/${testId}`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete test record');
      }
    } catch (error) {
      console.error('Delete cylinder test error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete test record'
      };
    }
  }
}

export default new CylinderService();


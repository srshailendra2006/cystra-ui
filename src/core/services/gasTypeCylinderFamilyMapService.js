import api from './api';

function unwrapListPayload(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.rows)) return payload.rows;
  if (Array.isArray(payload.data?.items)) return payload.data.items;
  if (Array.isArray(payload.data?.rows)) return payload.data.rows;
  return [];
}

class GasTypeCylinderFamilyMapService {
  /**
   * GET /api/v1/gas-type-cylinder-family-maps?gas_type_id=...&cylinder_family_id=...&active=1|0|all
   */
  async getMaps(params = {}) {
    try {
      const response = await api.get('/api/v1/gas-type-cylinder-family-maps', { params });
      const payload = response.data;
      const ok =
        payload?.status === 'success' ||
        payload?.success === true ||
        Array.isArray(payload) ||
        Array.isArray(payload?.data);
      if (!ok) throw new Error(payload?.message || 'Failed to fetch mappings');
      return { success: true, data: unwrapListPayload(payload) };
    } catch (error) {
      console.error('Get gas-type-cylinder-family maps error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch mappings'
      };
    }
  }

  /**
   * POST /api/v1/gas-type-cylinder-family-maps (upsert)
   * Body: gas_type_id, cylinder_family_id, is_allowed?, remarks?, is_active?
   */
  async upsertMap(payload) {
    try {
      const response = await api.post('/api/v1/gas-type-cylinder-family-maps', payload);
      const p = response.data;
      const ok = p?.status === 'success' || p?.success === true || response.status === 200 || response.status === 201;
      if (!ok) throw new Error(p?.message || 'Failed to save mapping');
      return { success: true, data: p?.data ?? p, message: p?.message };
    } catch (error) {
      console.error('Upsert mapping error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to save mapping'
      };
    }
  }
}

export default new GasTypeCylinderFamilyMapService();


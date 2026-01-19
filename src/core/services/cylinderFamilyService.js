import api from './api';

function normalizeCylinderFamily(x) {
  if (!x) return null;
  const id =
    x.id ??
    x.CylinderFamilyID ??
    x.cylinder_family_id ??
    x.cylinderFamilyId ??
    x.cylinderFamilyID ??
    x.CylinderFamilyId;

  return {
    ...x,
    id,
    cylinder_family_code: x.cylinder_family_code ?? x.CylinderFamilyCode ?? x.cylinderFamilyCode ?? '',
    cylinder_family_name: x.cylinder_family_name ?? x.CylinderFamilyName ?? x.cylinderFamilyName ?? '',
    material: x.material ?? x.Material ?? null,
    water_capacity_liters: x.water_capacity_liters ?? x.WaterCapacityLiters ?? x.waterCapacityLiters ?? null,
    working_pressure_bar: x.working_pressure_bar ?? x.WorkingPressureBar ?? x.workingPressureBar ?? null,
    test_pressure_bar: x.test_pressure_bar ?? x.TestPressureBar ?? x.testPressureBar ?? null,
    design_standard: x.design_standard ?? x.DesignStandard ?? x.designStandard ?? null,
    test_interval_years: x.test_interval_years ?? x.TestIntervalYears ?? x.testIntervalYears ?? null,
    cylinder_shape: x.cylinder_shape ?? x.CylinderShape ?? x.cylinderShape ?? null,
    tare_weight_kg: x.tare_weight_kg ?? x.TareWeightKg ?? x.tareWeightKg ?? null,
    max_fill_ratio: x.max_fill_ratio ?? x.MaxFillRatio ?? x.maxFillRatio ?? null,
    valve_type_id: x.valve_type_id ?? x.ValveTypeID ?? x.valveTypeId ?? x.valveTypeID ?? null,
    neck_thread: x.neck_thread ?? x.NeckThread ?? x.neckThread ?? null,
    is_medical_approved: !!(x.is_medical_approved ?? x.IsMedicalApproved ?? x.isMedicalApproved),
    is_industrial_approved:
      x.is_industrial_approved ?? x.IsIndustrialApproved ?? x.isIndustrialApproved ?? true,
    is_system_defined: !!(x.is_system_defined ?? x.IsSystemDefined ?? x.isSystemDefined),
    is_active: x.is_active ?? x.IsActive ?? true,
    created_by: x.created_by ?? x.CreatedBy ?? x.createdBy ?? null,
    created_on: x.created_on ?? x.CreatedOn ?? x.createdOn ?? null
  };
}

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

class CylinderFamilyService {
  /**
   * GET /api/v1/cylinder-families?search=...&active=1|0|all&dropdown=true
   */
  async getCylinderFamilies(params = {}) {
    try {
      const response = await api.get('/api/v1/cylinder-families', { params });
      const payload = response.data;
      const ok =
        payload?.status === 'success' ||
        payload?.success === true ||
        Array.isArray(payload) ||
        Array.isArray(payload?.data);

      if (!ok) throw new Error(payload?.message || 'Failed to fetch cylinder families');

      const raw = unwrapListPayload(payload);
      return { success: true, data: raw.map(normalizeCylinderFamily).filter(Boolean) };
    } catch (error) {
      console.error('Get cylinder families error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder families'
      };
    }
  }

  /**
   * GET /api/v1/cylinder-families/:id
   */
  async getCylinderFamilyById(id) {
    try {
      const response = await api.get(`/api/v1/cylinder-families/${id}`);
      const payload = response.data;
      const ok = payload?.status === 'success' || payload?.success === true || !!payload?.data;
      if (!ok) throw new Error(payload?.message || 'Failed to fetch cylinder family');
      return { success: true, data: normalizeCylinderFamily(payload?.data ?? payload) };
    } catch (error) {
      console.error('Get cylinder family by id error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cylinder family'
      };
    }
  }

  /**
   * POST /api/v1/cylinder-families
   */
  async createCylinderFamily(payload) {
    try {
      const response = await api.post('/api/v1/cylinder-families', payload);
      const p = response.data;
      if (p?.status === 'success' || p?.success === true) {
        return { success: true, data: p?.data, message: p?.message };
      }
      throw new Error(p?.message || 'Failed to create cylinder family');
    } catch (error) {
      console.error('Create cylinder family error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create cylinder family'
      };
    }
  }

  /**
   * PUT /api/v1/cylinder-families/:id
   */
  async updateCylinderFamily(id, payload) {
    try {
      const response = await api.put(`/api/v1/cylinder-families/${id}`, payload);
      const p = response.data;
      if (p?.status === 'success' || p?.success === true) {
        return { success: true, data: p?.data, message: p?.message };
      }
      throw new Error(p?.message || 'Failed to update cylinder family');
    } catch (error) {
      console.error('Update cylinder family error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update cylinder family'
      };
    }
  }

  /**
   * DELETE /api/v1/cylinder-families/:id (soft deactivate)
   */
  async deleteCylinderFamily(id) {
    try {
      const response = await api.delete(`/api/v1/cylinder-families/${id}`);
      const p = response.data;
      if (p?.status === 'success' || p?.success === true) {
        return { success: true, message: p?.message };
      }
      throw new Error(p?.message || 'Failed to delete cylinder family');
    } catch (error) {
      console.error('Delete cylinder family error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete cylinder family'
      };
    }
  }
}

export default new CylinderFamilyService();


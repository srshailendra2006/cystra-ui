import api from './api';

function normalizeGasType(x) {
  if (!x) return null;

  const id = x.id ?? x.GasTypeID ?? x.gas_type_id ?? x.gasTypeId ?? x.gasTypeID;

  return {
    ...x,
    id,
    gas_code: x.gas_code ?? x.GasCode ?? x.gasCode ?? '',
    gas_name: x.gas_name ?? x.GasName ?? x.gasName ?? '',
    gas_category_id: x.gas_category_id ?? x.GasCategoryID ?? x.gasCategoryId ?? x.gasCategoryID ?? null,
    unit_of_measure_id:
      x.unit_of_measure_id ?? x.UnitOfMeasureID ?? x.unitOfMeasureId ?? x.unitOfMeasureID ?? null,
    gas_purity: x.gas_purity ?? x.GasPurity ?? x.gasPurity ?? null,
    cas_number: x.cas_number ?? x.CASNumber ?? x.casNumber ?? null,
    un_number: x.un_number ?? x.UNNumber ?? x.unNumber ?? null,
    gas_state: x.gas_state ?? x.GasState ?? x.gasState ?? '',
    hazard_class: x.hazard_class ?? x.HazardClass ?? x.hazardClass ?? null,
    is_flammable: !!(x.is_flammable ?? x.IsFlammable ?? x.isFlammable),
    is_toxic: !!(x.is_toxic ?? x.IsToxic ?? x.isToxic),
    is_oxidizer: !!(x.is_oxidizer ?? x.IsOxidizer ?? x.isOxidizer),
    working_pressure_bar: x.working_pressure_bar ?? x.WorkingPressureBar ?? x.workingPressureBar ?? null,
    storage_temp_min: x.storage_temp_min ?? x.StorageTempMin ?? x.storageTempMin ?? null,
    storage_temp_max: x.storage_temp_max ?? x.StorageTempMax ?? x.storageTempMax ?? null,
    is_mixture: !!(x.is_mixture ?? x.IsMixture ?? x.isMixture),
    is_system_defined: !!(x.is_system_defined ?? x.IsSystemDefined ?? x.isSystemDefined),
    is_active: x.is_active ?? x.IsActive ?? true
  };
}

class GasTypeService {
  /**
   * Get Gas Types as dropdown items
   * GET /api/v1/gas-types?active=1&search=...&dropdown=true
   * Response: { label, value } (optionally includes extra keys)
   */
  async getGasTypesDropdown(params = {}) {
    try {
      const response = await api.get('/api/v1/gas-types', {
        params: { dropdown: true, active: 1, ...params }
      });

      const payload = response.data;
      const ok =
        payload?.status === 'success' ||
        payload?.success === true ||
        Array.isArray(payload) ||
        Array.isArray(payload?.data);

      if (!ok) throw new Error(payload?.message || 'Failed to fetch gas types');

      const raw = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
      const items = raw
        .map((x) => ({
          value: x.value ?? x.id ?? x.GasTypeID ?? x.gasTypeID ?? x.gas_type_id,
          label: x.label ?? x.gas_name ?? x.GasName ?? x.name ?? String(x.value ?? x.id ?? '')
        }))
        .filter((x) => x.value != null && x.label);

      return { success: true, data: items };
    } catch (error) {
      console.error('Get gas types dropdown error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas types'
      };
    }
  }

  /**
   * GET /api/v1/gas-types?active=1&search=...
   */
  async getGasTypes(params = {}) {
    try {
      const response = await api.get('/api/v1/gas-types', {
        params: { active: 1, ...params }
      });

      if (response.data?.status === 'success') {
        const raw = Array.isArray(response.data?.data) ? response.data.data : [];
        return { success: true, data: raw.map(normalizeGasType).filter(Boolean) };
      }

      throw new Error(response.data?.message || 'Failed to fetch gas types');
    } catch (error) {
      console.error('Get gas types error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas types'
      };
    }
  }

  /**
   * GET /api/v1/gas-types/:id
   */
  async getGasTypeById(id) {
    try {
      const response = await api.get(`/api/v1/gas-types/${id}`);

      if (response.data?.status === 'success') {
        return { success: true, data: normalizeGasType(response.data?.data) };
      }

      throw new Error(response.data?.message || 'Failed to fetch gas type');
    } catch (error) {
      console.error('Get gas type by id error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas type'
      };
    }
  }

  /**
   * POST /api/v1/gas-types
   */
  async createGasType(payload) {
    try {
      const response = await api.post('/api/v1/gas-types', payload);

      if (response.data?.status === 'success') {
        return { success: true, data: response.data?.data, message: response.data?.message };
      }

      throw new Error(response.data?.message || 'Failed to create gas type');
    } catch (error) {
      console.error('Create gas type error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create gas type'
      };
    }
  }

  /**
   * PUT /api/v1/gas-types/:id
   */
  async updateGasType(id, payload) {
    try {
      const response = await api.put(`/api/v1/gas-types/${id}`, payload);

      if (response.data?.status === 'success') {
        return { success: true, data: response.data?.data, message: response.data?.message };
      }

      throw new Error(response.data?.message || 'Failed to update gas type');
    } catch (error) {
      console.error('Update gas type error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update gas type'
      };
    }
  }

  /**
   * DELETE /api/v1/gas-types/:id (soft delete)
   */
  async deleteGasType(id) {
    try {
      const response = await api.delete(`/api/v1/gas-types/${id}`);

      if (response.data?.status === 'success') {
        return { success: true, message: response.data?.message };
      }

      throw new Error(response.data?.message || 'Failed to delete gas type');
    } catch (error) {
      console.error('Delete gas type error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete gas type'
      };
    }
  }
}

export default new GasTypeService();


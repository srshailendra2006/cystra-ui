import api from './api';

async function tryGet(url, params) {
  try {
    return await api.get(url, { params });
  } catch (e) {
    const status = e?.status ?? e?.response?.status;
    if (status === 404) return null;
    throw e;
  }
}

class UnitOfMeasureService {
  /**
   * Dropdown items ideally: { label, value }
   * Fallback: map common UOM table shapes.
   */
  async getUnits(params = {}) {
    try {
      const q = { active: 1, dropdown: true, ...params };

      const res =
        (await tryGet('/api/v1/unit-of-measures', q)) ||
        (await tryGet('/api/v1/unit-of-measure', q)) ||
        (await tryGet('/api/v1/uoms', q)) ||
        (await tryGet('/api/v1/units', q));

      if (!res) throw new Error('Unit of Measure endpoint not found');

      if (res.data?.status === 'success') {
        const raw = Array.isArray(res.data?.data) ? res.data.data : [];
        const items = raw
          .map((x) => ({
            value: x.value ?? x.id ?? x.UnitOfMeasureID ?? x.unitOfMeasureID ?? x.unit_of_measure_id ?? x.UOMID ?? x.uom_id,
            label:
              x.label ??
              x.UOMName ??
              x.uom_name ??
              x.name ??
              x.UnitOfMeasureName ??
              String(x.value ?? x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);

        return { success: true, data: items };
      }

      throw new Error(res.data?.message || 'Failed to fetch units');
    } catch (error) {
      console.error('Get units error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch units'
      };
    }
  }
}

export default new UnitOfMeasureService();


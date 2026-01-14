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

function extractArrayPayload(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.rows)) return payload.rows;
  if (Array.isArray(payload.data?.items)) return payload.data.items;
  if (Array.isArray(payload.data?.rows)) return payload.data.rows;
  return [];
}

class UnitOfMeasureService {
  /**
   * Dropdown items ideally: { label, value }
   * Fallback: map common UOM table shapes.
   */
  async getUnits(params = {}) {
    try {
      const q = {
        dropdown: true,
        // Your API uses include_inactive=true|false (boolean). Default to active-only.
        include_inactive: false,
        includeInactive: false,
        ...params
      };

      const res =
        (await tryGet('/api/v1/unit-of-measures', q)) ||
        (await tryGet('/api/v1/unit-of-measure', q)) ||
        (await tryGet('/api/v1/uoms', q)) ||
        (await tryGet('/api/v1/units', q));

      if (!res) throw new Error('Unit of Measure endpoint not found');

      const payload = res.data;
      const ok = payload?.status === 'success' || payload?.success === true || Array.isArray(payload) || Array.isArray(payload?.data);
      if (ok) {
        const raw = extractArrayPayload(payload);
        const items = raw
          .map((x) => ({
            value: x.value ?? x.id ?? x.UnitOfMeasureID ?? x.unitOfMeasureID ?? x.unit_of_measure_id ?? x.UOMID ?? x.uom_id,
            label:
              x.label ??
              (x.uom_code && x.uom_name ? `${x.uom_code} - ${x.uom_name}` : null) ??
              (x.UOMCode && x.UOMName ? `${x.UOMCode} - ${x.UOMName}` : null) ??
              x.UOMName ??
              x.uomName ??
              x.uom_name ??
              x.name ??
              x.UnitOfMeasureName ??
              String(x.value ?? x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);

        return { success: true, data: items };
      }

      throw new Error(payload?.message || 'Failed to fetch units');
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


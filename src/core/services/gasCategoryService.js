import api from './api';

async function tryGet(url, params) {
  try {
    return await api.get(url, { params });
  } catch (e) {
    // If the backend uses a slightly different route naming, allow fallback.
    // Only fallback on 404-ish.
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

class GasCategoryService {
  /**
   * Prefer dropdown format when backend supports it.
   * Expected dropdown items: { label, value } (or full objects)
   */
  async getGasCategories(params = {}) {
    try {
      // Be liberal with common param names used by APIs backed by SPs.
      const q = {
        dropdown: true,
        // Your API uses include_inactive=true|false (boolean). Default to active-only.
        include_inactive: false,
        includeInactive: false,
        ...params
      };

      const res =
        (await tryGet('/api/v1/gas-categories', q)) ||
        (await tryGet('/api/v1/gas-categories/dropdown', q)) ||
        (await tryGet('/api/v1/gas-category', q));

      if (!res) throw new Error('Gas category endpoint not found');

      // Accept multiple success shapes:
      // - { status:'success', data:[...] }
      // - { success:true, data:[...] }
      // - { data:[...] }
      // - [...]
      const payload = res.data;
      const ok = payload?.status === 'success' || payload?.success === true || Array.isArray(payload) || Array.isArray(payload?.data);
      if (ok) {
        const raw = extractArrayPayload(payload);
        const items = raw
          .map((x) => ({
            value: x.value ?? x.id ?? x.GasCategoryID ?? x.gasCategoryID ?? x.gas_category_id,
            label:
              x.label ??
              x.GasCategoryName ??
              x.gas_category_name ??
              x.gasCategoryName ??
              x.gas_category_name ??
              x.name ??
              String(x.value ?? x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);

        return { success: true, data: items };
      }

      throw new Error(payload?.message || 'Failed to fetch gas categories');
    } catch (error) {
      console.error('Get gas categories error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas categories'
      };
    }
  }
}

export default new GasCategoryService();


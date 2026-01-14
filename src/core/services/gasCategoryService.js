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

class GasCategoryService {
  /**
   * Prefer dropdown format when backend supports it.
   * Expected dropdown items: { label, value } (or full objects)
   */
  async getGasCategories(params = {}) {
    try {
      const q = { active: 1, dropdown: true, ...params };

      const res =
        (await tryGet('/api/v1/gas-categories', q)) ||
        (await tryGet('/api/v1/gas-categories/dropdown', q)) ||
        (await tryGet('/api/v1/gas-category', q));

      if (!res) throw new Error('Gas category endpoint not found');

      if (res.data?.status === 'success') {
        const raw = Array.isArray(res.data?.data) ? res.data.data : [];
        const items = raw
          .map((x) => ({
            value: x.value ?? x.id ?? x.GasCategoryID ?? x.gasCategoryID ?? x.gas_category_id,
            label:
              x.label ??
              x.GasCategoryName ??
              x.gasCategoryName ??
              x.gas_category_name ??
              x.name ??
              String(x.value ?? x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);

        return { success: true, data: items };
      }

      throw new Error(res.data?.message || 'Failed to fetch gas categories');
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


import api from './api';

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

/**
 * Try to extract the persisted preference value from various possible response shapes.
 * Supports:
 * - pref_value as JSON string: '["a","b"]'
 * - pref_value as array: ["a","b"]
 * - pref_value as object: { visibleColumnIds: [...] }
 * - nested data wrapper: { data: { pref_value: ... } }
 */
export function extractPrefValue(payload) {
  const x = payload?.data ?? payload ?? null;
  const pv = x?.pref_value ?? x?.prefValue ?? x?.value ?? x;
  if (pv == null) return null;

  if (Array.isArray(pv)) return pv;

  if (typeof pv === 'string') {
    const parsed = safeJsonParse(pv, null);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.visibleColumnIds)) return parsed.visibleColumnIds;
  }

  if (typeof pv === 'object' && Array.isArray(pv.visibleColumnIds)) return pv.visibleColumnIds;

  return null;
}

class PreferenceService {
  async getEffectivePreference(params) {
    const response = await api.get('/api/v1/preferences/effective', { params });
    if (response.data?.status !== 'success') {
      throw new Error(response.data?.message || 'Failed to load preference');
    }
    return { success: true, data: response.data.data };
  }

  async getUserPreference(params) {
    const response = await api.get('/api/v1/user-preferences', { params });
    if (response.data?.status !== 'success') {
      throw new Error(response.data?.message || 'Failed to load user preference');
    }
    return { success: true, data: response.data.data };
  }

  async upsertUserPreference(body) {
    const response = await api.put('/api/v1/user-preferences', body);
    if (response.data?.status !== 'success') {
      throw new Error(response.data?.message || 'Failed to save preference');
    }
    return { success: true, data: response.data.data };
  }

  async deleteUserPreference(params) {
    const response = await api.delete('/api/v1/user-preferences', { params });
    if (response.data?.status !== 'success') {
      throw new Error(response.data?.message || 'Failed to reset preference');
    }
    return { success: true, data: response.data.data };
  }
}

export default new PreferenceService();


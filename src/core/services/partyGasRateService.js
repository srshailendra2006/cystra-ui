import api from './api';

function toInt(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function unwrapList(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.rows)) return payload.rows;
  if (Array.isArray(payload.data?.data)) return payload.data.data;
  if (Array.isArray(payload.data?.items)) return payload.data.items;
  if (Array.isArray(payload.data?.rows)) return payload.data.rows;
  return [];
}

export function normalizePartyGasRate(x) {
  if (!x) return null;

  const id =
    x.id ??
    x.party_gas_rate_id ??
    x.partyGasRateId ??
    x.PartyGasRateID ??
    x.PartyGasRateId ??
    x.PartyGasRateID;

  return {
    ...x,
    id,
    party_id: toInt(x.party_id ?? x.partyId ?? x.PartyID),
    company_id: toInt(x.company_id ?? x.companyId ?? x.CompanyID),
    gas_type_id: toInt(x.gas_type_id ?? x.gasTypeId ?? x.GasTypeID),
    cylinder_family_id: toInt(x.cylinder_family_id ?? x.cylinderFamilyId ?? x.CylinderFamilyID),
    unit_of_measure_id: toInt(x.unit_of_measure_id ?? x.unitOfMeasureId ?? x.UnitOfMeasureID),
    ownership_type: String(x.ownership_type ?? x.ownershipType ?? x.OwnershipType ?? '').trim().toUpperCase(),
    rate: x.rate ?? x.Rate ?? null,
    currency: (x.currency ?? x.Currency ?? 'INR') || 'INR',
    effective_from: x.effective_from ?? x.effectiveFrom ?? x.EffectiveFrom ?? null,
    effective_to: x.effective_to ?? x.effectiveTo ?? x.EffectiveTo ?? null,
    is_active: x.is_active ?? x.IsActive ?? true,
    created_by: x.created_by ?? x.CreatedBy ?? null,
    created_on: x.created_on ?? x.CreatedOn ?? null
  };
}

class PartyGasRateService {
  /**
   * GET /api/v1/party-gas-rates?party_id=&gas_type_id=&active=1|0|all
   */
  async getPartyGasRates(params = {}) {
    try {
      const res = await api.get('/api/v1/party-gas-rates', { params });
      const payload = res.data;
      const ok = payload?.status === 'success' || payload?.success === true || Array.isArray(payload) || !!payload?.data;
      if (!ok) throw new Error(payload?.message || 'Failed to fetch gas rates');

      const raw = unwrapList(payload);
      return { success: true, data: raw.map(normalizePartyGasRate).filter(Boolean) };
    } catch (error) {
      console.error('Get party gas rates error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas rates'
      };
    }
  }

  /**
   * GET /api/v1/party-gas-rates/:id
   */
  async getPartyGasRateById(id) {
    try {
      const res = await api.get(`/api/v1/party-gas-rates/${id}`);
      const payload = res.data;
      const ok = payload?.status === 'success' || payload?.success === true || !!payload?.data;
      if (!ok) throw new Error(payload?.message || 'Failed to fetch gas rate');
      return { success: true, data: normalizePartyGasRate(payload?.data ?? payload) };
    } catch (error) {
      console.error('Get party gas rate by id error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch gas rate'
      };
    }
  }

  /**
   * POST /api/v1/party-gas-rates
   */
  async createPartyGasRate(payload) {
    try {
      const res = await api.post('/api/v1/party-gas-rates', payload);
      const p = res.data;
      const ok = p?.status === 'success' || p?.success === true;
      if (!ok) throw new Error(p?.message || 'Failed to create gas rate');
      return { success: true, data: p?.data, message: p?.message };
    } catch (error) {
      console.error('Create party gas rate error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create gas rate'
      };
    }
  }

  /**
   * PUT /api/v1/party-gas-rates/:id
   * Allowed keys only: rate, currency, effective_from, effective_to, is_active
   */
  async updatePartyGasRate(id, payload) {
    try {
      const res = await api.put(`/api/v1/party-gas-rates/${id}`, payload);
      const p = res.data;
      const ok = p?.status === 'success' || p?.success === true;
      if (!ok) throw new Error(p?.message || 'Failed to update gas rate');
      return { success: true, data: p?.data, message: p?.message };
    } catch (error) {
      console.error('Update party gas rate error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update gas rate'
      };
    }
  }

  /**
   * DELETE /api/v1/party-gas-rates/:id (soft deactivate)
   * Response: { success: true, message: "Gas rate deactivated" }
   */
  async deactivatePartyGasRate(id) {
    try {
      const res = await api.delete(`/api/v1/party-gas-rates/${id}`);
      const p = res.data;
      const ok = p?.status === 'success' || p?.success === true;
      if (!ok) throw new Error(p?.message || 'Failed to deactivate gas rate');
      return { success: true, message: p?.message };
    } catch (error) {
      console.error('Deactivate party gas rate error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to deactivate gas rate'
      };
    }
  }

  /**
   * POST /api/v1/party-gas-rates/upload
   * FormData:
   * - file (required): CSV file
   * - branch_id (optional): required only if JWT doesn't contain branch_id AND CSV uses party_code
   *
   * IMPORTANT: Do NOT set Content-Type manually; axios will set multipart boundary automatically.
   */
  async uploadPartyGasRatesCsv(formData) {
    try {
      const res = await api.post('/api/v1/party-gas-rates/upload', formData, {
        // api.js sets default Content-Type: application/json.
        // For FormData, we must remove it so axios/browser can set multipart boundary automatically.
        transformRequest: (data, headers) => {
          if (headers) {
            // axios may store this in different casings
            delete headers['Content-Type'];
            delete headers['content-type'];
          }
          return data;
        }
      });
      const p = res.data;
      const ok = p?.status === 'success' || p?.success === true;
      if (!ok) throw new Error(p?.message || 'Failed to upload gas rates');
      return { success: true, data: p?.data, message: p?.message };
    } catch (error) {
      console.error('Upload party gas rates error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to upload gas rates'
      };
    }
  }
}

export default new PartyGasRateService();


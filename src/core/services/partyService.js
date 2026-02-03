import api from './api';

class PartyService {
  unwrapDropdownList(payload) {
    // Tolerant parsing for list endpoints (different backends wrap data differently)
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

  toDropdownItem(x, kind) {
    // kind: 'country' | 'state' | 'city'
    if (!x) return null;

    const value =
      x.value ??
      x.Value ??
      x.id ??
      x.ID ??
      (kind === 'country' ? (x.CountryID ?? x.country_id ?? x.countryId) : null) ??
      (kind === 'state' ? (x.StateID ?? x.state_id ?? x.stateId) : null) ??
      (kind === 'city' ? (x.CityID ?? x.city_id ?? x.cityId) : null);

    const label =
      x.label ??
      x.Label ??
      x.name ??
      x.Name ??
      (kind === 'country' ? (x.country_name ?? x.countryName ?? x.CountryName) : null) ??
      (kind === 'state' ? (x.state_name ?? x.stateName ?? x.StateName) : null) ??
      (kind === 'city' ? (x.city_name ?? x.cityName ?? x.CityName) : null);

    if (value == null || !label) return null;

    if (kind === 'country') {
      return {
        value,
        label,
        country_code: x.country_code ?? x.countryCode ?? x.CountryCode ?? x.code ?? x.Code
      };
    }

    if (kind === 'state') {
      return {
        value,
        label,
        state_code: x.state_code ?? x.stateCode ?? x.StateCode ?? x.code ?? x.Code,
        country_id: x.country_id ?? x.countryId ?? x.CountryID
      };
    }

    // city
    return {
      value,
      label,
      city_code: x.city_code ?? x.cityCode ?? x.CityCode ?? x.code ?? x.Code,
      state_id: x.state_id ?? x.stateId ?? x.StateID
    };
  }

  /**
   * Get parties with pagination and filters
   * GET /api/v1/parties?company_id=...&branch_id=...&page=...&limit=...&search=...
   */
  async getParties(params) {
    try {
      const response = await api.get('/api/v1/parties', { params });

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const normalized = raw.map((x) => ({
          ...x,
          // Normalize common API shapes to what UI expects
          id: x.id ?? x.party_id ?? x.PartyID ?? x.PartyId,
          party_code: x.party_code ?? x.cust_code ?? x.customer_code ?? x.PartyCode,
          party_name: x.party_name ?? x.cust_name ?? x.customer_name ?? x.PartyName,
          contact_person:
            x.contact_person ??
            x.contactPerson ??
            x.ContactPerson ??
            x.primary_contact_person ??
            x.primaryContactPerson ??
            null,
          phone:
            x.phone ??
            x.party_phone ??
            x.PartyPhone ??
            x.primary_phone ??
            x.mobile ??
            x.contact_phone ??
            null,
          email: x.email ?? x.party_email ?? x.PartyEmail ?? x.primary_email ?? x.contact_email ?? null,
          // IDs may come in many casings depending on backend / DB mapping
          party_type_id:
            x.party_type_id ??
            x.partyTypeID ??
            x.partyTypeId ??
            x.PartyTypeID ??
            x.PartyTypeId ??
            x.party_typeid ??
            x.party_typeID ??
            null,
          party_category_id:
            x.party_category_id ??
            x.partyCategoryID ??
            x.partyCategoryId ??
            x.PartyCategoryID ??
            x.PartyCategoryId ??
            x.party_categoryid ??
            x.party_categoryID ??
            null,
          // Optional string fallbacks (if API returns names instead of IDs)
          party_type: x.party_type ?? x.partyType ?? x.type_name ?? x.typeName ?? x.PartyType ?? null,
          party_category:
            x.party_category ?? x.partyCategory ?? x.category_name ?? x.categoryName ?? x.PartyCategory ?? null,
          is_active: x.is_active ?? x.IsActive ?? true
        }));

        return {
          success: true,
          data: normalized,
          pagination: response.data.pagination
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch parties');
      }
    } catch (error) {
      console.error('Get parties error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch parties'
      };
    }
  }

  /**
   * Get single party by id (for edit prefill)
   * GET /api/v1/parties/:id?company_id=...&branch_id=...
   */
  async getPartyById(id, params) {
    try {
      const response = await api.get(`/api/v1/parties/${id}`, { params });

      if (response.data.status === 'success') {
        // API may return nested shape: { data: { party: {...}, addresses: [], contacts: [] } }
        const x = response.data.data?.party ?? response.data.data ?? {};
        const normalized = {
          ...x,
          id: x.id ?? x.party_id ?? x.PartyID ?? x.PartyId ?? id,
          party_code: x.party_code ?? x.cust_code ?? x.customer_code ?? x.PartyCode,
          party_name: x.party_name ?? x.cust_name ?? x.customer_name ?? x.PartyName,
          contact_person:
            x.contact_person ??
            x.contactPerson ??
            x.ContactPerson ??
            x.primary_contact_person ??
            x.primaryContactPerson ??
            null,
          phone:
            x.phone ??
            x.party_phone ??
            x.PartyPhone ??
            x.primary_phone ??
            x.mobile ??
            x.contact_phone ??
            null,
          email: x.email ?? x.party_email ?? x.PartyEmail ?? x.primary_email ?? x.contact_email ?? null,
          party_type_id:
            x.party_type_id ??
            x.partyTypeID ??
            x.partyTypeId ??
            x.PartyTypeID ??
            x.PartyTypeId ??
            x.party_typeid ??
            x.party_typeID ??
            null,
          party_category_id:
            x.party_category_id ??
            x.partyCategoryID ??
            x.partyCategoryId ??
            x.PartyCategoryID ??
            x.PartyCategoryId ??
            x.party_categoryid ??
            x.party_categoryID ??
            null,
          party_type: x.party_type ?? x.partyType ?? x.type_name ?? x.typeName ?? x.PartyType ?? null,
          party_category:
            x.party_category ??
            x.partyCategory ??
            x.category_name ??
            x.categoryName ??
            x.PartyCategory ??
            null,
          is_active: x.is_active ?? x.IsActive ?? true
        };

        return { success: true, data: normalized };
      }

      throw new Error(response.data.message || 'Failed to fetch party');
    } catch (error) {
      console.error('Get party by id error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch party'
      };
    }
  }

  /**
   * Create party
   * POST /api/v1/parties
   */
  async createParty(partyData) {
    try {
      const response = await api.post('/api/v1/parties', partyData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to create party');
      }
    } catch (error) {
      console.error('Create party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create party'
      };
    }
  }

  /**
   * Update party
   * PUT /api/v1/parties/:id
   */
  async updateParty(id, partyData) {
    try {
      const response = await api.put(`/api/v1/parties/${id}`, partyData);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update party');
      }
    } catch (error) {
      console.error('Update party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update party'
      };
    }
  }

  /**
   * Delete party (soft delete)
   * DELETE /api/v1/parties/:id?company_id=...&branch_id=...
   */
  async deleteParty(id, params) {
    try {
      const response = await api.delete(`/api/v1/parties/${id}`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete party');
      }
    } catch (error) {
      console.error('Delete party error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete party'
      };
    }
  }

  /**
   * Get party types
   * GET /api/v1/party-types
   */
  async getPartyTypes() {
    try {
      const response = await api.get('/api/v1/party-types');

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const types = raw
          .filter((x) => x.is_active !== 0 && x.is_active !== false)
          .map((x) => ({
            // Support multiple API shapes, including { label, value }
            id:
              x.PartyTypeID ??
              x.partyTypeID ??
              x.id ??
              x.party_type_id ??
              x.type_id ??
              x.value,
            name: x.type_name ?? x.party_type ?? x.name ?? x.label
          }))
          .filter((x) => x.id != null && x.name);

        return { success: true, data: types };
      }

      throw new Error(response.data.message || 'Failed to fetch party types');
    } catch (error) {
      console.error('Get party types error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch party types'
      };
    }
  }

  /**
   * Get party categories
   * GET /api/v1/party-categories
   */
  async getPartyCategories() {
    try {
      const response = await api.get('/api/v1/party-categories');

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const categories = raw
          .filter((x) => x.is_active !== 0 && x.is_active !== false)
          .map((x) => ({
            id:
              x.PartyCategoryID ??
              x.partyCategoryID ??
              x.id ??
              x.party_category_id ??
              x.category_id ??
              x.value,
            name: x.category_name ?? x.party_category ?? x.name ?? x.label
          }))
          .filter((x) => x.id != null && x.name);

        return { success: true, data: categories };
      }

      throw new Error(response.data.message || 'Failed to fetch party categories');
    } catch (error) {
      console.error('Get party categories error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch party categories'
      };
    }
  }

  /**
   * Get company categories (for Party Category = Company form)
   * GET /api/v1/company-categories
   */
  async getCompanyCategories() {
    try {
      const response = await api.get('/api/v1/company-categories');

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const items = raw
          .filter((x) => x.is_active !== 0 && x.is_active !== false)
          .map((x) => ({
            id: x.CompanyCategoryID ?? x.companyCategoryID ?? x.id ?? x.value,
            name: x.category_name ?? x.company_category ?? x.name ?? x.label
          }))
          .filter((x) => x.id != null && x.name);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch company categories');
    } catch (error) {
      console.error('Get company categories error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch company categories'
      };
    }
  }

  /**
   * Get GST types
   * GET /api/v1/gst-types
   */
  async getGstTypes() {
    try {
      const response = await api.get('/api/v1/gst-types');

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const items = raw
          .filter((x) => x.is_active !== 0 && x.is_active !== false)
          .map((x) => ({
            id: x.GstTypeID ?? x.gstTypeID ?? x.id ?? x.value,
            name: x.gst_type ?? x.type_name ?? x.name ?? x.label
          }))
          .filter((x) => x.id != null && x.name);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch GST types');
    } catch (error) {
      console.error('Get GST types error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch GST types'
      };
    }
  }

  /**
   * Get MSME types
   * GET /api/v1/msme-types
   */
  async getMsmeTypes() {
    try {
      const response = await api.get('/api/v1/msme-types');

      if (response.data.status === 'success') {
        const raw = Array.isArray(response.data.data) ? response.data.data : [];
        const items = raw
          .filter((x) => x.is_active !== 0 && x.is_active !== false)
          .map((x) => ({
            id: x.MsmeTypeID ?? x.msmeTypeID ?? x.id ?? x.value,
            name: x.msme_type ?? x.type_name ?? x.name ?? x.label
          }))
          .filter((x) => x.id != null && x.name);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch MSME types');
    } catch (error) {
      console.error('Get MSME types error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch MSME types'
      };
    }
  }

  /**
   * Countries dropdown
   * GET /api/v1/countries?dropdown=true&search=...
   * Response when dropdown=true: { label, value, country_code? }
   */
  async getCountries(params = {}) {
    try {
      const response = await api.get('/api/v1/countries', {
        params: { dropdown: true, ...params }
      });

      if (response.data.status === 'success') {
        const raw = this.unwrapDropdownList(response.data);
        const items = raw.map((x) => this.toDropdownItem(x, 'country')).filter(Boolean);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch countries');
    } catch (error) {
      console.error('Get countries error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch countries'
      };
    }
  }

  /**
   * States dropdown by country
   * GET /api/v1/states?country_id=...&dropdown=true&search=...
   * Response when dropdown=true: { label, value, state_code?, country_id? }
   */
  async getStates(params = {}) {
    try {
      const response = await api.get('/api/v1/states', {
        params: { dropdown: true, ...params }
      });

      if (response.data.status === 'success') {
        const raw = this.unwrapDropdownList(response.data);
        const items = raw.map((x) => this.toDropdownItem(x, 'state')).filter(Boolean);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch states');
    } catch (error) {
      console.error('Get states error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch states'
      };
    }
  }

  /**
   * Cities dropdown by state
   * GET /api/v1/cities?state_id=...&dropdown=true&search=...
   * Response when dropdown=true: { label, value, city_code?, state_id? }
   */
  async getCities(params = {}) {
    try {
      const response = await api.get('/api/v1/cities', {
        params: { dropdown: true, ...params }
      });

      if (response.data.status === 'success') {
        const raw = this.unwrapDropdownList(response.data);
        const items = raw.map((x) => this.toDropdownItem(x, 'city')).filter(Boolean);

        return { success: true, data: items };
      }

      throw new Error(response.data.message || 'Failed to fetch cities');
    } catch (error) {
      console.error('Get cities error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch cities'
      };
    }
  }

  /**
   * Get addresses for a party
   * GET /api/v1/parties/:partyId/addresses?company_id=...&branch_id=...
   */
  async getPartyAddresses(partyId, params) {
    try {
      const response = await api.get(`/api/v1/parties/${partyId}/addresses`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data || []
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch party addresses');
      }
    } catch (error) {
      console.error('Get party addresses error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to fetch party addresses'
      };
    }
  }

  /**
   * Create party address
   * POST /api/v1/parties/:partyId/addresses
   * Body includes: company_id, branch_id, ...address
   */
  async createPartyAddress(partyId, payload) {
    try {
      const response = await api.post(`/api/v1/parties/${partyId}/addresses`, payload);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to create party address');
      }
    } catch (error) {
      console.error('Create party address error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to create party address'
      };
    }
  }

  /**
   * Update party address
   * PUT /api/v1/party-addresses/:addressId
   * Body includes: company_id, branch_id, ...address
   */
  async updatePartyAddress(addressId, payload) {
    try {
      const response = await api.put(`/api/v1/party-addresses/${addressId}`, payload);

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to update party address');
      }
    } catch (error) {
      console.error('Update party address error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to update party address'
      };
    }
  }

  /**
   * Delete (soft delete) party address
   * DELETE /api/v1/party-addresses/:addressId?company_id=...&branch_id=...
   */
  async deletePartyAddress(addressId, params) {
    try {
      const response = await api.delete(`/api/v1/party-addresses/${addressId}`, { params });

      if (response.data.status === 'success') {
        return {
          success: true,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to delete party address');
      }
    } catch (error) {
      console.error('Delete party address error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to delete party address'
      };
    }
  }

  /**
   * Party CSV upload (bulk upsert)
   * POST /api/v1/parties/upload
   *
   * FormData:
   * - file (required): CSV file
   *
   * IMPORTANT: Do NOT set Content-Type manually; axios/browser will set multipart boundary automatically.
   */
  async uploadPartiesCsv(formData) {
    try {
      const res = await api.post('/api/v1/parties/upload', formData, {
        // api.js sets default Content-Type: application/json.
        // For FormData, we must remove it so axios/browser can set multipart boundary automatically.
        transformRequest: (data, headers) => {
          if (headers) {
            delete headers['Content-Type'];
            delete headers['content-type'];
          }
          return data;
        }
      });
      const p = res.data;
      const ok = p?.status === 'success' || p?.success === true;
      if (!ok) throw new Error(p?.message || 'Failed to upload parties');
      return { success: true, data: p?.data, message: p?.message };
    } catch (error) {
      console.error('Upload parties CSV error:', error);
      throw {
        success: false,
        message: error.message || 'Failed to upload parties'
      };
    }
  }
}

export default new PartyService();



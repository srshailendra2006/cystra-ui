import React, { useEffect, useMemo, useState } from 'react';
import './PartyAddressModal.css';
import partyService from '../../../../../core/services/partyService';

const ADDRESS_TYPES = ['Billing', 'Shipping', 'Registered', 'Office', 'Plant', 'Other'];

const PartyAddressModal = ({ initialValue, onClose, onSave }) => {
  const [error, setError] = useState('');
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [form, setForm] = useState({
    address_id: null,
    address_type: 'Billing',
    address1: '',
    address2: '',
    address3: '',
    city_id: '',
    state_id: '',
    country_id: '',
    pincode: '',
    is_default: false
  });

  const selectedCountryId = useMemo(() => (form.country_id ? Number(form.country_id) : null), [form.country_id]);
  const selectedStateId = useMemo(() => (form.state_id ? Number(form.state_id) : null), [form.state_id]);

  useEffect(() => {
    if (initialValue) {
      setForm({
        address_id: initialValue.address_id ?? initialValue.AddressID ?? initialValue.id ?? null,
        address_type: initialValue.address_type ?? initialValue.AddressType ?? 'Billing',
        address1: initialValue.address1 ?? initialValue.Address1 ?? '',
        address2: initialValue.address2 ?? initialValue.Address2 ?? '',
        address3: initialValue.address3 ?? initialValue.Address3 ?? '',
        city_id: initialValue.city_id ?? initialValue.CityID ?? '',
        state_id: initialValue.state_id ?? initialValue.StateID ?? '',
        country_id: initialValue.country_id ?? initialValue.CountryID ?? '',
        pincode: initialValue.pincode ?? initialValue.pin_code ?? initialValue.PinCode ?? '',
        is_default: !!(initialValue.is_default ?? initialValue.IsDefault),
      });
    }
  }, [initialValue]);

  // Load countries once
  useEffect(() => {
    const loadCountries = async () => {
      setLoadingCountries(true);
      try {
        const res = await partyService.getCountries();
        const list = res?.data || [];
        setCountries(list);

        // Default to India (for new address only)
        if (!initialValue && !form.country_id) {
          const india =
            list.find((c) => String(c.country_code || '').toUpperCase() === 'IN') ||
            list.find((c) => String(c.label || '').toLowerCase() === 'india');
          if (india?.value != null) {
            setForm((p) => ({ ...p, country_id: String(india.value) }));
          }
        }
      } catch (e) {
        setError(e.message || 'Failed to load countries');
      } finally {
        setLoadingCountries(false);
      }
    };

    loadCountries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load states when country changes
  useEffect(() => {
    const loadStates = async () => {
      if (!selectedCountryId) {
        setStates([]);
        return;
      }
      setLoadingStates(true);
      try {
        const res = await partyService.getStates({ country_id: selectedCountryId });
        setStates(res?.data || []);
      } catch (e) {
        setError(e.message || 'Failed to load states');
      } finally {
        setLoadingStates(false);
      }
    };

    loadStates();
  }, [selectedCountryId]);

  // Load cities when state changes
  useEffect(() => {
    const loadCities = async () => {
      if (!selectedStateId) {
        setCities([]);
        return;
      }
      setLoadingCities(true);
      try {
        const res = await partyService.getCities({ state_id: selectedStateId });
        setCities(res?.data || []);
      } catch (e) {
        setError(e.message || 'Failed to load cities');
      } finally {
        setLoadingCities(false);
      }
    };

    loadCities();
  }, [selectedStateId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      if (name === 'country_id') {
        return { ...prev, country_id: value, state_id: '', city_id: '' };
      }
      if (name === 'state_id') {
        return { ...prev, state_id: value, city_id: '' };
      }
      return { ...prev, [name]: type === 'checkbox' ? checked : value };
    });
    setError('');
  };

  const validate = () => {
    if (!form.address_type) return 'Address Type is required';
    if (!form.address1.trim()) return 'Address Line 1 is required';
    return '';
  };

  const handleSubmit = () => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    onSave({
      address_id: form.address_id,
      address_type: form.address_type,
      address1: form.address1.trim(),
      address2: form.address2.trim() || null,
      address3: form.address3.trim() || null,
      city_id: form.city_id ? Number(form.city_id) : null,
      state_id: form.state_id ? Number(form.state_id) : null,
      country_id: form.country_id ? Number(form.country_id) : null,
      pincode: form.pincode.trim() || null,
      is_default: !!form.is_default
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content party-address-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{form.address_id ? 'Edit Address' : 'Add Address'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="party-address-error">{error}</div>}

          <div className="party-address-grid">
            <div className="form-group">
              <label>Address Type *</label>
              <select name="address_type" value={form.address_type} onChange={handleChange}>
                {ADDRESS_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Pincode</label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder="e.g., 560001"
              />
            </div>

            <div className="form-group">
              <label>Country</label>
              <select
                name="country_id"
                value={form.country_id}
                onChange={handleChange}
                disabled={loadingCountries}
              >
                <option value="">{loadingCountries ? 'Loading...' : 'Select Country'}</option>
                {countries.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>State</label>
              <select
                name="state_id"
                value={form.state_id}
                onChange={handleChange}
                disabled={!form.country_id || loadingStates}
              >
                <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                {states.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>City</label>
              <select
                name="city_id"
                value={form.city_id}
                onChange={handleChange}
                disabled={!form.state_id || loadingCities}
              >
                <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                {cities.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full">
              <label>Address Line 1 *</label>
              <input
                name="address1"
                value={form.address1}
                onChange={handleChange}
                placeholder="Address line 1"
              />
            </div>

            <div className="form-group full">
              <label>Address Line 2</label>
              <input
                name="address2"
                value={form.address2}
                onChange={handleChange}
                placeholder="Address line 2"
              />
            </div>

            <div className="form-group full">
              <label>Address Line 3</label>
              <input
                name="address3"
                value={form.address3}
                onChange={handleChange}
                placeholder="Address line 3"
              />
            </div>

            <div className="form-group">
              <label className="party-address-checkbox">
                <input
                  type="checkbox"
                  name="is_default"
                  checked={!!form.is_default}
                  onChange={handleChange}
                />
                Default
              </label>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-submit" onClick={handleSubmit}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartyAddressModal;



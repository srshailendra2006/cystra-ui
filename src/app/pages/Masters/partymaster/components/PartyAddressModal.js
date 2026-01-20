import React, { useEffect, useMemo, useState } from 'react';
import './PartyAddressModal.css';
import partyService from '../../../../../core/services/partyService';

const ADDRESS_TYPES = ['Billing', 'Shipping', 'Registered', 'Office', 'Plant', 'Other'];

const PartyAddressModal = ({ initialValue, onClose, onSave }) => {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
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

  // Searchable dropdown UI state
  const [countryQuery, setCountryQuery] = useState('');
  const [stateQuery, setStateQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [countryOpen, setCountryOpen] = useState(false);
  const [stateOpen, setStateOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [countryActiveIndex, setCountryActiveIndex] = useState(-1);
  const [stateActiveIndex, setStateActiveIndex] = useState(-1);
  const [cityActiveIndex, setCityActiveIndex] = useState(-1);

  const selectedCountryId = useMemo(() => (form.country_id ? Number(form.country_id) : null), [form.country_id]);
  const selectedStateId = useMemo(() => (form.state_id ? Number(form.state_id) : null), [form.state_id]);
  const selectedCountry = useMemo(
    () => countries.find((c) => String(c.value) === String(form.country_id)),
    [countries, form.country_id]
  );
  const selectedState = useMemo(
    () => states.find((s) => String(s.value) === String(form.state_id)),
    [states, form.state_id]
  );
  const selectedCity = useMemo(
    () => cities.find((c) => String(c.value) === String(form.city_id)),
    [cities, form.city_id]
  );

  const debounce = (fn, ms) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  };

  const fetchCountries = async (search) => {
    setLoadingCountries(true);
    try {
      const res = await partyService.getCountries(search ? { search } : {});
      setCountries(res?.data || []);
      return res?.data || [];
    } catch (e) {
      setError(e.message || 'Failed to load countries');
      return [];
    } finally {
      setLoadingCountries(false);
    }
  };

  const fetchStates = async (countryId, search) => {
    if (!countryId) return [];
    setLoadingStates(true);
    try {
      const res = await partyService.getStates({
        country_id: countryId,
        ...(search ? { search } : {})
      });
      setStates(res?.data || []);
      return res?.data || [];
    } catch (e) {
      setError(e.message || 'Failed to load states');
      return [];
    } finally {
      setLoadingStates(false);
    }
  };

  const fetchCities = async (stateId, search) => {
    if (!stateId) return [];
    setLoadingCities(true);
    try {
      const res = await partyService.getCities({
        state_id: stateId,
        ...(search ? { search } : {})
      });
      setCities(res?.data || []);
      return res?.data || [];
    } catch (e) {
      setError(e.message || 'Failed to load cities');
      return [];
    } finally {
      setLoadingCities(false);
    }
  };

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

  // Reset active highlight when list contents change/open state changes
  useEffect(() => {
    if (!countryOpen) setCountryActiveIndex(-1);
    else setCountryActiveIndex((i) => (countries.length ? Math.min(Math.max(i, 0), countries.length - 1) : -1));
  }, [countryOpen, countries.length]);

  useEffect(() => {
    if (!stateOpen) setStateActiveIndex(-1);
    else setStateActiveIndex((i) => (states.length ? Math.min(Math.max(i, 0), states.length - 1) : -1));
  }, [stateOpen, states.length]);

  useEffect(() => {
    if (!cityOpen) setCityActiveIndex(-1);
    else setCityActiveIndex((i) => (cities.length ? Math.min(Math.max(i, 0), cities.length - 1) : -1));
  }, [cityOpen, cities.length]);

  // Load countries once
  useEffect(() => {
    const loadCountries = async () => {
      // Fetch minimal for default India quickly, then user can search for others
      const list = await fetchCountries('ind');

      // Default to India (for new address only)
      if (!initialValue && !form.country_id) {
        const india =
          list.find((c) => String(c.country_code || '').toUpperCase() === 'IN') ||
          list.find((c) => String(c.label || '').toLowerCase() === 'india');
        if (india?.value != null) {
          setForm((p) => ({ ...p, country_id: String(india.value) }));
          setCountryQuery(india.label || 'India');
        }
      }

      // If editing and country already set, ensure we have a label in input
      if (initialValue?.country_id && !countryQuery) {
        const found = list.find((c) => String(c.value) === String(initialValue.country_id));
        if (found) setCountryQuery(found.label);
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
        setStateQuery('');
        setCityQuery('');
        return;
      }
      const list = await fetchStates(selectedCountryId, '');

      // If editing, set label from fetched list
      if (initialValue?.state_id && String(initialValue.state_id) === String(selectedStateId)) {
        const found = list.find((s) => String(s.value) === String(initialValue.state_id));
        if (found) setStateQuery(found.label);
      }
    };

    loadStates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountryId]);

  // Load cities when state changes
  useEffect(() => {
    const loadCities = async () => {
      if (!selectedStateId) {
        setCities([]);
        setCityQuery('');
        return;
      }
      const list = await fetchCities(selectedStateId, '');

      // If editing, set label from fetched list
      if (initialValue?.city_id && String(initialValue.city_id) === String(form.city_id)) {
        const found = list.find((c) => String(c.value) === String(initialValue.city_id));
        if (found) setCityQuery(found.label);
      }
    };

    loadCities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const debouncedCountrySearch = useMemo(
    () =>
      debounce(async (q) => {
        await fetchCountries(q);
      }, 250),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const debouncedStateSearch = useMemo(
    () =>
      debounce(async (q) => {
        if (!selectedCountryId) return;
        await fetchStates(selectedCountryId, q);
      }, 250),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedCountryId]
  );

  const debouncedCitySearch = useMemo(
    () =>
      debounce(async (q) => {
        if (!selectedStateId) return;
        await fetchCities(selectedStateId, q);
      }, 250),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedStateId]
  );

  const pickCountry = (c) => {
    setForm((p) => ({ ...p, country_id: String(c.value), state_id: '', city_id: '' }));
    setCountryQuery(c.label);
    setStateQuery('');
    setCityQuery('');
    setCountryOpen(false);
    setStateOpen(false);
    setCityOpen(false);
    setStates([]);
    setCities([]);
  };

  const pickState = (s) => {
    setForm((p) => ({ ...p, state_id: String(s.value), city_id: '' }));
    setStateQuery(s.label);
    setCityQuery('');
    setStateOpen(false);
    setCityOpen(false);
    setCities([]);
  };

  const pickCity = (c) => {
    setForm((p) => ({ ...p, city_id: String(c.value) }));
    setCityQuery(c.label);
    setCityOpen(false);
  };

  const onCountryKeyDown = (e) => {
    if (!countryOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setCountryOpen(true);
      setCountryActiveIndex(0);
      return;
    }
    if (!countryOpen) return;

    if (e.key === 'Escape') {
      setCountryOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCountryActiveIndex((i) => Math.min(i + 1, Math.max(countries.length - 1, 0)));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCountryActiveIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const item = countries[countryActiveIndex] || countries[0];
      if (item) pickCountry(item);
    }
  };

  const onStateKeyDown = (e) => {
    if (!selectedCountryId) return;
    if (!stateOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setStateOpen(true);
      setStateActiveIndex(0);
      return;
    }
    if (!stateOpen) return;

    if (e.key === 'Escape') {
      setStateOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setStateActiveIndex((i) => Math.min(i + 1, Math.max(states.length - 1, 0)));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setStateActiveIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const item = states[stateActiveIndex] || states[0];
      if (item) pickState(item);
    }
  };

  const onCityKeyDown = (e) => {
    if (!selectedStateId) return;
    if (!cityOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setCityOpen(true);
      setCityActiveIndex(0);
      return;
    }
    if (!cityOpen) return;

    if (e.key === 'Escape') {
      setCityOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCityActiveIndex((i) => Math.min(i + 1, Math.max(cities.length - 1, 0)));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCityActiveIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const item = cities[cityActiveIndex] || cities[0];
      if (item) pickCity(item);
    }
  };

  const validate = () => {
    if (!form.address_type) return 'Address Type is required';
    if (!form.address1.trim()) return 'Address Line 1 is required';
    return '';
  };

  const handleSubmit = async () => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    try {
      setSaving(true);
      setError('');
      const ok = await Promise.resolve(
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
        })
      );
      if (ok === false) return;
      onClose();
    } catch (e) {
      setError(e?.message || 'Failed to save address');
    } finally {
      setSaving(false);
    }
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
              <div className="combo">
                <input
                  value={countryQuery}
                  onChange={(e) => {
                    setCountryQuery(e.target.value);
                    setCountryOpen(true);
                    setCountryActiveIndex(0);
                    debouncedCountrySearch(e.target.value);
                  }}
                  onFocus={async () => {
                    setCountryOpen(true);
                    setCountryActiveIndex(0);
                    if (!countries.length) await fetchCountries('ind');
                  }}
                  onBlur={() => setTimeout(() => setCountryOpen(false), 150)}
                  onKeyDown={onCountryKeyDown}
                  placeholder="Type to search country..."
                />
                {!!form.country_id && (
                  <button
                    type="button"
                    className="combo-clear"
                    title="Clear country"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setForm((p) => ({ ...p, country_id: '', state_id: '', city_id: '' }));
                      setCountryQuery('');
                      setStateQuery('');
                      setCityQuery('');
                      setCountryOpen(false);
                      setStateOpen(false);
                      setCityOpen(false);
                      setStates([]);
                      setCities([]);
                    }}
                  >
                    ×
                  </button>
                )}
                <span className="combo-chevron">▾</span>
                {countryOpen && (
                  <div className="combo-list">
                    {loadingCountries ? (
                      <div className="combo-empty">Loading...</div>
                    ) : countries.length === 0 ? (
                      <div className="combo-empty">No results</div>
                    ) : (
                      countries.map((c) => (
                        <div
                          key={c.value}
                          className={`combo-item ${countries[countryActiveIndex]?.value === c.value ? 'active' : ''}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            pickCountry(c);
                          }}
                        >
                          <span>{c.label}</span>
                          {c.country_code ? <span className="combo-code">{c.country_code}</span> : null}
                        </div>
                      ))
                    )}
                  </div>
                )}
                {selectedCountry?.country_code ? (
                  <div className="combo-selected-code">Code: {selectedCountry.country_code}</div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>State</label>
              <div className="combo">
                <input
                  value={stateQuery}
                  onChange={(e) => {
                    setStateQuery(e.target.value);
                    setStateOpen(true);
                    setStateActiveIndex(0);
                    debouncedStateSearch(e.target.value);
                  }}
                  onFocus={async () => {
                    if (!selectedCountryId) return;
                    setStateOpen(true);
                    setStateActiveIndex(0);
                    if (!states.length) await fetchStates(selectedCountryId, '');
                  }}
                  onBlur={() => setTimeout(() => setStateOpen(false), 150)}
                  onKeyDown={onStateKeyDown}
                  placeholder={selectedCountryId ? 'Type to search state...' : 'Select country first'}
                  disabled={!selectedCountryId}
                />
                {!!form.state_id && (
                  <button
                    type="button"
                    className="combo-clear"
                    title="Clear state"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setForm((p) => ({ ...p, state_id: '', city_id: '' }));
                      setStateQuery('');
                      setCityQuery('');
                      setStateOpen(false);
                      setCityOpen(false);
                      setCities([]);
                    }}
                  >
                    ×
                  </button>
                )}
                <span className="combo-chevron">▾</span>
                {stateOpen && selectedCountryId && (
                  <div className="combo-list">
                    {loadingStates ? (
                      <div className="combo-empty">Loading...</div>
                    ) : states.length === 0 ? (
                      <div className="combo-empty">No results</div>
                    ) : (
                      states.map((s) => (
                        <div
                          key={s.value}
                          className={`combo-item ${states[stateActiveIndex]?.value === s.value ? 'active' : ''}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            pickState(s);
                          }}
                        >
                          <span>{s.label}</span>
                          {s.state_code ? <span className="combo-code">{s.state_code}</span> : null}
                        </div>
                      ))
                    )}
                  </div>
                )}
                {selectedState?.state_code ? (
                  <div className="combo-selected-code">Code: {selectedState.state_code}</div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>City</label>
              <div className="combo">
                <input
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setCityOpen(true);
                    setCityActiveIndex(0);
                    debouncedCitySearch(e.target.value);
                  }}
                  onFocus={async () => {
                    if (!selectedStateId) return;
                    setCityOpen(true);
                    setCityActiveIndex(0);
                    if (!cities.length) await fetchCities(selectedStateId, '');
                  }}
                  onBlur={() => setTimeout(() => setCityOpen(false), 150)}
                  onKeyDown={onCityKeyDown}
                  placeholder={selectedStateId ? 'Type to search city...' : 'Select state first'}
                  disabled={!selectedStateId}
                />
                {!!form.city_id && (
                  <button
                    type="button"
                    className="combo-clear"
                    title="Clear city"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setForm((p) => ({ ...p, city_id: '' }));
                      setCityQuery('');
                      setCityOpen(false);
                    }}
                  >
                    ×
                  </button>
                )}
                <span className="combo-chevron">▾</span>
                {cityOpen && selectedStateId && (
                  <div className="combo-list">
                    {loadingCities ? (
                      <div className="combo-empty">Loading...</div>
                    ) : cities.length === 0 ? (
                      <div className="combo-empty">No results</div>
                    ) : (
                      cities.map((c) => (
                        <div
                          key={c.value}
                          className={`combo-item ${cities[cityActiveIndex]?.value === c.value ? 'active' : ''}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            pickCity(c);
                          }}
                        >
                          <span>{c.label}</span>
                          {c.city_code ? <span className="combo-code">{c.city_code}</span> : null}
                        </div>
                      ))
                    )}
                  </div>
                )}
                {selectedCity?.city_code ? (
                  <div className="combo-selected-code">Code: {selectedCity.city_code}</div>
                ) : null}
              </div>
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
          <button type="button" className="btn-submit" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartyAddressModal;



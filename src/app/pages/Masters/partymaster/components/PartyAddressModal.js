import React, { useEffect, useState } from 'react';
import './PartyAddressModal.css';

const ADDRESS_TYPES = ['Billing', 'Shipping', 'Registered', 'Office', 'Plant', 'Other'];

const PartyAddressModal = ({ initialValue, onClose, onSave }) => {
  const [error, setError] = useState('');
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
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
              <label>City ID</label>
              <input name="city_id" value={form.city_id} onChange={handleChange} placeholder="e.g., 12" />
            </div>

            <div className="form-group">
              <label>State ID</label>
              <input
                name="state_id"
                value={form.state_id}
                onChange={handleChange}
                placeholder="e.g., 5"
              />
            </div>

            <div className="form-group">
              <label>Country ID</label>
              <input
                name="country_id"
                value={form.country_id}
                onChange={handleChange}
                placeholder="e.g., 1"
              />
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



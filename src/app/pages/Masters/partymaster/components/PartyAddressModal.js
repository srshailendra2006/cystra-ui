import React, { useEffect, useState } from 'react';
import './PartyAddressModal.css';

const ADDRESS_TYPES = ['Billing', 'Shipping', 'Office', 'Plant', 'Other'];

const PartyAddressModal = ({ initialValue, onClose, onSave }) => {
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    address_id: null,
    address_type: 'Billing',
    address1: '',
    address2: '',
    address3: '',
    pin_code: '',
    is_default: false,
    is_active: true
  });

  useEffect(() => {
    if (initialValue) {
      setForm({
        address_id: initialValue.address_id ?? initialValue.AddressID ?? initialValue.id ?? null,
        address_type: initialValue.address_type ?? initialValue.AddressType ?? 'Billing',
        address1: initialValue.address1 ?? initialValue.Address1 ?? '',
        address2: initialValue.address2 ?? initialValue.Address2 ?? '',
        address3: initialValue.address3 ?? initialValue.Address3 ?? '',
        pin_code: initialValue.pin_code ?? initialValue.PinCode ?? '',
        is_default: !!(initialValue.is_default ?? initialValue.IsDefault),
        is_active:
          initialValue.is_active === undefined
            ? true
            : !!(initialValue.is_active ?? initialValue.IsActive)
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
      pin_code: form.pin_code.trim() || null,
      is_default: !!form.is_default,
      is_active: !!form.is_active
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
              <label>Pin Code</label>
              <input
                name="pin_code"
                value={form.pin_code}
                onChange={handleChange}
                placeholder="e.g., 560001"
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

            <div className="form-group">
              <label className="party-address-checkbox">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={!!form.is_active}
                  onChange={handleChange}
                />
                Active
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



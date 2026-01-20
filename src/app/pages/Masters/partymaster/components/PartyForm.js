import React, { useEffect, useState } from 'react';
import './PartyForm.css';
import PartyAddressModal from './PartyAddressModal';

const INITIAL_FORM_DATA = {
  party_code: '',
  party_name: '',
  party_type_id: '',
  party_category_id: '',
  contact_person: '',
  phone: '',
  email: '',
  // Individual fields
  pan_no: '',
  aadhar_no: '',
  // Company fields
  company_category_id: '',
  gst_type_id: '',
  gstn: '',
  cin_no: '',
  msme_no: '',
  msme_type_id: '',
  udyam_no: '',
  address: '',
  is_active: true
};

const PartyForm = ({
  onSubmit,
  selectedParty,
  onClearSelection,
  resetSeq,
  onClose,
  partyTypes = [],
  partyCategories = [],
  companyCategories = [],
  gstTypes = [],
  msmeTypes = [],
  addresses = [],
  onAddressesChange,
  onPersistAddress,
  onPersistDeleteAddress
}) => {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);


  const [errors, setErrors] = useState({});

  // After successful save, parent bumps resetSeq to force form to default state.
  useEffect(() => {
    if (resetSeq === undefined || resetSeq === null) return;
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setShowAddressModal(false);
    setEditingAddress(null);
  }, [resetSeq]);

  // Keep this AFTER resetSeq effect so the initial mount reset does not overwrite edit-prefill.
  useEffect(() => {
    if (selectedParty) {
      setFormData({
        party_code: selectedParty.party_code || '',
        party_name: selectedParty.party_name || '',
        party_type_id: selectedParty.party_type_id ?? '',
        party_category_id: selectedParty.party_category_id ?? '',
        contact_person: selectedParty.contact_person || '',
        phone: selectedParty.phone || '',
        email: selectedParty.email || '',
        pan_no: selectedParty.pan_no || '',
        aadhar_no: selectedParty.aadhar_no || '',
        company_category_id: selectedParty.company_category_id ?? '',
        gst_type_id: selectedParty.gst_type_id ?? '',
        gstn: selectedParty.gstn || '',
        cin_no: selectedParty.cin_no || '',
        msme_no: selectedParty.msme_no || '',
        msme_type_id: selectedParty.msme_type_id ?? '',
        udyam_no: selectedParty.udyam_no || '',
        address: selectedParty.address || '',
        is_active: selectedParty.is_active ?? true
      });
    }
  }, [selectedParty]);

  const selectedCategoryName = (
    partyCategories.find((c) => String(c.id) === String(formData.party_category_id))?.name || ''
  )
    .trim()
    .toLowerCase();

  const isIndividual = selectedCategoryName === 'individual';
  const isCompany = selectedCategoryName === 'company';

  // When category changes, clear irrelevant fields to avoid submitting wrong data.
  useEffect(() => {
    setFormData((prev) => {
      if (isIndividual) {
        return {
          ...prev,
          company_category_id: '',
          gst_type_id: '',
          gstn: '',
          cin_no: '',
          msme_no: '',
          msme_type_id: '',
          udyam_no: ''
        };
      }
      if (isCompany) {
        return {
          ...prev,
          aadhar_no: ''
        };
      }
      return prev;
    });
  }, [isIndividual, isCompany]);

  // Default values when master data arrives (only when empty)
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      // IDs are optional; keep empty unless you want to default-select first.
      party_type_id: prev.party_type_id ?? '',
      party_category_id: prev.party_category_id ?? ''
    }));
  }, [partyTypes, partyCategories]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.party_code) newErrors.party_code = 'Party code is required';
    if (!formData.party_name) newErrors.party_name = 'Party name is required';
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData, { addresses });
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    onClearSelection && onClearSelection();
  };

  const handleAddAddress = () => {
    setEditingAddress(null);
    setShowAddressModal(true);
  };

  const handleEditAddress = (addr) => {
    setEditingAddress(addr);
    setShowAddressModal(true);
  };

  const handleDeleteAddress = async (addr) => {
    // If editing an existing party, delete immediately (persist) so reload shows correct DB state.
    if (selectedParty?.id && addr?.address_id && typeof onPersistDeleteAddress === 'function') {
      try {
        await onPersistDeleteAddress(addr);
      } catch (e) {
        alert(e?.message || 'Failed to delete address');
      }
      return;
    }

    if (!onAddressesChange) return;
    onAddressesChange((prev) => {
      const list = prev || [];
      // Draft (no id) => remove, Existing => mark deleted (soft delete on save)
      if (!addr.address_id) return list.filter((a) => a !== addr);
      return list.map((a) => (a === addr ? { ...a, _deleted: true } : a));
    });
  };

  const handleSaveAddress = async (addr) => {
    // If editing an existing party, persist immediately so reload shows correct DB state.
    if (selectedParty?.id && typeof onPersistAddress === 'function') {
      await onPersistAddress(addr);
      return true;
    }

    // Otherwise (new party not yet saved) keep draft locally; it will be persisted on Add Party/Update Party.
    if (!onAddressesChange) return true;

    onAddressesChange((prev) => {
      // ensure single default
      const next = (prev || []).map((a) => ({ ...a }));
      if (addr.is_default) {
        next.forEach((a) => {
          a.is_default = false;
        });
      }

      if (addr.address_id) {
        // update existing in list
        const idx = next.findIndex((a) => String(a.address_id) === String(addr.address_id));
        if (idx >= 0) {
          next[idx] = { ...next[idx], ...addr, _deleted: false };
          return next;
        }
      }

      // update draft being edited (by temp key) or add new
      if (editingAddress && !editingAddress.address_id) {
        const idx = next.findIndex((a) => a._tempId && a._tempId === editingAddress._tempId);
        if (idx >= 0) {
          next[idx] = { ...next[idx], ...addr, _deleted: false };
          return next;
        }
      }

      return [
        ...next,
        {
          ...addr,
          address_id: addr.address_id ?? null,
          _tempId: `tmp_${Date.now()}_${Math.random().toString(16).slice(2)}`
        }
      ];
    });

    return true;
  };

  return (
    <div className="party-form-card">
      <div className="form-header">
        <div className="form-header-row">
          <h3>{selectedParty ? 'Edit Party' : 'Add New Party'}</h3>
          {onClose ? (
            <button type="button" className="form-header-btn" onClick={onClose} title="Close">
              ✕
            </button>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="party-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="party_code">
              Party Code <span className="required">*</span>
            </label>
            <input
              type="text"
              id="party_code"
              name="party_code"
              className={`form-control ${errors.party_code ? 'error' : ''}`}
              value={formData.party_code}
              onChange={handleChange}
              placeholder="e.g., PRT-001"
            />
            {errors.party_code && <span className="error-message">{errors.party_code}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="party_type">Party Type</label>
            <select
              id="party_type"
              name="party_type_id"
              className="form-control"
              value={formData.party_type_id}
              onChange={handleChange}
            >
              <option value="">Select Type</option>
              {partyTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="party_category">Party Category</label>
          <select
            id="party_category"
            name="party_category_id"
            className="form-control"
            value={formData.party_category_id}
            onChange={handleChange}
          >
            <option value="">Select Category</option>
            {partyCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Individual dynamic fields */}
        {isIndividual && (
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pan_no">PAN No</label>
              <input
                type="text"
                id="pan_no"
                name="pan_no"
                className="form-control"
                value={formData.pan_no}
                onChange={handleChange}
                placeholder="Enter PAN number"
              />
            </div>
            <div className="form-group">
              <label htmlFor="aadhar_no">Aadhar No</label>
              <input
                type="text"
                id="aadhar_no"
                name="aadhar_no"
                className="form-control"
                value={formData.aadhar_no}
                onChange={handleChange}
                placeholder="Enter Aadhar number"
              />
            </div>
          </div>
        )}

        {/* Company dynamic fields */}
        {isCompany && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="company_category_id">Company Category</label>
                <select
                  id="company_category_id"
                  name="company_category_id"
                  className="form-control"
                  value={formData.company_category_id}
                  onChange={handleChange}
                >
                  <option value="">Select Company Category</option>
                  {companyCategories.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="gst_type_id">GST Type</label>
                <select
                  id="gst_type_id"
                  name="gst_type_id"
                  className="form-control"
                  value={formData.gst_type_id}
                  onChange={handleChange}
                >
                  <option value="">Select GST Type</option>
                  {gstTypes.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="gstn">GSTN</label>
                <input
                  type="text"
                  id="gstn"
                  name="gstn"
                  className="form-control"
                  value={formData.gstn}
                  onChange={handleChange}
                  placeholder="Enter GSTN"
                />
              </div>
              <div className="form-group">
                <label htmlFor="pan_no_company">PAN No</label>
                <input
                  type="text"
                  id="pan_no_company"
                  name="pan_no"
                  className="form-control"
                  value={formData.pan_no}
                  onChange={handleChange}
                  placeholder="Enter PAN number"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cin_no">CIN No</label>
                <input
                  type="text"
                  id="cin_no"
                  name="cin_no"
                  className="form-control"
                  value={formData.cin_no}
                  onChange={handleChange}
                  placeholder="Enter CIN number"
                />
              </div>
              <div className="form-group">
                <label htmlFor="msme_no">MSME No</label>
                <input
                  type="text"
                  id="msme_no"
                  name="msme_no"
                  className="form-control"
                  value={formData.msme_no}
                  onChange={handleChange}
                  placeholder="Enter MSME number"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="msme_type_id">MSME Type</label>
                <select
                  id="msme_type_id"
                  name="msme_type_id"
                  className="form-control"
                  value={formData.msme_type_id}
                  onChange={handleChange}
                >
                  <option value="">Select MSME Type</option>
                  {msmeTypes.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="udyam_no">UDYAM No</label>
                <input
                  type="text"
                  id="udyam_no"
                  name="udyam_no"
                  className="form-control"
                  value={formData.udyam_no}
                  onChange={handleChange}
                  placeholder="Enter UDYAM number"
                />
              </div>
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="party_name">
            Party Name <span className="required">*</span>
          </label>
          <input
            type="text"
            id="party_name"
            name="party_name"
            className={`form-control ${errors.party_name ? 'error' : ''}`}
            value={formData.party_name}
            onChange={handleChange}
            placeholder="Enter party name"
          />
          {errors.party_name && <span className="error-message">{errors.party_name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="contact_person">Contact Person</label>
          <input
            type="text"
            id="contact_person"
            name="contact_person"
            className="form-control"
            value={formData.contact_person}
            onChange={handleChange}
            placeholder="Enter contact person"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone"
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="is_active"
                checked={!!formData.is_active}
                onChange={handleChange}
              />
              Active
            </label>
          </div>
        </div>

       {/* 
<div className="form-group">
  <label htmlFor="address">Address</label>
  <textarea
    id="address"
    name="address"
    className="form-control"
    value={formData.address}
    onChange={handleChange}
    placeholder="Enter address"
    rows={3}
  />
</div>
*/}
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Reset
          </button>
          <button type="submit" className="btn-primary">
            {selectedParty ? 'Update Party' : 'Add Party'}
          </button>
        </div>

        <div className="addresses-section">
          <div className="addresses-header">
            <div className="addresses-title">Addresses</div>
            <button type="button" className="btn-small" onClick={handleAddAddress}>
              + Add Address
            </button>
          </div>

          <div className="addresses-table-wrap">
            <table className="addresses-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Address</th>
                  <th>Pincode</th>
                  <th className="addresses-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!addresses || addresses.filter((a) => !a._deleted).length === 0) ? (
                  <tr>
                    <td colSpan={4} style={{ color: '#7f8c8d' }}>
                      No addresses added.
                    </td>
                  </tr>
                ) : (
                  addresses
                    .filter((a) => !a._deleted)
                    .map((a, idx) => (
                      <tr
                        key={a.address_id ?? a._tempId ?? idx}
                        className={a.is_default ? 'address-row-default' : undefined}
                        title={a.is_default ? 'Default address' : undefined}
                      >
                        <td>{a.address_type}</td>
                        <td>{[a.address1, a.address2, a.address3].filter(Boolean).join(', ')}</td>
                        <td>{a.pincode || a.pin_code || '-'}</td>
                        <td className="addresses-actions">
                          <button
                            type="button"
                            className="btn-action-icon"
                            title="Edit"
                            onClick={() => handleEditAddress(a)}
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="btn-action-icon danger"
                            title="Delete"
                            onClick={() => handleDeleteAddress(a)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </form>

      {showAddressModal && (
        <PartyAddressModal
          initialValue={editingAddress}
          onClose={() => {
            setShowAddressModal(false);
            setEditingAddress(null);
          }}
          onSave={handleSaveAddress}
        />
      )}
    </div>
  );
};

export default PartyForm;



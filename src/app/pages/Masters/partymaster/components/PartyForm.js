import React, { useEffect, useState } from 'react';
import './PartyForm.css';

const PartyForm = ({
  onSubmit,
  selectedParty,
  onClearSelection,
  partyTypes = [],
  partyCategories = []
}) => {
  const [formData, setFormData] = useState({
    party_code: '',
    party_name: '',
    party_type: '',
    party_category: '',
    contact_person: '',
    phone: '',
    email: '',
    gst_no: '',
    address: '',
    is_active: true
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (selectedParty) {
      setFormData({
        party_code: selectedParty.party_code || '',
        party_name: selectedParty.party_name || '',
        party_type: selectedParty.party_type || '',
        party_category: selectedParty.party_category || '',
        contact_person: selectedParty.contact_person || '',
        phone: selectedParty.phone || '',
        email: selectedParty.email || '',
        gst_no: selectedParty.gst_no || '',
        address: selectedParty.address || '',
        is_active: selectedParty.is_active ?? true
      });
    }
  }, [selectedParty]);

  // Default values when master data arrives (only when empty)
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      party_type: prev.party_type || partyTypes?.[0]?.name || '',
      party_category: prev.party_category || partyCategories?.[0]?.name || ''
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
    onSubmit(formData);
  };

  const handleReset = () => {
    setFormData({
      party_code: '',
      party_name: '',
      party_type: partyTypes?.[0]?.name || '',
      party_category: partyCategories?.[0]?.name || '',
      contact_person: '',
      phone: '',
      email: '',
      gst_no: '',
      address: '',
      is_active: true
    });
    setErrors({});
    onClearSelection && onClearSelection();
  };

  return (
    <div className="party-form-card">
      <div className="form-header">
        <h3>{selectedParty ? 'Edit Party' : 'Add New Party'}</h3>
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
              name="party_type"
              className="form-control"
              value={formData.party_type}
              onChange={handleChange}
            >
              {partyTypes.length === 0 ? (
                <option value="">Loading...</option>
              ) : (
                partyTypes.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="party_category">Party Category</label>
          <select
            id="party_category"
            name="party_category"
            className="form-control"
            value={formData.party_category}
            onChange={handleChange}
          >
            {partyCategories.length === 0 ? (
              <option value="">Loading...</option>
            ) : (
              partyCategories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))
            )}
          </select>
        </div>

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
          <div className="form-group">
            <label htmlFor="gst_no">GST No</label>
            <input
              type="text"
              id="gst_no"
              name="gst_no"
              className="form-control"
              value={formData.gst_no}
              onChange={handleChange}
              placeholder="Enter GST number"
            />
          </div>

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

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Reset
          </button>
          <button type="submit" className="btn-primary">
            {selectedParty ? 'Update Party' : 'Add Party'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PartyForm;



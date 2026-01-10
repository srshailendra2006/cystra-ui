import React, { useMemo, useState, useEffect } from 'react';
import './CylinderForm.css';

const INITIAL_FORM_DATA = {
    cylinder_code: '',
    cylinder_family_code: '',
    serial_number: '',
    manufacture_no: '',
    barcode_number: '',
    challan_no: '',
    cylinder_type: '',
    gas_content: '',
    capacity: '',
    capacity_unit: 'Liters',
    manufacturer: '',
    manufacture_date: '',
    status: 'available',
    owner_type: 'SELF',
    owner_party_id: '',
    current_holder_party_id: '',
    ownership_remarks: ''
};

const CylinderForm = ({ onSubmit, selectedCylinder, onClearSelection, parties = [], resetSeq, onClose }) => {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const [errors, setErrors] = useState({});

  // Helper function to format date for input[type="date"] (YYYY-MM-DD)
  const formatDateForInput = (dateValue) => {
    if (!dateValue) return '';
    
    // Handle ISO date strings (e.g., "2024-01-15T00:00:00.000Z")
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    
    // Format to YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    if (selectedCylinder) {
      // Format date fields for input[type="date"]
      setFormData({
        ...selectedCylinder,
        manufacture_date: formatDateForInput(selectedCylinder.manufacture_date),
        cylinder_family_code: selectedCylinder.cylinder_family_code ?? '',
        gas_content: selectedCylinder.gas_content ?? '',
        manufacture_no: selectedCylinder.manufacture_no ?? '',
        challan_no: selectedCylinder.challan_no ?? '',
        owner_type: selectedCylinder.owner_type ?? 'SELF',
        owner_party_id:
          selectedCylinder.owner_party_id === null || selectedCylinder.owner_party_id === undefined
            ? ''
            : String(selectedCylinder.owner_party_id),
        current_holder_party_id:
          selectedCylinder.current_holder_party_id === null ||
          selectedCylinder.current_holder_party_id === undefined
            ? ''
            : String(selectedCylinder.current_holder_party_id),
        ownership_remarks: selectedCylinder.ownership_remarks ?? ''
      });
    }
  }, [selectedCylinder]);

  // Parent can bump resetSeq after successful save to clear form.
  useEffect(() => {
    if (resetSeq === undefined || resetSeq === null) return;
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
  }, [resetSeq]);

  const ownerIsParty = String(formData.owner_type || '').trim().toUpperCase() === 'PARTY';

  // Enforce rule: if owner_type is SELF, owner_party_id must be cleared (null on payload).
  useEffect(() => {
    if (!ownerIsParty && formData.owner_party_id) {
      setFormData((prev) => ({ ...prev, owner_party_id: '' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerIsParty]);

  const partyOptions = useMemo(() => {
    const list = Array.isArray(parties) ? parties : [];
    return list
      .map((p) => ({
        id: p.id ?? p.party_id ?? p.PartyID ?? p.PartyId,
        label: `${p.party_code ?? p.cust_code ?? ''} - ${p.party_name ?? p.cust_name ?? ''}`.trim()
      }))
      .filter((x) => x.id != null && x.label && x.label !== '-')
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [parties]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.cylinder_code) {
      newErrors.cylinder_code = 'Cylinder code is required';
    }
    
    if (!formData.cylinder_family_code) {
      newErrors.cylinder_family_code = 'Cylinder family code is required';
    }
    
    if (!formData.barcode_number) {
      newErrors.barcode_number = 'Barcode number is required';
    }
    
    if (!formData.cylinder_type) {
      newErrors.cylinder_type = 'Cylinder type is required';
    }
    
    if (!formData.capacity) {
      newErrors.capacity = 'Capacity is required';
    }

    if (!formData.owner_type) {
      newErrors.owner_type = 'Owner type is required';
    }

    if (ownerIsParty && !formData.owner_party_id) {
      newErrors.owner_party_id = 'Owner is required when Owner Type is Party';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    if (onClearSelection) {
      onClearSelection();
    }
  };

  return (
    <div className="cylinder-form-card">
      <div className="form-header">
        <div className="form-header-row">
          <h3>{selectedCylinder ? 'Edit Cylinder' : 'Add New Cylinder'}</h3>
          {onClose ? (
            <button type="button" className="form-header-btn" onClick={onClose} title="Close">
              ✕
            </button>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="cylinder-form">
        <div className="form-group">
          <label htmlFor="cylinder_code">
            Cylinder Code <span className="required">*</span>
          </label>
          <input
            type="text"
            id="cylinder_code"
            name="cylinder_code"
            className={`form-control ${errors.cylinder_code ? 'error' : ''}`}
            value={formData.cylinder_code}
            onChange={handleChange}
            placeholder="e.g., CYL-001"
          />
          {errors.cylinder_code && (
            <span className="error-message">{errors.cylinder_code}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="cylinder_family_code">
            Cylinder Family Code <span className="required">*</span>
          </label>
          <input
            type="text"
            id="cylinder_family_code"
            name="cylinder_family_code"
            className={`form-control ${errors.cylinder_family_code ? 'error' : ''}`}
            value={formData.cylinder_family_code}
            onChange={handleChange}
            placeholder="e.g., FAM-001"
          />
          {errors.cylinder_family_code && (
            <span className="error-message">{errors.cylinder_family_code}</span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="serial_number">
              Serial Number
            </label>
            <input
              type="text"
              id="serial_number"
              name="serial_number"
              className="form-control"
              value={formData.serial_number}
              onChange={handleChange}
              placeholder="e.g., SN123456789"
            />
          </div>

          <div className="form-group">
            <label htmlFor="manufacture_no">Manufacture No</label>
            <input
              type="text"
              id="manufacture_no"
              name="manufacture_no"
              className="form-control"
              value={formData.manufacture_no}
              onChange={handleChange}
              placeholder="Enter manufacture number"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="barcode_number">
              Barcode Number <span className="required">*</span>
            </label>
            <input
              type="text"
              id="barcode_number"
              name="barcode_number"
              className={`form-control ${errors.barcode_number ? 'error' : ''}`}
              value={formData.barcode_number}
              onChange={handleChange}
              placeholder="e.g., BAR123456789"
            />
            {errors.barcode_number && (
              <span className="error-message">{errors.barcode_number}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="challan_no">Challan No</label>
            <input
              type="text"
              id="challan_no"
              name="challan_no"
              className="form-control"
              value={formData.challan_no}
              onChange={handleChange}
              placeholder="Enter challan number"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="gas_content">Gas Content</label>
          <input
            type="text"
            id="gas_content"
            name="gas_content"
            className="form-control"
            value={formData.gas_content}
            onChange={handleChange}
            placeholder="e.g., Oxygen"
          />
        </div>

        <div className="form-group">
          <label htmlFor="cylinder_type">
            Cylinder Type <span className="required">*</span>
          </label>
          <select
            id="cylinder_type"
            name="cylinder_type"
            className={`form-control ${errors.cylinder_type ? 'error' : ''}`}
            value={formData.cylinder_type}
            onChange={handleChange}
          >
            <option value="">Select type</option>
            <option value="Oxygen">Oxygen</option>
            <option value="Nitrogen">Nitrogen</option>
            <option value="CO2">CO2</option>
            <option value="Argon">Argon</option>
            <option value="Helium">Helium</option>
            <option value="Acetylene">Acetylene</option>
          </select>
          {errors.cylinder_type && (
            <span className="error-message">{errors.cylinder_type}</span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="capacity">
              Capacity <span className="required">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              id="capacity"
              name="capacity"
              className={`form-control ${errors.capacity ? 'error' : ''}`}
              value={formData.capacity}
              onChange={handleChange}
              placeholder="e.g., 50.00"
            />
            {errors.capacity && (
              <span className="error-message">{errors.capacity}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="capacity_unit">Capacity Unit</label>
            <select
              id="capacity_unit"
              name="capacity_unit"
              className="form-control"
              value={formData.capacity_unit}
              onChange={handleChange}
            >
              <option value="Liters">Liters</option>
              <option value="Cubic Feet">Cubic Feet</option>
              <option value="Kg">Kg</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="manufacturer">Manufacturer</label>
          <input
            type="text"
            id="manufacturer"
            name="manufacturer"
            className="form-control"
            value={formData.manufacturer}
            onChange={handleChange}
            placeholder="Enter manufacturer name"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="manufacture_date">Manufacture Date</label>
            <input
              type="date"
              id="manufacture_date"
              name="manufacture_date"
              className="form-control"
              value={formData.manufacture_date}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              className="form-control"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="in_use">In Use</option>
              <option value="testing">Testing</option>
              <option value="maintenance">Maintenance</option>
              <option value="retired">Retired</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="owner_type">
              Owner Type <span className="required">*</span>
            </label>
            <select
              id="owner_type"
              name="owner_type"
              className={`form-control ${errors.owner_type ? 'error' : ''}`}
              value={formData.owner_type}
              onChange={handleChange}
            >
              <option value="SELF">Self</option>
              <option value="PARTY">Party</option>
            </select>
            {errors.owner_type && <span className="error-message">{errors.owner_type}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="owner_party_id">{ownerIsParty ? 'Owner Party' : 'Owner Party (optional)'}</label>
            <select
              id="owner_party_id"
              name="owner_party_id"
              className={`form-control ${errors.owner_party_id ? 'error' : ''}`}
              value={formData.owner_party_id}
              onChange={handleChange}
              disabled={!ownerIsParty}
            >
              <option value="">{ownerIsParty ? 'Select Owner Party' : 'N/A (Owner Type = Company)'}</option>
              {partyOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            {errors.owner_party_id && <span className="error-message">{errors.owner_party_id}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="current_holder_party_id">Current Holder Party</label>
            <select
              id="current_holder_party_id"
              name="current_holder_party_id"
              className="form-control"
              value={formData.current_holder_party_id}
              onChange={handleChange}
            >
              <option value="">Select Current Holder (optional)</option>
              {partyOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="ownership_remarks">Ownership Remarks</label>
            <input
              type="text"
              id="ownership_remarks"
              name="ownership_remarks"
              className="form-control"
              value={formData.ownership_remarks}
              onChange={handleChange}
              maxLength={250}
              placeholder="Enter remarks (optional)"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Reset
          </button>
          <button type="submit" className="btn-primary">
            {selectedCylinder ? 'Update Cylinder' : 'Add Cylinder'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CylinderForm;


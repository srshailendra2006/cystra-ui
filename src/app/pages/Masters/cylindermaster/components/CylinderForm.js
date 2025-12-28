import React, { useState, useEffect } from 'react';
import './CylinderForm.css';

const CylinderForm = ({ onSubmit, selectedCylinder, onClearSelection }) => {
  const [formData, setFormData] = useState({
    cylinder_code: '',
    serial_number: '',
    barcode_number: '',
    cylinder_type: '',
    capacity: '',
    capacity_unit: 'Liters',
    manufacturer: '',
    manufacture_date: '',
    last_test_date: '',
    next_test_date: '',
    status: 'available'
  });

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
        last_test_date: formatDateForInput(selectedCylinder.last_test_date),
        next_test_date: formatDateForInput(selectedCylinder.next_test_date)
      });
    }
  }, [selectedCylinder]);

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
    
    if (!formData.serial_number) {
      newErrors.serial_number = 'Serial number is required';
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
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
      handleReset();
    }
  };

  const handleReset = () => {
    setFormData({
      cylinder_code: '',
      serial_number: '',
      barcode_number: '',
      cylinder_type: '',
      capacity: '',
      capacity_unit: 'Liters',
      manufacturer: '',
      manufacture_date: '',
      last_test_date: '',
      next_test_date: '',
      status: 'available'
    });
    setErrors({});
    if (onClearSelection) {
      onClearSelection();
    }
  };

  return (
    <div className="cylinder-form-card">
      <div className="form-header">
        <h3>{selectedCylinder ? 'Edit Cylinder' : 'Add New Cylinder'}</h3>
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

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="serial_number">
              Serial Number <span className="required">*</span>
            </label>
            <input
              type="text"
              id="serial_number"
              name="serial_number"
              className={`form-control ${errors.serial_number ? 'error' : ''}`}
              value={formData.serial_number}
              onChange={handleChange}
              placeholder="e.g., SN123456789"
            />
            {errors.serial_number && (
              <span className="error-message">{errors.serial_number}</span>
            )}
          </div>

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
            <label htmlFor="last_test_date">Last Test Date</label>
            <input
              type="date"
              id="last_test_date"
              name="last_test_date"
              className="form-control"
              value={formData.last_test_date}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="next_test_date">Next Test Date</label>
            <input
              type="date"
              id="next_test_date"
              name="next_test_date"
              className="form-control"
              value={formData.next_test_date}
              onChange={handleChange}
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


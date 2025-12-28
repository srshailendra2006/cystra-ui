import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './CylinderInfo.css';

const CylinderInfo = () => {
  const location = useLocation();
  const [cylinderData, setCylinderData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Extract barcode from URL query params
  // URL format: /cyl?info=BC123456789
  const getBarcode = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('info');
  };

  useEffect(() => {
    const fetchCylinderData = async () => {
      const barcode = getBarcode();
      
      if (!barcode) {
        setError('No barcode provided. Please scan a valid QR code.');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Call the public API (API runs on port 8081)
        const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081';
        const response = await fetch(`${API_BASE_URL}/api/v1/public/cylinder/${barcode}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Cylinder not found. Please check the QR code and try again.');
          }
          throw new Error('Failed to fetch cylinder details');
        }

        const result = await response.json();
        
        if (result.status === 'success') {
          setCylinderData(result.data);
        } else {
          throw new Error(result.message || 'Failed to fetch cylinder details');
        }
      } catch (err) {
        console.error('Error fetching cylinder:', err);
        setError(err.message || 'An error occurred while fetching cylinder details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCylinderData();
  }, [location.search]);

  // Format date for display
  const formatDate = (dateValue) => {
    if (!dateValue) return '-';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Render loading state
  if (isLoading) {
    return (
      <div className="cylinder-info-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading cylinder details...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="cylinder-info-page">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Oops!</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Extract data from API response (matches publicRoutes.js format)
  const manufactureDetails = cylinderData?.manufacture_details || {};
  const cylinderDetails = cylinderData?.cylinder_details || {};
  const testingDetails = cylinderData?.testing_details || {};
  const meta = cylinderData?.meta || {};

  return (
    <div className="cylinder-info-page">
      <div className="cylinder-info-container">
        {/* Header */}
        <div className="info-header">
          <h1>Cylinder Information</h1>
          <p className="barcode-display">{meta.barcode || getBarcode()}</p>
        </div>

        {/* Manufacture Details Section */}
        <div className="info-section">
          <div className="section-header">
            <span className="section-icon">🏭</span>
            <h2>MANUFACTURE DETAILS</h2>
          </div>
          <div className="section-content">
            <div className="info-row">
              <span className="info-label">Manufacture Date</span>
              <span className="info-value">{formatDate(manufactureDetails.manufacture_date)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Manufacturer Name</span>
              <span className="info-value">{manufactureDetails.manufacturer_name || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Manufacturer Number</span>
              <span className="info-value">{manufactureDetails.manufacturer_number || '-'}</span>
            </div>
          </div>
        </div>

        {/* Cylinder Details Section */}
        <div className="info-section">
          <div className="section-header">
            <span className="section-icon">📦</span>
            <h2>CYLINDER DETAILS</h2>
          </div>
          <div className="section-content">
            <div className="info-row">
              <span className="info-label">QR Code</span>
              <span className="info-value">{cylinderDetails.qr_code || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Cylinder Number</span>
              <span className="info-value">{cylinderDetails.cylinder_number || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">PESO Number</span>
              <span className="info-value">{cylinderDetails.peso_number || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Category</span>
              <span className="info-value">{cylinderDetails.category || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Ownership</span>
              <span className="info-value">{cylinderDetails.ownership || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Valve Type</span>
              <span className="info-value">{cylinderDetails.valve_type || '-'}</span>
            </div>
          </div>
        </div>

        {/* Testing Details Section */}
        <div className="info-section">
          <div className="section-header">
            <span className="section-icon">📋</span>
            <h2>TESTING DETAILS</h2>
          </div>
          <div className="section-content">
            <div className="info-row">
              <span className="info-label">Test Status</span>
              <span className={`info-value ${testingDetails.test_status ? `test-${testingDetails.test_status.toLowerCase()}` : ''}`}>
                {testingDetails.test_status || '-'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Last Test Date</span>
              <span className="info-value">{formatDate(testingDetails.last_test_date)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Test Name</span>
              <span className="info-value">{testingDetails.test_name || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Tare Weight</span>
              <span className="info-value">{testingDetails.tare_weight || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Permission Date</span>
              <span className="info-value">{formatDate(testingDetails.permission_date)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Working Pressure</span>
              <span className="info-value">{testingDetails.working_pressure || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Water Filling Capacity</span>
              <span className="info-value">{testingDetails.water_filling_capacity || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Reference Number</span>
              <span className="info-value">{testingDetails.reference_number || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Next Test Date</span>
              <span className="info-value">{formatDate(testingDetails.next_test_date)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Inspector Name</span>
              <span className="info-value">{testingDetails.inspector_name || '-'}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="info-footer">
          <p>copyright © 2026 vyoma-tech.com</p>
        </div>
      </div>
    </div>
  );
};

export default CylinderInfo;

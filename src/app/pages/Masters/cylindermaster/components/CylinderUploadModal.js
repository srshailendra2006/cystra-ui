import React, { useState } from 'react';
import './CylinderUploadModal.css';
import cylinderService from '../../../../../core/services/cylinderService';
import { useAuth } from '../../../../../core/context/AuthContext';

const CylinderUploadModal = ({ onClose, onUploadSuccess }) => {
  const { user } = useAuth(); // Get user from AuthContext
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['.xlsx', '.xls', '.csv'];
      const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
      
      if (validTypes.includes(fileExtension)) {
        setFile(selectedFile);
        setUploadResult(null); // Clear previous results
      } else {
        alert('Please upload a valid Excel or CSV file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadResult(null);

    try {
      // Create FormData and append file with additional context
      const formData = new FormData();
      formData.append('file', file);
      
      // Use user data from AuthContext (already available via useAuth hook)
      // The user object from login API has: user_id, company_id, branch_id
      if (!user || !user.company_id || !user.branch_id) {
        alert('User session invalid. Please log in again.');
        return;
      }
      
      formData.append('company_id', user.company_id.toString());
      formData.append('branch_id', user.branch_id.toString());
      formData.append('created_by', user.user_id.toString());
      
      // Debug: Log the upload payload
      console.log('Upload payload:', {
        company_id: user.company_id,
        branch_id: user.branch_id,
        created_by: user.user_id
      });

      // Start progress simulation while uploading
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            return 90; // Hold at 90% until actual response
          }
          return prev + 10;
        });
      }, 300);

      // Make actual API call
      const response = await cylinderService.uploadCylinders(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success) {
        setUploadResult({
          success: true,
          message: response.message || 'Cylinders uploaded successfully!',
          data: response.data
        });
        
        // Show success details
        const successCount = response.data?.inserted || response.data?.length || 0;
        const failedCount = response.data?.failed || 0;
        
        alert(`Upload Complete!\n\nSuccessfully inserted: ${successCount} cylinder(s)\nFailed: ${failedCount}`);
        
        onUploadSuccess();
        onClose();
      } else {
        throw new Error(response.message || 'Upload failed');
      }
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadResult({
        success: false,
        message: error.message || 'Failed to upload cylinders'
      });
      alert(`Upload Failed: ${error.message || 'Failed to upload cylinders'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    // Define the CSV headers matching the cylinders and cylinder_tests tables schema
    const headers = [
      // Cylinder Basic Info
      'cylinder_code',
      'serial_number',
      'barcode_number',
      'cylinder_type',
      'gas_type',
      // Cylinder Specifications
      'capacity',
      'capacity_unit',
      'working_pressure',
      'tare_weight',
      'weight_unit',
      'valve_type',
      // Manufacturer Info
      'manufacturer',
      'manufacture_date',
      // Owner Info
      'owner_name',
      'owner_type',
      'location',
      // Test Info (cylinder_tests table)
      'last_test_date',
      'next_test_date',
      'test_type',
      'test_pressure',
      'test_result',
      'inspector_name',
      'inspector_id',
      'test_certificate_number',
      'test_expiry_date',
      'test_remarks',
      // Status & Remarks
      'status',
      'remarks'
    ];

    // Sample data rows to help users understand the format
    const sampleData = [
      [
        'CYL-001',           // cylinder_code
        'SN123456789',       // serial_number
        'BAR123456789',      // barcode_number
        'Oxygen',            // cylinder_type
        'O2',                // gas_type
        '50.00',             // capacity
        'Liters',            // capacity_unit
        '150',               // working_pressure (bar)
        '45.5',              // tare_weight
        'Kg',                // weight_unit
        'CGA-540',           // valve_type
        'XYZ Corp',          // manufacturer
        '2023-01-15',        // manufacture_date
        'ABC Hospital',      // owner_name
        'Customer',          // owner_type (Customer/Company/Third Party)
        'Warehouse A',       // location
        '2024-06-01',        // last_test_date
        '2025-06-01',        // next_test_date
        'Hydrostatic',       // test_type (Hydrostatic/Pneumatic/Visual/Ultrasonic)
        '250',               // test_pressure (bar)
        'Pass',              // test_result (Pass/Fail/Conditional)
        'John Smith',        // inspector_name
        'INS-001',           // inspector_id
        'CERT-2024-001',     // test_certificate_number
        '2025-06-01',        // test_expiry_date
        'No defects found',  // test_remarks
        'available',         // status
        'Good condition'     // remarks
      ],
      [
        'CYL-002',           // cylinder_code
        'SN987654321',       // serial_number
        'BAR987654321',      // barcode_number
        'Nitrogen',          // cylinder_type
        'N2',                // gas_type
        '25.00',             // capacity
        'Cubic Feet',        // capacity_unit
        '200',               // working_pressure (bar)
        '30.2',              // tare_weight
        'Kg',                // weight_unit
        'CGA-580',           // valve_type
        'ABC Industries',    // manufacturer
        '2023-06-20',        // manufacture_date
        'XYZ Factory',       // owner_name
        'Company',           // owner_type
        'Plant B',           // location
        '2024-08-15',        // last_test_date
        '2025-08-15',        // next_test_date
        'Pneumatic',         // test_type
        '180',               // test_pressure (bar)
        'Pass',              // test_result
        'Jane Doe',          // inspector_name
        'INS-002',           // inspector_id
        'CERT-2024-002',     // test_certificate_number
        '2025-08-15',        // test_expiry_date
        'Minor surface wear', // test_remarks
        'in_use',            // status
        'Regular maintenance' // remarks
      ],
      [
        'CYL-003',           // cylinder_code
        'SN456789123',       // serial_number
        'BAR456789123',      // barcode_number
        'CO2',               // cylinder_type
        'CO2',               // gas_type
        '30.00',             // capacity
        'Kg',                // capacity_unit
        '175',               // working_pressure (bar)
        '28.0',              // tare_weight
        'Kg',                // weight_unit
        'CGA-320',           // valve_type
        'DEF Manufacturing', // manufacturer
        '2022-11-10',        // manufacture_date
        'PQR Beverages',     // owner_name
        'Customer',          // owner_type
        'Cold Storage',      // location
        '2024-01-20',        // last_test_date
        '2025-01-20',        // next_test_date
        'Visual',            // test_type
        '220',               // test_pressure (bar)
        'Pass',              // test_result
        'Mike Johnson',      // inspector_name
        'INS-003',           // inspector_id
        'CERT-2024-003',     // test_certificate_number
        '2025-01-20',        // test_expiry_date
        'Clean and safe',    // test_remarks
        'available',         // status
        'Food grade certified' // remarks
      ]
    ];

    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    sampleData.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    // Create a Blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'cylinder_upload_template.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Upload Cylinders</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="upload-instructions">
            <h4>📋 Instructions:</h4>
            <ul>
              <li>Download the sample template file (includes 3 example rows)</li>
              <li>Open in Excel or any spreadsheet application</li>
              <li>Add your cylinder data following the sample format</li>
              <li>Delete the sample rows before uploading</li>
              <li>Save and upload the completed file</li>
              <li>Supported formats: CSV (.csv), Excel (.xlsx, .xls)</li>
            </ul>
            <div className="template-fields">
              <h5>📝 Required Fields:</h5>
              <span className="field-tag">cylinder_code</span>
              <span className="field-tag">serial_number</span>
              <span className="field-tag">barcode_number</span>
              <span className="field-tag">cylinder_type</span>
              <span className="field-tag">capacity</span>
            </div>
            <div className="template-fields">
              <h5>📝 Cylinder Specifications:</h5>
              <span className="field-tag optional">gas_type</span>
              <span className="field-tag optional">working_pressure</span>
              <span className="field-tag optional">tare_weight</span>
              <span className="field-tag optional">valve_type</span>
              <span className="field-tag optional">owner_name</span>
              <span className="field-tag optional">location</span>
            </div>
            <div className="template-fields">
              <h5>🔬 Test Fields (cylinder_tests):</h5>
              <span className="field-tag test">test_type</span>
              <span className="field-tag test">test_pressure</span>
              <span className="field-tag test">test_result</span>
              <span className="field-tag test">inspector_name</span>
              <span className="field-tag test">inspector_id</span>
              <span className="field-tag test">test_certificate_number</span>
            </div>
            <div className="template-fields">
              <h5>📝 Status Options:</h5>
              <span className="field-tag status">available</span>
              <span className="field-tag status">in_use</span>
              <span className="field-tag status">testing</span>
              <span className="field-tag status">maintenance</span>
              <span className="field-tag status">retired</span>
            </div>
            <div className="template-fields">
              <h5>🔬 Test Types:</h5>
              <span className="field-tag test">Hydrostatic</span>
              <span className="field-tag test">Pneumatic</span>
              <span className="field-tag test">Visual</span>
              <span className="field-tag test">Ultrasonic</span>
            </div>
            <div className="template-fields">
              <h5>✅ Test Results:</h5>
              <span className="field-tag status">Pass</span>
              <span className="field-tag warning">Fail</span>
              <span className="field-tag optional">Conditional</span>
            </div>
          </div>

          <button className="btn-download-template" onClick={handleDownloadTemplate}>
            📥 Download Template
          </button>

          <div className="file-upload-section">
            <div className="file-input-wrapper">
              <input
                type="file"
                id="fileInput"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <label htmlFor="fileInput" className="file-input-label">
                {file ? (
                  <>
                    <span className="file-icon">📄</span>
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">({(file.size / 1024).toFixed(2)} KB)</span>
                  </>
                ) : (
                  <>
                    <span className="upload-icon">📤</span>
                    <span>Click to select file or drag and drop</span>
                  </>
                )}
              </label>
            </div>

            {isUploading && (
              <div className="upload-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <span className="progress-text">{uploadProgress}%</span>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose} disabled={isUploading}>
            Cancel
          </button>
          <button 
            className="btn-upload" 
            onClick={handleUpload} 
            disabled={!file || isUploading}
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CylinderUploadModal;


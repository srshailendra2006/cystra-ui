import React, { useState, useEffect } from 'react';
import './CylinderDuplicatePreviewModal.css';

const CylinderDuplicatePreviewModal = ({ onClose, cylinders }) => {
  const [duplicates, setDuplicates] = useState([]);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkForDuplicates();
  }, [cylinders]);

  const checkForDuplicates = () => {
    setIsChecking(true);
    
    // Simulate checking for duplicates
    setTimeout(() => {
      // Find duplicates by cylinder code, serial number, and barcode number
      const codeMap = {};
      const serialMap = {};
      const barcodeMap = {};
      const foundDuplicates = [];

      // Check for duplicate cylinder codes
      cylinders.forEach(cylinder => {
        const code = cylinder.cylinder_code;
        if (code) {
          if (codeMap[code]) {
            codeMap[code].push(cylinder);
          } else {
            codeMap[code] = [cylinder];
          }
        }
      });

      // Check for duplicate serial numbers
      cylinders.forEach(cylinder => {
        const serial = cylinder.serial_number;
        if (serial) {
          if (serialMap[serial]) {
            serialMap[serial].push(cylinder);
          } else {
            serialMap[serial] = [cylinder];
          }
        }
      });

      // Check for duplicate barcode numbers
      cylinders.forEach(cylinder => {
        const barcode = cylinder.barcode_number;
        if (barcode) {
          if (barcodeMap[barcode]) {
            barcodeMap[barcode].push(cylinder);
          } else {
            barcodeMap[barcode] = [cylinder];
          }
        }
      });

      // Add cylinder code duplicates
      Object.keys(codeMap).forEach(code => {
        if (codeMap[code].length > 1) {
          foundDuplicates.push({
            type: 'Cylinder Code',
            value: code,
            count: codeMap[code].length,
            items: codeMap[code]
          });
        }
      });

      // Add serial number duplicates
      Object.keys(serialMap).forEach(serial => {
        if (serialMap[serial].length > 1) {
          foundDuplicates.push({
            type: 'Serial Number',
            value: serial,
            count: serialMap[serial].length,
            items: serialMap[serial]
          });
        }
      });

      // Add barcode number duplicates
      Object.keys(barcodeMap).forEach(barcode => {
        if (barcodeMap[barcode].length > 1) {
          foundDuplicates.push({
            type: 'Barcode Number',
            value: barcode,
            count: barcodeMap[barcode].length,
            items: barcodeMap[barcode]
          });
        }
      });

      setDuplicates(foundDuplicates);
      setIsChecking(false);
    }, 1000);
  };

  const handleRemoveDuplicate = (cylinderId) => {
    console.log('Removing duplicate cylinder:', cylinderId);
    // TODO: API call to remove duplicate
    checkForDuplicates();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content duplicate-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Duplicate Cylinders Check</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {isChecking ? (
            <div className="checking-state">
              <div className="spinner"></div>
              <p>Checking for duplicates...</p>
            </div>
          ) : duplicates.length === 0 ? (
            <div className="no-duplicates">
              <span className="success-icon">✅</span>
              <h3>No Duplicates Found</h3>
              <p>All cylinder numbers are unique</p>
            </div>
          ) : (
            <div className="duplicates-list">
              <div className="duplicates-summary">
                <span className="warning-icon">⚠️</span>
                <p>
                  Found <strong>{duplicates.length}</strong> duplicate cylinder number(s)
                </p>
              </div>

              {duplicates.map((duplicate, index) => (
                <div key={index} className="duplicate-group">
                  <div className="duplicate-header">
                    <h4>{duplicate.type}: {duplicate.value}</h4>
                    <span className="duplicate-count">{duplicate.count} records</span>
                  </div>

                  <div className="duplicate-items">
                    {duplicate.items.map((item) => (
                      <div key={item.id} className="duplicate-item">
                        <div className="item-info">
                          <span className="item-label">Code:</span>
                          <span className="item-value">{item.cylinder_code}</span>
                        </div>
                        <div className="item-info">
                          <span className="item-label">Serial:</span>
                          <span className="item-value">{item.serial_number}</span>
                        </div>
                        <div className="item-info">
                          <span className="item-label">Barcode:</span>
                          <span className="item-value">{item.barcode_number}</span>
                        </div>
                        <div className="item-info">
                          <span className="item-label">Type:</span>
                          <span className="item-value">{item.cylinder_type}</span>
                        </div>
                        <div className="item-info">
                          <span className="item-label">Status:</span>
                          <span className="item-value">{item.status}</span>
                        </div>
                        <button 
                          className="btn-remove"
                          onClick={() => handleRemoveDuplicate(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CylinderDuplicatePreviewModal;


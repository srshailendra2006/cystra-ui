import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../../../core/context/AuthContext';
import cylinderService from '../../../../../core/services/cylinderService';
import CylinderForm from './CylinderForm';
import CylinderUploadModal from './CylinderUploadModal';
import CylinderDuplicatePreviewModal from './CylinderDuplicatePreviewModal';
import CylinderTestingModal from './CylinderTestingModal';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import './CylinderMaster.css';

const CylinderMaster = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [cylinders, setCylinders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showTestingModal, setShowTestingModal] = useState(false);
  const [selectedCylinder, setSelectedCylinder] = useState(null);
  const [testingCylinder, setTestingCylinder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  // Get company and branch from user
  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  // Fetch cylinders from API
  const fetchCylinders = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await cylinderService.getCylinders({
        company_id: companyId,
        branch_id: branchId,
        page: 1,
        limit: 100,
        search: searchTerm || undefined
      });
      
      if (response.success) {
        setCylinders(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching cylinders:', error);
      setError(error.message || 'Failed to load cylinders');
    } finally {
      setIsLoading(false);
    }
  };

  // Prefill search from URL: /masters/cylinders?search=...
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const prefill = (sp.get('search') || '').trim();
    if (prefill && prefill !== searchTerm) {
      setSearchTerm(prefill);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  useEffect(() => {
    fetchCylinders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleAddCylinder = async (cylinderData) => {
    try {
      const payload = {
        ...cylinderData,
        company_id: companyId,
        branch_id: branchId,
        created_by: user?.user_id || 1  // Note: API returns "user_id" not "id"
      };

      if (selectedCylinder) {
        // Update existing cylinder
        const response = await cylinderService.updateCylinder(
          selectedCylinder.id,
          payload,
          companyId,
          branchId
        );
        
        if (response.success) {
          alert('Cylinder updated successfully!');
          setSelectedCylinder(null);
          fetchCylinders();
        }
      } else {
        // Add new cylinder
        const response = await cylinderService.createCylinder(payload);
        
        if (response.success) {
          alert('Cylinder added successfully!');
          fetchCylinders();
        }
      }
    } catch (error) {
      console.error('Error saving cylinder:', error);
      alert(error.message || 'Failed to save cylinder');
    }
  };

  const handleEditCylinder = (cylinder) => {
    setSelectedCylinder(cylinder);
  };

  const handleDeleteCylinder = async (cylinderId) => {
    if (window.confirm('Are you sure you want to delete this cylinder?')) {
      try {
        const response = await cylinderService.deleteCylinder(
          cylinderId,
          companyId,
          branchId
        );
        
        if (response.success) {
          alert('Cylinder deleted successfully!');
          fetchCylinders();
        }
      } catch (error) {
        console.error('Error deleting cylinder:', error);
        alert(error.message || 'Failed to delete cylinder');
      }
    }
  };

  const handleOpenTestingDetails = (cylinder) => {
    setTestingCylinder(cylinder);
    setShowTestingModal(true);
  };

  // Filter happens on server-side, but we can also filter client-side for immediate feedback
  const filteredCylinders = searchTerm
    ? cylinders.filter(cylinder =>
        (cylinder.cylinder_code && cylinder.cylinder_code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cylinder.serial_number && cylinder.serial_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cylinder.barcode_number && cylinder.barcode_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cylinder.cylinder_type && cylinder.cylinder_type.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : cylinders;

  const cylinderColumns = React.useMemo(
    () => [
      { id: 'cylinder_code', header: 'Cylinder Code', accessor: (c) => c.cylinder_code, mandatory: true },
      { id: 'serial_number', header: 'PESO Number', accessor: (c) => c.serial_number },
      { id: 'barcode_number', header: 'Barcode Number', accessor: (c) => c.barcode_number },
      { id: 'cylinder_type', header: 'Type', accessor: (c) => c.cylinder_type },
      {
        id: 'capacity',
        header: 'Capacity',
        accessor: (c) => `${c.capacity ?? ''} ${c.capacity_unit ?? ''}`.trim()
      },
      {
        id: 'status',
        header: 'Status',
        accessor: (c) => c.status
      },
      { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }
    ],
    []
  );

  const [visibleCylinderColumnIds, setVisibleCylinderColumnIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('table:columns:cylinders') || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {
      // ignore
    }
    return cylinderColumns.filter((c) => c.mandatory || c.defaultVisible !== false).map((c) => c.id);
  });

  useEffect(() => {
    localStorage.setItem('table:columns:cylinders', JSON.stringify(visibleCylinderColumnIds));
  }, [visibleCylinderColumnIds]);

  const visibleCylinderColumns = React.useMemo(() => {
    const set = new Set(visibleCylinderColumnIds || []);
    cylinderColumns.forEach((c) => {
      if (c.mandatory) set.add(c.id);
    });
    return cylinderColumns.filter((c) => set.has(c.id));
  }, [cylinderColumns, visibleCylinderColumnIds]);

  return (
    <div className="cylinder-master">
      <div className="cylinder-header">
        <h1>Cylinder Information</h1>
        <p className="cylinder-subtitle">Manage cylinder inventory and details</p>
      </div>

      <div className="cylinder-actions">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search cylinders..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
        
        <div className="action-buttons">
          <button 
            className="btn-duplicate"
            onClick={() => setShowDuplicateModal(true)}
          >
            📋 Check Duplicates
          </button>
        </div>
      </div>

      <div className="cylinder-content">
        <div className="cylinder-form-section">
          <CylinderForm 
            onSubmit={handleAddCylinder}
            selectedCylinder={selectedCylinder}
            onClearSelection={() => setSelectedCylinder(null)}
          />
        </div>

        <div className="cylinder-list-section">
          <div className="list-header">
            <h3>Cylinder List</h3>
            <div className="list-header-right">
              <span className="count-badge">{filteredCylinders.length} Cylinders</span>
              <TableToolbar
                storageKey="cylinders"
                columns={cylinderColumns}
                rows={filteredCylinders}
                visibleColumnIds={visibleCylinderColumnIds}
                onVisibleColumnIdsChange={setVisibleCylinderColumnIds}
                exportConfig={{ fileName: 'cylinders', scope: 'visible' }}
                upload={{ label: 'Upload', onClick: () => setShowUploadModal(true) }}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading cylinders...</p>
            </div>
          ) : filteredCylinders.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📦</span>
              <p>No cylinders found</p>
              <span className="empty-hint">Add a cylinder using the form</span>
            </div>
          ) : (
            <div className="cylinder-table-wrapper">
              <table className="cylinder-table">
                <thead>
                  <tr>
                    {visibleCylinderColumns.map((c) => (
                      <th key={c.id}>{c.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCylinders.map((cylinder) => (
                    <tr key={cylinder.id}>
                      {visibleCylinderColumns.map((col) => {
                        if (col.id === 'actions') {
                          return (
                            <td key={col.id}>
                              <div className="action-buttons-cell">
                                <button
                                  className="btn-icon btn-testing"
                                  onClick={() => handleOpenTestingDetails(cylinder)}
                                  title="Testing Details"
                                >
                                  🧪
                                </button>
                                <button
                                  className="btn-icon btn-edit"
                                  onClick={() => handleEditCylinder(cylinder)}
                                  title="Edit"
                                >
                                  ✏️
                                </button>
                                <button
                                  className="btn-icon btn-delete"
                                  onClick={() => handleDeleteCylinder(cylinder.id)}
                                  title="Delete"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          );
                        }
                        if (col.id === 'status') {
                          const status = cylinder.status || '';
                          return (
                            <td key={col.id}>
                              <span className={`status-badge status-${status}`}>
                                {String(status).replace('_', ' ').toUpperCase()}
                              </span>
                            </td>
                          );
                        }
                        const getter = col.accessor;
                        const value = typeof getter === 'function' ? getter(cylinder) : cylinder[col.id];
                        return <td key={col.id}>{value}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showUploadModal && (
        <CylinderUploadModal 
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={fetchCylinders}
        />
      )}

      {showDuplicateModal && (
        <CylinderDuplicatePreviewModal 
          onClose={() => setShowDuplicateModal(false)}
          cylinders={cylinders}
        />
      )}

      {showTestingModal && testingCylinder && (
        <CylinderTestingModal
          cylinder={testingCylinder}
          onClose={() => {
            setShowTestingModal(false);
            setTestingCylinder(null);
          }}
        />
      )}
    </div>
  );
};

export default CylinderMaster;


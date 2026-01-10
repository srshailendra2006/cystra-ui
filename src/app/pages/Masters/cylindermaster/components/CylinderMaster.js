import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../../../core/context/AuthContext';
import cylinderService from '../../../../../core/services/cylinderService';
import partyService from '../../../../../core/services/partyService';
import CylinderForm from './CylinderForm';
import CylinderUploadModal from './CylinderUploadModal';
import CylinderDuplicatePreviewModal from './CylinderDuplicatePreviewModal';
import CylinderTestingModal from './CylinderTestingModal';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import CollapsibleFormPanel from '../../../../../shared/components/CollapsibleFormPanel/CollapsibleFormPanel';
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
  const [parties, setParties] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formResetSeq, setFormResetSeq] = useState(0);

  // Get company and branch from user
  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  const partyNameById = React.useMemo(() => {
    const map = new Map();
    (parties || []).forEach((p) => {
      const id = p.id ?? p.party_id ?? p.PartyID ?? p.PartyId;
      if (id == null) return;
      const name = p.party_name ?? p.cust_name ?? p.PartyName ?? '';
      const code = p.party_code ?? p.cust_code ?? p.PartyCode ?? '';
      const label = code ? `${code} - ${name}` : name;
      if (label) map.set(String(id), label);
    });
    return map;
  }, [parties]);

  // Fetch parties for Owner/Holder dropdowns
  useEffect(() => {
    const fetchParties = async () => {
      try {
        const res = await partyService.getParties({
          company_id: companyId,
          branch_id: branchId,
          page: 1,
          limit: 1000
        });
        if (res?.success) setParties(res.data || []);
      } catch (e) {
        console.warn('Failed to load parties for cylinder ownership fields:', e);
      }
    };
    fetchParties();
  }, [companyId, branchId]);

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
      const normalizeOptionalText = (v) => {
        if (v === null || v === undefined) return null;
        const s = String(v).trim();
        return s.length ? s : null;
      };

      const payload = {
        ...cylinderData,
        company_id: companyId,
        branch_id: branchId,
        created_by: user?.user_id || 1  // Note: API returns "user_id" not "id"
      };

      // New cylinder fields (DB columns)
      payload.cylinder_family_code = normalizeOptionalText(payload.cylinder_family_code);
      payload.gas_content = normalizeOptionalText(payload.gas_content);
      payload.manufacture_no = normalizeOptionalText(payload.manufacture_no);
      payload.challan_no = normalizeOptionalText(payload.challan_no);

      // Ownership fields (DB columns)
      payload.owner_type = normalizeOptionalText(payload.owner_type) || 'Company';
      // API allows only SELF/PARTY
      payload.owner_type = String(payload.owner_type || '')
        .trim()
        .toUpperCase();
      if (payload.owner_type !== 'SELF' && payload.owner_type !== 'PARTY') {
        payload.owner_type = 'SELF';
      }

      // Enforce rule:
      // - SELF => owner_party_id must be null
      // - PARTY => owner_party_id must be a valid PartyID (number) or API/DB will reject it
      if (payload.owner_type === 'PARTY') {
        const n = payload.owner_party_id ? Number(payload.owner_party_id) : NaN;
        payload.owner_party_id = Number.isFinite(n) ? n : null;
      } else {
        payload.owner_party_id = null;
      }

      payload.current_holder_party_id = payload.current_holder_party_id
        ? Number(payload.current_holder_party_id)
        : null;
      payload.ownership_remarks = normalizeOptionalText(payload.ownership_remarks);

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
          setIsFormOpen(false);
          setFormResetSeq((s) => s + 1);
          fetchCylinders();
        }
      } else {
        // Add new cylinder
        const response = await cylinderService.createCylinder(payload);
        
        if (response.success) {
          alert('Cylinder added successfully!');
          setIsFormOpen(false);
          setFormResetSeq((s) => s + 1);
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
    setIsFormOpen(true);
  };

  const handleAddNewCylinder = () => {
    setSelectedCylinder(null);
    setIsFormOpen(true);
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

  const toHeader = React.useCallback((key) => {
    const map = {
      cylinder_code: 'Cylinder Code',
      cylinder_family_code: 'Cylinder Family Code',
      serial_number: 'PESO Number',
      manufacture_no: 'Manufacture No',
      barcode_number: 'Barcode Number',
      challan_no: 'Challan No',
      cylinder_type: 'Type',
      gas_content: 'Gas Content',
      capacity: 'Capacity',
      capacity_unit: 'Capacity Unit',
      manufacture_date: 'Manufacture Date',
      last_test_date: 'Last Test Date',
      next_test_date: 'Next Test Date',
      created_by_username: 'Created By',
      created_at: 'Created At',
      updated_at: 'Updated At',
      is_active: 'Active'
    };
    if (map[key]) return map[key];
    return String(key)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }, []);

  const isIdLike = React.useCallback((key) => {
    const k = String(key || '').toLowerCase();
    if (k === 'id') return true;
    if (k.endsWith('_id')) return true;
    if (k === 'company_id' || k === 'branch_id' || k === 'created_by') return true;
    return false;
  }, []);

  const cylinderColumns = React.useMemo(() => {
    const base = [
      { id: 'cylinder_code', header: 'Cylinder Code', accessor: (c) => c.cylinder_code, mandatory: true },
      { id: 'serial_number', header: 'PESO Number', accessor: (c) => c.serial_number, defaultVisible: true },
      { id: 'barcode_number', header: 'Barcode Number', accessor: (c) => c.barcode_number, defaultVisible: true },
      { id: 'cylinder_type', header: 'Type', accessor: (c) => c.cylinder_type, defaultVisible: true },
      {
        id: 'capacity_display',
        header: 'Capacity',
        accessor: (c) => `${c.capacity ?? ''} ${c.capacity_unit ?? ''}`.trim(),
        defaultVisible: true
      },
      { id: 'status', header: 'Status', accessor: (c) => c.status, defaultVisible: true },
      {
        id: 'owner_type',
        header: 'Owner Type',
        accessor: (c) => {
          const v = String(c.owner_type || '').toUpperCase();
          if (v === 'SELF') return 'Self';
          if (v === 'PARTY') return 'Party';
          return c.owner_type || '-';
        },
        defaultVisible: false
      },
      {
        id: 'owner',
        header: 'Owner',
        accessor: (c) =>
          c.owner_party_id != null ? partyNameById.get(String(c.owner_party_id)) || c.owner_party_id : '-',
        defaultVisible: false
      },
      {
        id: 'current_holder',
        header: 'Current Holder',
        accessor: (c) =>
          c.current_holder_party_id != null
            ? partyNameById.get(String(c.current_holder_party_id)) || c.current_holder_party_id
            : '-',
        defaultVisible: false
      },
      {
        id: 'ownership_remarks',
        header: 'Ownership Remarks',
        accessor: (c) => c.ownership_remarks || '-',
        defaultVisible: false
      },
      {
        id: 'owner_party_id',
        header: 'Owner Party ID',
        accessor: (c) => (c.owner_party_id == null ? '-' : String(c.owner_party_id)),
        defaultVisible: false
      },
      {
        id: 'current_holder_party_id',
        header: 'Current Holder Party ID',
        accessor: (c) => (c.current_holder_party_id == null ? '-' : String(c.current_holder_party_id)),
        defaultVisible: false
      }
    ];

    const seen = new Set(base.map((c) => c.id));
    const keys = new Set();
    (cylinders || []).forEach((row) => {
      Object.keys(row || {}).forEach((k) => {
        if (seen.has(k)) return;
        if (k.startsWith('_')) return;
        if (k === 'actions') return;
        if (isIdLike(k)) return; // exclude id-ish fields
        const v = row[k];
        if (v && (Array.isArray(v) || typeof v === 'object')) return; // skip non-scalar
        keys.add(k);
      });
    });

    const extras = Array.from(keys)
      .sort((a, b) => String(a).localeCompare(String(b)))
      .map((k) => ({
        id: k,
        header: toHeader(k),
        accessor: (c) => (c[k] === null || c[k] === undefined || c[k] === '' ? '-' : String(c[k])),
        defaultVisible: false
      }));

    return [
      ...base,
      ...extras,
      { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }
    ];
  }, [cylinders, isIdLike, toHeader, partyNameById]);

  const [visibleCylinderColumnIds, setVisibleCylinderColumnIds] = useState(() => {
    return cylinderColumns.filter((c) => c.mandatory || c.defaultVisible === true).map((c) => c.id);
  });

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

      <div className={`cylinder-content ${isFormOpen ? 'with-form' : 'no-form'}`}>
        {isFormOpen ? (
          <div className="cylinder-form-section">
            <CollapsibleFormPanel
              title={selectedCylinder ? 'Edit Cylinder' : 'Add New Cylinder'}
              isOpen={isFormOpen}
              onToggle={() => setIsFormOpen((v) => !v)}
              onCollapse={() => {
                setIsFormOpen(false);
                setSelectedCylinder(null);
                setFormResetSeq((s) => s + 1);
              }}
            >
              <CylinderForm
                onSubmit={handleAddCylinder}
                selectedCylinder={selectedCylinder}
                onClearSelection={() => setSelectedCylinder(null)}
                parties={parties}
                resetSeq={formResetSeq}
              />
            </CollapsibleFormPanel>
          </div>
        ) : null}

        <div className="cylinder-list-section">
          <div className="list-header">
            <h3>Cylinder List</h3>
            <div className="list-header-right">
              <span className="count-badge">{filteredCylinders.length} Cylinders</span>
              <button type="button" className="btn-primary" onClick={handleAddNewCylinder}>
                + Add Cylinder
              </button>
              <TableToolbar
                storageKey="cylinders"
                prefKey="table.columns.cylinders"
                companyId={companyId}
                branchId={branchId}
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


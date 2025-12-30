import React, { useEffect, useMemo, useState } from 'react';
import './CylinderTestingModal.css';
import { useAuth } from '../../../../../core/context/AuthContext';
import cylinderService from '../../../../../core/services/cylinderService';

const formatDate = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const formatDateForInput = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const normalizeTestRow = (row) => ({
  ...row,
  test_id: row.test_id ?? row.id ?? row.cylinder_test_id,
  test_status: row.test_status ?? row.cylinder_test_status ?? row.status,
  test_date: row.test_date ?? row.cylinder_test_date ?? row.date,
  tester_name: row.tester_name ?? row.tester ?? row.inspector_name,
  tare_weight: row.tare_weight ?? row.cylinder_tare_weight ?? row.tare,
  reference_number: row.reference_number ?? row.ref_no ?? row.test_certificate_number,
  // optional fields (for edit)
  filling_permission_no: row.filling_permission_no ?? row.fillingPermissionNo ?? row.permission_number,
  permission_date: row.permission_date ?? row.permissionDate,
  permitted_filling_pressure: row.permitted_filling_pressure ?? row.permittedFillingPressure,
  water_filling_capacity: row.water_filling_capacity ?? row.waterFillingCapacity,
  rejection_date: row.rejection_date ?? row.rejectionDate,
  transfer_date: row.transfer_date ?? row.transferDate,
  remarks: row.remarks ?? row.test_remarks
});

const CylinderTestingModal = ({ cylinder, onClose }) => {
  const { user } = useAuth();
  const companyId = user?.company_id;
  const branchId = user?.branch_id;

  const [mode, setMode] = useState('list'); // 'list' | 'form'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [tests, setTests] = useState([]);
  const [editingTestId, setEditingTestId] = useState(null);

  const [formData, setFormData] = useState({
    test_status: '',
    test_date: '',
    reference_number: '',
    tester_name: '',
    filling_permission_no: '',
    permission_date: '',
    permitted_filling_pressure: '',
    tare_weight: '',
    water_filling_capacity: '',
    rejection_date: '',
    transfer_date: '',
    remarks: ''
  });

  const filteredAndSorted = useMemo(() => {
    const normalized = (tests || []).map(normalizeTestRow);
    return normalized.sort((a, b) => {
      const da = a.test_date ? new Date(a.test_date).getTime() : 0;
      const db = b.test_date ? new Date(b.test_date).getTime() : 0;
      return db - da;
    });
  }, [tests]);

  const fetchTests = async () => {
    if (!cylinder?.id || !companyId || !branchId) return;
    setIsLoading(true);
    setError('');
    try {
      const res = await cylinderService.getCylinderTests(cylinder.id, {
        company_id: companyId,
        branch_id: branchId
      });
      if (res.success) {
        setTests(res.data || []);
      }
    } catch (e) {
      setError(e.message || 'Failed to load testing details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cylinder?.id, companyId, branchId]);

  const handleAddClick = () => {
    setMode('form');
    setEditingTestId(null);
    setError('');
    setFormData((prev) => ({
      ...prev,
      test_status: '',
      test_date: '',
      reference_number: '',
      tester_name: '',
      filling_permission_no: '',
      permission_date: '',
      permitted_filling_pressure: '',
      tare_weight: '',
      water_filling_capacity: '',
      rejection_date: '',
      transfer_date: '',
      remarks: ''
    }));
  };

  const handleEditClick = (row) => {
    const r = normalizeTestRow(row);
    setEditingTestId(r.test_id ?? null);
    setMode('form');
    setError('');
    setFormData({
      test_status: r.test_status || '',
      test_date: r.test_date ? formatDateForInput(r.test_date) : '',
      reference_number: r.reference_number || '',
      tester_name: r.tester_name || '',
      filling_permission_no: r.filling_permission_no || '',
      permission_date: r.permission_date ? formatDateForInput(r.permission_date) : '',
      permitted_filling_pressure: r.permitted_filling_pressure || '',
      tare_weight: r.tare_weight ?? '',
      water_filling_capacity: r.water_filling_capacity ?? '',
      rejection_date: r.rejection_date ? formatDateForInput(r.rejection_date) : '',
      transfer_date: r.transfer_date ? formatDateForInput(r.transfer_date) : '',
      remarks: r.remarks || ''
    });
  };

  const handleDeleteClick = async (row) => {
    const r = normalizeTestRow(row);
    if (!r.test_id) {
      setError('Cannot delete: test_id is missing from API response.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this testing record?')) return;

    setIsLoading(true);
    setError('');
    try {
      await cylinderService.deleteCylinderTest(r.test_id, { company_id: companyId, branch_id: branchId });
      await fetchTests();
      alert('Testing record deleted successfully!');
    } catch (e) {
      setError(e.message || 'Failed to delete testing record');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!formData.test_status) return 'Test status is required';
    if (!formData.test_date) return 'Test date is required';
    if (!formData.tester_name) return 'Tester name is required';
    return '';
  };

  const handleSave = async () => {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const payload = {
        company_id: companyId,
        branch_id: branchId,
        test_status: formData.test_status,
        test_date: formData.test_date,
        reference_number: formData.reference_number || null,
        tester_name: formData.tester_name,
        filling_permission_no: formData.filling_permission_no || null,
        permission_date: formData.permission_date || null,
        permitted_filling_pressure: formData.permitted_filling_pressure || null,
        tare_weight: formData.tare_weight ? Number(formData.tare_weight) : null,
        water_filling_capacity: formData.water_filling_capacity ? Number(formData.water_filling_capacity) : null,
        rejection_date: formData.rejection_date || null,
        transfer_date: formData.transfer_date || null,
        remarks: formData.remarks || null
      };

      const res = editingTestId
        ? await cylinderService.updateCylinderTest(editingTestId, payload)
        : await cylinderService.createCylinderTest(cylinder.id, payload);

      if (res.success) {
        setMode('list');
        setEditingTestId(null);
        await fetchTests();
        alert(editingTestId ? 'Testing details updated successfully!' : 'Testing details saved successfully!');
      }
    } catch (e) {
      setError(e.message || 'Failed to save testing details');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content testing-modal" onClick={(e) => e.stopPropagation()}>
        <div className="testing-modal-header">
          <h2>
            {mode === 'list' ? 'Testing Details' : editingTestId ? 'Edit Testing Details' : 'Add Testing Details'}
          </h2>

          <div className="testing-modal-actions">
            {mode === 'list' && (
              <button className="btn-add-testing" onClick={handleAddClick} disabled={isLoading}>
                Add Testing
              </button>
            )}
            <button className="modal-close" onClick={onClose} disabled={isLoading}>
              ×
            </button>
          </div>
        </div>

        <div className="testing-modal-subtitle">
          <span className="subtitle-pill">
            Cylinder: <strong>{cylinder?.cylinder_code || cylinder?.barcode_number || cylinder?.id}</strong>
          </span>
        </div>

        <div className="testing-modal-body">
          {error && <div className="testing-error">{error}</div>}

          {isLoading && mode === 'list' ? (
            <div className="testing-loading">Loading...</div>
          ) : mode === 'list' ? (
            <div className="testing-table-wrapper">
              <table className="testing-table">
                <thead>
                  <tr>
                    <th>Test Status</th>
                    <th>Test Date</th>
                    <th>Tester Name</th>
                    <th>Cylinder Tare Weight</th>
                    <th className="testing-actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSorted.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="testing-empty">
                        No testing history found.
                      </td>
                    </tr>
                  ) : (
                    filteredAndSorted.map((row) => (
                      <tr key={row.test_id ?? `${row.test_status}-${row.test_date}-${row.tester_name}`}>
                        <td>{row.test_status || '-'}</td>
                        <td>{formatDate(row.test_date) || '-'}</td>
                        <td>{row.tester_name || '-'}</td>
                        <td>{row.tare_weight ?? '-'}</td>
                        <td className="testing-actions-cell">
                          <button
                            type="button"
                            className="btn-action-icon"
                            title="Edit"
                            onClick={() => handleEditClick(row)}
                            disabled={isLoading}
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="btn-action-icon danger"
                            title="Delete"
                            onClick={() => handleDeleteClick(row)}
                            disabled={isLoading}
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
          ) : (
            <div className="testing-form">
              <div className="testing-form-grid">
                <div className="form-group">
                  <label> Cylinder Test Status *</label>
                  <input
                    name="test_status"
                    value={formData.test_status}
                    onChange={handleFormChange}
                    placeholder="e.g., FINE"
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Cylinder Test Date *</label>
                  <input
                    type="date"
                    name="test_date"
                    value={formatDateForInput(formData.test_date)}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Reference Number</label>
                  <input
                    name="reference_number"
                    value={formData.reference_number}
                    onChange={handleFormChange}
                    placeholder="e.g., REF-123"
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Tester Name *</label>
                  <input
                    name="tester_name"
                    value={formData.tester_name}
                    onChange={handleFormChange}
                    placeholder="e.g., SGL"
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Filling Permission No</label>
                  <input
                    name="filling_permission_no"
                    value={formData.filling_permission_no}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Permission Date</label>
                  <input
                    type="date"
                    name="permission_date"
                    value={formatDateForInput(formData.permission_date)}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Permitted Filling Pressure</label>
                  <input
                    name="permitted_filling_pressure"
                    value={formData.permitted_filling_pressure}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Tare Weight</label>
                  <input
                    name="tare_weight"
                    value={formData.tare_weight}
                    onChange={handleFormChange}
                    placeholder="e.g., 45.1"
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Water Filling Capacity</label>
                  <input
                    name="water_filling_capacity"
                    value={formData.water_filling_capacity}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Rejection Date</label>
                  <input
                    type="date"
                    name="rejection_date"
                    value={formatDateForInput(formData.rejection_date)}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label> Transfer Date</label>
                  <input
                    type="date"
                    name="transfer_date"
                    value={formatDateForInput(formData.transfer_date)}
                    onChange={handleFormChange}
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group full">
                  <label> Remarks</label>
                  <textarea
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleFormChange}
                    rows={3}
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="testing-modal-footer">
          {mode === 'form' ? (
            <>
              <button
                className="btn-cancel"
                onClick={() => {
                  setMode('list');
                  setEditingTestId(null);
                  setError('');
                }}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button className="btn-save" onClick={handleSave} disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button className="btn-cancel" onClick={onClose} disabled={isLoading}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CylinderTestingModal;



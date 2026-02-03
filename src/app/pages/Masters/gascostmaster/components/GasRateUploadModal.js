import React from 'react';
import { useAuth } from '../../../../../core/context/AuthContext';
import partyGasRateService from '../../../../../core/services/partyGasRateService';
import './GasRateUploadModal.css';

const REQUIRED_HEADERS = ['gas_code', 'uom_code', 'ownership_type', 'rate', 'effective_from'];
const OPTIONAL_HEADERS = ['party_code', 'cylinder_family_code', 'currency', 'effective_to'];

function downloadCsvTemplate() {
  const headers = [...REQUIRED_HEADERS, ...OPTIONAL_HEADERS];
  const sampleRows = [
    // Default OWN rate (party_code blank)
    ['O2', 'KG', 'OWN', '120.50', '2026-04-01', '', 'FAM-01', 'INR', ''],
    // PARTY rate for a specific party (party_code provided)
    ['O2', 'KG', 'PARTY', '135.00', '2026-04-01', 'P-01', '', 'INR', '2026-12-31']
  ];

  let csv = `${headers.join(',')}\n`;
  sampleRows.forEach((r) => {
    // Basic escaping for commas/quotes/newlines
    const row = r.map((cell) => {
      const s = cell == null ? '' : String(cell);
      if (/[,"\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    });
    csv += `${row.join(',')}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', 'gas_cost_upload_template.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function GasRateUploadModal({ onClose, onUploadSuccess }) {
  const { user } = useAuth();
  const [file, setFile] = React.useState(null);
  const [branchId, setBranchId] = React.useState(user?.branch_id ? String(user.branch_id) : '');
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [result, setResult] = React.useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    if (!selected) return;
    const ext = selected.name.substring(selected.name.lastIndexOf('.')).toLowerCase();
    if (ext !== '.csv') {
      alert('Please upload a valid CSV file (.csv) only.');
      return;
    }
    setFile(selected);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a CSV file first.');
      return;
    }
    setIsUploading(true);
    setUploadProgress(0);
    setResult(null);

    // Progress simulation (same pattern as CylinderUploadModal)
    const t = setInterval(() => {
      setUploadProgress((p) => (p >= 90 ? 90 : p + 10));
    }, 250);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (String(branchId || '').trim()) formData.append('branch_id', String(branchId).trim());

      const res = await partyGasRateService.uploadPartyGasRatesCsv(formData);
      clearInterval(t);
      setUploadProgress(100);

      const data = res?.data || {};
      const inserted = Number(data.inserted ?? 0);
      const failed = Number(data.failed ?? 0);
      const total = Number(data.total ?? inserted + failed);

      setResult({
        success: true,
        message: res?.message || 'Upload complete.',
        data
      });

      if (inserted > 0) onUploadSuccess?.();

      alert(`Upload complete.\n\nTotal: ${total}\nInserted: ${inserted}\nFailed: ${failed}`);

      // If nothing failed, close like CylinderUploadModal.
      if (failed === 0) onClose?.();
    } catch (e) {
      clearInterval(t);
      setUploadProgress(0);
      setResult({
        success: false,
        message: e?.message || 'Failed to upload gas rates'
      });
      alert(`Upload Failed: ${e?.message || 'Failed to upload gas rates'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const errors = result?.data?.errors || [];

  return (
    <div className="gasrate-upload-overlay" onClick={onClose}>
      <div className="gasrate-upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gasrate-upload-header">
          <h2>Upload Gas Cost (CSV)</h2>
          <button className="gasrate-upload-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="gasrate-upload-body">
          <div className="gasrate-upload-instructions">
            <h4>📋 Instructions:</h4>
            <ul>
              <li>Download the template to get the exact headers</li>
              <li>Fill your data and delete sample rows before upload</li>
              <li>Supported format: CSV (.csv) only</li>
              <li>
                <strong>branch_id</strong> is optional and only needed if your JWT doesn’t contain branch_id and your CSV
                uses <strong>party_code</strong>
              </li>
            </ul>
            <div className="gasrate-template-fields">
              <h5>📝 Required Columns:</h5>
              {REQUIRED_HEADERS.map((h) => (
                <span key={h} className="gasrate-field-tag">
                  {h}
                </span>
              ))}
            </div>
            <div className="gasrate-template-fields">
              <h5>📝 Optional Columns:</h5>
              {OPTIONAL_HEADERS.map((h) => (
                <span key={h} className="gasrate-field-tag optional">
                  {h}
                </span>
              ))}
            </div>
          </div>

          <button className="gasrate-btn-download-template" onClick={downloadCsvTemplate} disabled={isUploading}>
            📥 Download Template
          </button>

          <div className="gasrate-branch">
            <label>Branch ID (optional)</label>
            <input
              type="text"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              placeholder="Leave blank unless required by API"
              disabled={isUploading}
            />
          </div>

          <div className="file-upload-section">
            <div className="file-input-wrapper">
              <input type="file" id="fileInput" accept=".csv" onChange={handleFileChange} disabled={isUploading} />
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
                    <span>Click to select CSV file</span>
                  </>
                )}
              </label>
            </div>

            {isUploading && (
              <div className="upload-progress">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                </div>
                <span className="progress-text">{uploadProgress}%</span>
              </div>
            )}
          </div>

          {result?.success && errors.length > 0 ? (
            <div className="gasrate-upload-results">
              <h4>Failed Rows ({errors.length})</h4>
              <div className="gasrate-errors-table-wrap">
                <table className="gasrate-errors-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Party</th>
                      <th>Gas</th>
                      <th>Cylinder Family</th>
                      <th>UOM</th>
                      <th>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errors.map((er, idx) => (
                      <tr key={`${er.row ?? idx}-${idx}`}>
                        <td>{er.row ?? '-'}</td>
                        <td>{er.party_code ?? '-'}</td>
                        <td>{er.gas_code ?? '-'}</td>
                        <td>{er.cylinder_family_code ?? '-'}</td>
                        <td>{er.uom_code ?? '-'}</td>
                        <td className="err">{er.error ?? 'Failed'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {result && !result.success ? <div className="gasrate-upload-error">{result.message}</div> : null}
        </div>

        <div className="gasrate-upload-footer">
          <button className="gasrate-btn-cancel" onClick={onClose} disabled={isUploading}>
            Close
          </button>
          <button className="gasrate-btn-upload" onClick={handleUpload} disabled={!file || isUploading}>
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
}


import React from 'react';
import partyService from '../../../../../core/services/partyService';
import './PartyUploadModal.css';

const REQUIRED_HEADERS = ['company_id', 'branch_id', 'party_code', 'party_name'];
const CATEGORY_HEADER = 'party_category'; // recommended for UI validations
const OPTIONAL_NOTE =
  'Address/contact columns are optional, but if you include any address fields then address_type + address1 must be present.';
const ADDRESS_TYPES = ['Billing', 'Shipping', 'Registered', 'Office', 'Plant', 'Other'];

function parseCsv(text) {
  // Simple RFC4180-ish CSV parser supporting quotes and commas/newlines inside quotes.
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === ',') {
      row.push(cell);
      cell = '';
      continue;
    }

    if (ch === '\n') {
      row.push(cell);
      cell = '';
      // Trim possible \r from Windows line endings in last cell
      row = row.map((x) => (typeof x === 'string' ? x.replace(/\r$/, '') : x));
      if (row.some((x) => String(x || '').trim() !== '')) rows.push(row);
      row = [];
      continue;
    }

    cell += ch;
  }

  // flush
  if (cell.length || row.length) {
    row.push(cell);
    row = row.map((x) => (typeof x === 'string' ? x.replace(/\r$/, '') : x));
    if (row.some((x) => String(x || '').trim() !== '')) rows.push(row);
  }

  return rows;
}

function normalizeHeader(h) {
  return String(h || '').trim().toLowerCase();
}

function downloadTemplate() {
  // Served from CRA public folder
  const link = document.createElement('a');
  link.href = `${process.env.PUBLIC_URL || ''}/docs/PARTY_BULK_UPLOAD_TEMPLATE.csv`;
  link.download = 'PARTY_BULK_UPLOAD_TEMPLATE.csv';
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function PartyUploadModal({ onClose, onUploadSuccess }) {
  const [file, setFile] = React.useState(null);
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

    // Progress simulation (same pattern as other upload modals)
    const t = setInterval(() => {
      setUploadProgress((p) => (p >= 90 ? 90 : p + 10));
    }, 250);

    try {
      // Client-side prevalidation for category-driven fields (Company vs Individual) + address rule
      const csvText = await file.text();
      const rows = parseCsv(csvText || '');
      if (!rows.length) {
        clearInterval(t);
        setUploadProgress(0);
        setResult({ success: false, message: 'CSV is empty.' });
        alert('CSV is empty.');
        return;
      }

      const headerRow = rows[0] || [];
      const headers = headerRow.map(normalizeHeader);
      const idxOf = (key) => headers.indexOf(normalizeHeader(key));
      const hasCol = (key) => idxOf(key) >= 0;
      const get = (r, key) => {
        const idx = idxOf(key);
        if (idx < 0) return '';
        return String(r[idx] ?? '').trim();
      };

      const missing = REQUIRED_HEADERS.filter((h) => !hasCol(h));
      if (missing.length) {
        clearInterval(t);
        setUploadProgress(0);
        const msg = `Missing required column(s): ${missing.join(', ')}`;
        setResult({ success: false, message: msg });
        alert(msg);
        return;
      }

      const companyFields = ['company_category_id', 'gst_type_id', 'gstn', 'cin_no', 'msme_no', 'msme_type_id', 'udyam_no'];
      const individualFields = ['aadhar_no']; // PAN can be present for both in the UI
      const addressFields = ['address_type', 'address1', 'address2', 'address3', 'country', 'state', 'city', 'pincode'];

      const preErrors = [];
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i] || [];
        const rowNo = i + 1; // CSV line number (1-based, header = 1)
        const partyCode = get(r, 'party_code') || '-';

        const category = (get(r, CATEGORY_HEADER) || '').trim().toLowerCase();
        const hasAnyCompanyField = companyFields.some((k) => get(r, k));
        const hasAnyIndividualField = individualFields.some((k) => get(r, k));

        // Address rule: if any address fields present, require address_type + address1
        const hasAnyAddress = addressFields.some((k) => get(r, k));
        if (hasAnyAddress) {
          const at = get(r, 'address_type');
          const a1 = get(r, 'address1');
          if (!at || !a1) {
            preErrors.push({
              row: rowNo,
              party_code: partyCode,
              error: 'Address fields present but address_type and/or address1 missing.'
            });
          } else if (!ADDRESS_TYPES.map((x) => x.toLowerCase()).includes(at.toLowerCase())) {
            preErrors.push({
              row: rowNo,
              party_code: partyCode,
              error: `Invalid address_type "${at}". Allowed: ${ADDRESS_TYPES.join(', ')}`
            });
          }
        }

        const categoryColPresent = hasCol(CATEGORY_HEADER);
        const needsCategory = hasAnyCompanyField || hasAnyIndividualField;
        if ((categoryColPresent || needsCategory) && !category) {
          preErrors.push({
            row: rowNo,
            party_code: partyCode,
            error: 'party_category is required when using category-specific fields (Company/Individual).'
          });
        }

        if (category) {
          if (category !== 'company' && category !== 'individual') {
            preErrors.push({
              row: rowNo,
              party_code: partyCode,
              error: `Invalid party_category "${category}". Use Company or Individual.`
            });
          } else if (category === 'individual' && hasAnyCompanyField) {
            preErrors.push({
              row: rowNo,
              party_code: partyCode,
              error:
                'party_category=Individual but company fields were provided (company_category_id/gst_type_id/gstn/cin_no/msme_no/msme_type_id/udyam_no).'
            });
          } else if (category === 'company' && hasAnyIndividualField) {
            preErrors.push({
              row: rowNo,
              party_code: partyCode,
              error: 'party_category=Company but individual fields were provided (aadhar_no).'
            });
          }
        }
      }

      if (preErrors.length) {
        clearInterval(t);
        setUploadProgress(0);
        setResult({
          success: false,
          message: 'CSV validation failed. Fix the issues and re-upload.',
          data: { total: rows.length - 1, inserted: 0, updated: 0, failed: preErrors.length, errors: preErrors }
        });
        alert(`CSV validation failed.\n\nFailed rows: ${preErrors.length}\nPlease fix and re-upload.`);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const res = await partyService.uploadPartiesCsv(formData);
      clearInterval(t);
      setUploadProgress(100);

      const data = res?.data || {};
      const total = Number(data.total ?? 0);
      const inserted = Number(data.inserted ?? 0);
      const updated = Number(data.updated ?? 0);
      const failed = Number(data.failed ?? 0);
      const errors = Array.isArray(data.errors) ? data.errors : [];

      setResult({
        success: true,
        message: res?.message || 'Upload complete.',
        data
      });

      if (inserted > 0 || updated > 0) onUploadSuccess?.();

      const errorPreview = errors
        .slice(0, 5)
        .map((er) => `Row ${er.row ?? '-'} (${er.party_code ?? '-'}): ${er.error ?? er.message ?? 'Failed'}`)
        .join('\n');

      alert(
        `Upload complete.\n\n` +
          `Total: ${total}\n` +
          `Inserted: ${inserted}\n` +
          `Updated: ${updated}\n` +
          `Failed: ${failed}` +
          (failed > 0
            ? `\n\nFailure reason(s):\n${errorPreview}` + (errors.length > 5 ? `\n...and ${errors.length - 5} more` : '')
            : '')
      );

      // If nothing failed, close.
      if (failed === 0) onClose?.();
    } catch (e) {
      clearInterval(t);
      setUploadProgress(0);
      setResult({
        success: false,
        message: e?.message || 'Failed to upload parties'
      });
      alert(`Upload Failed: ${e?.message || 'Failed to upload parties'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const errors = result?.data?.errors || [];
  const summary = result?.data || null;

  return (
    <div className="party-upload-overlay" onClick={onClose}>
      <div className="party-upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="party-upload-header">
          <h2>Upload Parties (CSV)</h2>
          <button className="party-upload-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="party-upload-body">
          <div className="party-upload-instructions">
            <h4>📋 Instructions:</h4>
            <ul>
              <li>Download the template to get the exact headers</li>
              <li>Fill your data and delete sample rows before upload</li>
              <li>Supported format: CSV (.csv) only</li>
              <li>
                <strong>Minimum required columns:</strong> {REQUIRED_HEADERS.join(', ')}
              </li>
              <li>
                <strong>Recommended:</strong> include <strong>{CATEGORY_HEADER}</strong> with value <strong>Company</strong> or{' '}
                <strong>Individual</strong>. The UI validates category-specific fields.
              </li>
              <li>{OPTIONAL_NOTE}</li>
              <li>
                <strong>Allowed address_type:</strong> {ADDRESS_TYPES.join(', ')}
              </li>
            </ul>
          </div>

          <button className="party-btn-download-template" onClick={downloadTemplate} disabled={isUploading}>
            📥 Download Template
          </button>

          <div className="file-upload-section">
            <div className="file-input-wrapper">
              <input type="file" id="partyFileInput" accept=".csv" onChange={handleFileChange} disabled={isUploading} />
              <label htmlFor="partyFileInput" className="file-input-label">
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

          {result?.success && summary ? (
            <div className="party-upload-summary">
              <div className="party-summary-item">
                <span>Total</span>
                <strong>{Number(summary.total ?? 0)}</strong>
              </div>
              <div className="party-summary-item ok">
                <span>Inserted</span>
                <strong>{Number(summary.inserted ?? 0)}</strong>
              </div>
              <div className="party-summary-item ok">
                <span>Updated</span>
                <strong>{Number(summary.updated ?? 0)}</strong>
              </div>
              <div className="party-summary-item bad">
                <span>Failed</span>
                <strong>{Number(summary.failed ?? 0)}</strong>
              </div>
            </div>
          ) : null}

          {errors.length > 0 ? (
            <div className="party-upload-results">
              <h4>Failed Rows ({errors.length})</h4>
              <div className="party-errors-table-wrap">
                <table className="party-errors-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Party Code</th>
                      <th>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errors.map((er, idx) => (
                      <tr key={`${er.row ?? idx}-${idx}`}>
                        <td>{er.row ?? '-'}</td>
                        <td>{er.party_code ?? '-'}</td>
                        <td className="err">{er.error ?? er.message ?? 'Failed'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="party-upload-hint">Fix the CSV and re-upload (upsert is safe).</div>
            </div>
          ) : null}

          {result && !result.success ? <div className="party-upload-error">{result.message}</div> : null}
        </div>

        <div className="party-upload-footer">
          <button className="party-btn-cancel" onClick={onClose} disabled={isUploading}>
            Close
          </button>
          <button className="party-btn-upload" onClick={handleUpload} disabled={!file || isUploading}>
            {isUploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  );
}


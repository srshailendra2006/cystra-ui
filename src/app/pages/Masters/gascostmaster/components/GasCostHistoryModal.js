import React from 'react';
import './GasCostHistoryModal.css';

function fmt(v) {
  if (!v) return '-';
  const s = String(v);
  if (s.startsWith('9999-12-31')) return 'Open-ended';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleString();
}

function statusLabel(r) {
  const openEnded = !r.effective_to || String(r.effective_to).startsWith('9999-12-31');
  if (r.is_active) return openEnded ? 'Active (Open-ended)' : 'Active';
  return openEnded ? 'Closed' : 'Closed';
}

export default function GasCostHistoryModal({ title, rows, onClose }) {
  return (
    <div className="gch-overlay" onClick={onClose}>
      <div className="gch-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gch-header">
          <h2>{title || 'Gas Cost History'}</h2>
          <button type="button" className="gch-close" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        <div className="gch-body">
          <table className="gch-table">
            <thead>
              <tr>
                <th>Rate</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows && rows.length ? (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="num">{r.rate == null ? '-' : String(r.rate)}</td>
                    <td>{fmt(r.effective_from)}</td>
                    <td>{fmt(r.effective_to)}</td>
                    <td>{statusLabel(r)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="empty">
                    No history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


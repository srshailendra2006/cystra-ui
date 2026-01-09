import React from 'react';
import './GasMixtureMaster.css';

export default function GasMixtureMaster() {
  return (
    <div className="gas-mixture-master">
      <div className="gas-mixture-header">
        <h1>Gas Mixture</h1>
        <p className="gas-mixture-subtitle">Manage gas mixture master data</p>
      </div>

      <div className="gas-mixture-content">
        <div className="gas-mixture-empty">
          <span className="gas-mixture-empty-icon">🧫</span>
          <p>Coming soon…</p>
          <span className="gas-mixture-empty-hint">
            Share the API endpoints + required fields and I’ll build this page like Cylinders/Parties.
          </span>
        </div>
      </div>
    </div>
  );
}


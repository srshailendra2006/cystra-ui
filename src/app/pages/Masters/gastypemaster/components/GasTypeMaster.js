import React from 'react';
import './GasTypeMaster.css';

export default function GasTypeMaster() {
  return (
    <div className="gast-master">
      <div className="gast-header">
        <h1>Gas Type</h1>
        <p className="gast-subtitle">Manage gas type master data</p>
      </div>

      <div className="gast-content">
        <div className="gast-empty">
          <span className="gast-empty-icon">🏷️</span>
          <p>Coming soon…</p>
          <span className="gast-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


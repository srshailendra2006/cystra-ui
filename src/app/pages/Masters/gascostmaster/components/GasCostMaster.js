import React from 'react';
import './GasCostMaster.css';

export default function GasCostMaster() {
  return (
    <div className="gascost-master">
      <div className="gascost-header">
        <h1>Gas Cost</h1>
        <p className="gascost-subtitle">Manage gas cost master data</p>
      </div>

      <div className="gascost-content">
        <div className="gascost-empty">
          <span className="gascost-empty-icon">💰</span>
          <p>Coming soon…</p>
          <span className="gascost-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


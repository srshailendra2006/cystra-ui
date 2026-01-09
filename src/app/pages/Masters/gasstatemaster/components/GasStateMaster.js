import React from 'react';
import './GasStateMaster.css';

export default function GasStateMaster() {
  return (
    <div className="gass-master">
      <div className="gass-header">
        <h1>Gas State</h1>
        <p className="gass-subtitle">Manage gas state master data</p>
      </div>

      <div className="gass-content">
        <div className="gass-empty">
          <span className="gass-empty-icon">🌡️</span>
          <p>Coming soon…</p>
          <span className="gass-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


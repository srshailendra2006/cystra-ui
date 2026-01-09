import React from 'react';
import './CylinderAssetMaster.css';

export default function CylinderAssetMaster() {
  return (
    <div className="cylasset-master">
      <div className="cylasset-header">
        <h1>Cylinder Assets</h1>
        <p className="cylasset-subtitle">Manage cylinder asset master data</p>
      </div>

      <div className="cylasset-content">
        <div className="cylasset-empty">
          <span className="cylasset-empty-icon">🏷️</span>
          <p>Coming soon…</p>
          <span className="cylasset-empty-hint">
            Share the API endpoints + required fields and I’ll build this page like Cylinder/Parties.
          </span>
        </div>
      </div>
    </div>
  );
}


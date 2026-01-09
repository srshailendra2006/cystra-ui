import React from 'react';
import './GasMixtureComponentMaster.css';

export default function GasMixtureComponentMaster() {
  return (
    <div className="gmc-master">
      <div className="gmc-header">
        <h1>Gas Mixture Component</h1>
        <p className="gmc-subtitle">Manage mixture components used in gas mixtures</p>
      </div>

      <div className="gmc-content">
        <div className="gmc-empty">
          <span className="gmc-empty-icon">🧩</span>
          <p>Coming soon…</p>
          <span className="gmc-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


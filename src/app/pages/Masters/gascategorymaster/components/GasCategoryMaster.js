import React from 'react';
import './GasCategoryMaster.css';

export default function GasCategoryMaster() {
  return (
    <div className="gascat-master">
      <div className="gascat-header">
        <h1>Gas Category</h1>
        <p className="gascat-subtitle">Manage gas category master data</p>
      </div>

      <div className="gascat-content">
        <div className="gascat-empty">
          <span className="gascat-empty-icon">🗂️</span>
          <p>Coming soon…</p>
          <span className="gascat-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


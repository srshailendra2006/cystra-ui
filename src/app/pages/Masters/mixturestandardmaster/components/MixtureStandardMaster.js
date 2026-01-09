import React from 'react';
import './MixtureStandardMaster.css';

export default function MixtureStandardMaster() {
  return (
    <div className="msm-master">
      <div className="msm-header">
        <h1>Mixture Standard</h1>
        <p className="msm-subtitle">Manage standard definitions for gas mixtures</p>
      </div>

      <div className="msm-content">
        <div className="msm-empty">
          <span className="msm-empty-icon">📏</span>
          <p>Coming soon…</p>
          <span className="msm-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


import React from 'react';
import './TransporterMaster.css';

export default function TransporterMaster() {
  return (
    <div className="trn-master">
      <div className="trn-header">
        <h1>Transporter Master</h1>
        <p className="trn-subtitle">Manage transporters and carrier partners</p>
      </div>

      <div className="trn-content">
        <div className="trn-empty">
          <span className="trn-empty-icon">🏢</span>
          <p>Coming soon…</p>
          <span className="trn-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


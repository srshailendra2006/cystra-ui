import React from 'react';
import './DeliveryModeMaster.css';

export default function DeliveryModeMaster() {
  return (
    <div className="dlv-master">
      <div className="dlv-header">
        <h1>Delivery Mode Master</h1>
        <p className="dlv-subtitle">Manage delivery modes</p>
      </div>

      <div className="dlv-content">
        <div className="dlv-empty">
          <span className="dlv-empty-icon">📦</span>
          <p>Coming soon…</p>
          <span className="dlv-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


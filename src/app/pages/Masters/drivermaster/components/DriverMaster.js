import React from 'react';
import './DriverMaster.css';

export default function DriverMaster() {
  return (
    <div className="drv-master">
      <div className="drv-header">
        <h1>Driver Master</h1>
        <p className="drv-subtitle">Manage driver master data</p>
      </div>

      <div className="drv-content">
        <div className="drv-empty">
          <span className="drv-empty-icon">👨‍✈️</span>
          <p>Coming soon…</p>
          <span className="drv-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


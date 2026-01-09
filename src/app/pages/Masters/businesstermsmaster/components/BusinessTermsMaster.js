import React from 'react';
import './BusinessTermsMaster.css';

export default function BusinessTermsMaster() {
  return (
    <div className="btm-master">
      <div className="btm-header">
        <h1>Business Terms and Condition</h1>
        <p className="btm-subtitle">Manage reusable business terms & conditions</p>
      </div>

      <div className="btm-content">
        <div className="btm-empty">
          <span className="btm-empty-icon">📜</span>
          <p>Coming soon…</p>
          <span className="btm-empty-hint">
            Share the API endpoints + required fields and I’ll build this page like other Masters.
          </span>
        </div>
      </div>
    </div>
  );
}


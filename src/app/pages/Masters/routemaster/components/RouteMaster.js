import React from 'react';
import './RouteMaster.css';

export default function RouteMaster() {
  return (
    <div className="rt-master">
      <div className="rt-header">
        <h1>Route Master</h1>
        <p className="rt-subtitle">Manage transport routes</p>
      </div>

      <div className="rt-content">
        <div className="rt-empty">
          <span className="rt-empty-icon">🗺️</span>
          <p>Coming soon…</p>
          <span className="rt-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


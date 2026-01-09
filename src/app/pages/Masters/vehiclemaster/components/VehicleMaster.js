import React from 'react';
import './VehicleMaster.css';

export default function VehicleMaster() {
  return (
    <div className="veh-master">
      <div className="veh-header">
        <h1>Vehicle Master</h1>
        <p className="veh-subtitle">Manage vehicles used for logistics and transport</p>
      </div>

      <div className="veh-content">
        <div className="veh-empty">
          <span className="veh-empty-icon">🚚</span>
          <p>Coming soon…</p>
          <span className="veh-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


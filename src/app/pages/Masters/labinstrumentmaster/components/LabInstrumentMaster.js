import React from 'react';
import '../../analysisparametermaster/components/AnalysisParameterMaster.css';

export default function LabInstrumentMaster() {
  return (
    <div className="qalab-page">
      <div className="qalab-header">
        <h1>Lab Instrument Master</h1>
        <p className="qalab-subtitle">Manage lab instruments</p>
      </div>
      <div className="qalab-card">
        <div className="qalab-empty">
          <span className="qalab-empty-icon">🔬</span>
          <p>Coming soon…</p>
          <span className="qalab-empty-hint">Share the API endpoints + required fields to build this page.</span>
        </div>
      </div>
    </div>
  );
}


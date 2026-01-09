import React from 'react';
import './AccountDashboard.css';

export default function AccountDashboard() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Account Dashboard</h1>
        <p className="acct-subtitle">Overview of accounting metrics</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">📊</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share the APIs + KPIs you want here and I’ll implement the dashboard.</span>
        </div>
      </div>
    </div>
  );
}


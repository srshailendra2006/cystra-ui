import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function Invoices() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Invoices</h1>
        <p className="acct-subtitle">Manage invoices</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">🧾</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share invoice APIs + fields (party, items, taxes, totals, status).</span>
        </div>
      </div>
    </div>
  );
}


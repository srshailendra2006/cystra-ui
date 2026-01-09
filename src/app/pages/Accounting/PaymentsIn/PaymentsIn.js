import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function PaymentsIn() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Payments In</h1>
        <p className="acct-subtitle">Track incoming payments</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">⬅️</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share payments-in APIs + fields and I’ll build this page.</span>
        </div>
      </div>
    </div>
  );
}


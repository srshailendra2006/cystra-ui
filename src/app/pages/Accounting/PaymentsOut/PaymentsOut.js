import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function PaymentsOut() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Payments Out</h1>
        <p className="acct-subtitle">Track outgoing payments</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">➡️</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share payments-out APIs + fields and I’ll build this page.</span>
        </div>
      </div>
    </div>
  );
}


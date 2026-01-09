import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function DebitNotes() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Debit Notes</h1>
        <p className="acct-subtitle">Manage debit notes</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">➖</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share debit note APIs + fields and I’ll build this page.</span>
        </div>
      </div>
    </div>
  );
}


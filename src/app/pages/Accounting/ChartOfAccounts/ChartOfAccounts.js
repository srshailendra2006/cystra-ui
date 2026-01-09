import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function ChartOfAccounts() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Chart of Accounts</h1>
        <p className="acct-subtitle">Manage your ledger accounts</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">🧮</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share COA APIs + fields (account code, name, type, parent, etc.).</span>
        </div>
      </div>
    </div>
  );
}


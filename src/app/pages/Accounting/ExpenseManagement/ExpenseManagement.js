import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function ExpenseManagement() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Expense Management</h1>
        <p className="acct-subtitle">Track and manage expenses</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">💸</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share expense APIs + fields (category, amount, vendor, date, attachments).</span>
        </div>
      </div>
    </div>
  );
}


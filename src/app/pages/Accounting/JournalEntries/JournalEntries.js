import React from 'react';
import '../AccountDashboard/AccountDashboard.css';

export default function JournalEntries() {
  return (
    <div className="acct-page">
      <div className="acct-header">
        <h1>Journal Entries</h1>
        <p className="acct-subtitle">Create and review journal entries</p>
      </div>
      <div className="acct-card">
        <div className="acct-empty">
          <span className="acct-empty-icon">📓</span>
          <p>Coming soon…</p>
          <span className="acct-empty-hint">Share JE APIs + required fields (date, lines, debit/credit, narration).</span>
        </div>
      </div>
    </div>
  );
}


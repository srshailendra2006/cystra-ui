import React from 'react';
import './GasProductMaster.css';

export default function GasProductMaster() {
  return (
    <div className="gas-product-master">
      <div className="gas-product-header">
        <h1>Gas and Product</h1>
        <p className="gas-product-subtitle">Manage gas and product master data</p>
      </div>

      <div className="gas-product-content">
        <div className="gas-product-empty">
          <span className="gas-product-empty-icon">🧪</span>
          <p>Coming soon…</p>
          <span className="gas-product-empty-hint">
            Tell me the API endpoints + required fields and I’ll build this page like Cylinders/Parties.
          </span>
        </div>
      </div>
    </div>
  );
}


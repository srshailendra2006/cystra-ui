import React from 'react';
import './GasTypeForm.css';

const DEFAULTS = {
  gas_code: '',
  gas_name: '',
  gas_category_id: '',
  unit_of_measure_id: '',
  is_system_defined: false,
  // Required by API (full update SP)
  gas_state: 'GAS',
  is_flammable: false,
  is_toxic: false,
  is_oxidizer: false,
  is_mixture: false,
  is_active: true
};

export default function GasTypeForm({
  selectedGasType,
  onSubmit,
  onClose,
  resetSeq = 0,
  gasCategories = [],
  unitOfMeasures = [],
  allowSystemDefined = false
}) {
  const [formData, setFormData] = React.useState(DEFAULTS);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    setFormData(DEFAULTS);
    setError('');
  }, [resetSeq]);

  // Keep this AFTER resetSeq effect so the initial mount reset does not overwrite edit-prefill.
  React.useEffect(() => {
    if (selectedGasType) {
      setFormData({
        ...DEFAULTS,
        ...selectedGasType,
        gas_category_id: selectedGasType.gas_category_id ?? '',
        unit_of_measure_id: selectedGasType.unit_of_measure_id ?? '',
        is_system_defined: !!selectedGasType.is_system_defined,
        // Preserve required fields if present on edit
        gas_state: selectedGasType.gas_state ?? DEFAULTS.gas_state,
        is_flammable: !!selectedGasType.is_flammable,
        is_toxic: !!selectedGasType.is_toxic,
        is_oxidizer: !!selectedGasType.is_oxidizer,
        is_mixture: !!selectedGasType.is_mixture,
        is_active: selectedGasType.is_active == null ? true : !!selectedGasType.is_active
      });
    } else {
      setFormData(DEFAULTS);
    }
    setError('');
  }, [selectedGasType]);

  const setField = (k, v) => setFormData((s) => ({ ...s, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const missing =
      !String(formData.gas_code || '').trim() ||
      !String(formData.gas_name || '').trim() ||
      String(formData.gas_category_id || '').trim() === '' ||
      String(formData.unit_of_measure_id || '').trim() === '';

    if (missing) {
      setError('Gas Code, Gas Name, Gas Category, and Unit Of Measure are required.');
      return;
    }

    const payload = {
      gas_code: String(formData.gas_code || '').trim(),
      gas_name: String(formData.gas_name || '').trim(),
      gas_category_id: Number(formData.gas_category_id),
      unit_of_measure_id: Number(formData.unit_of_measure_id),
      // Hybrid behavior: allow admins to create System-defined, else force Company-defined.
      is_system_defined: allowSystemDefined ? !!formData.is_system_defined : false,
      // API requires gas_state on every PUT (full update). Keep it implicit (hidden) unless you want it in UI.
      gas_state: String(formData.gas_state || selectedGasType?.gas_state || DEFAULTS.gas_state),
      // API requires these flags on every PUT (full update). Keep them implicit (hidden) unless you want them in UI.
      is_flammable: !!formData.is_flammable,
      is_toxic: !!formData.is_toxic,
      is_oxidizer: !!formData.is_oxidizer,
      is_mixture: !!formData.is_mixture,
      is_active: !!formData.is_active
    };

    await onSubmit(payload);
  };

  return (
    <form className="gt-form" onSubmit={handleSave}>
      <div className="form-header">
        <h3>{selectedGasType?.id ? 'Edit Gas Type' : 'Add Gas Type'}</h3>
        <button type="button" className="form-header-close-btn" onClick={onClose} title="Close">
          ✕
        </button>
      </div>

      {error ? <div className="gt-error">{error}</div> : null}

      <div className="gt-grid">
        {allowSystemDefined ? (
          <div className="gt-field">
            <label>Scope</label>
            <select
              className="gt-select"
              value={formData.is_system_defined ? 'system' : 'company'}
              onChange={(e) => setField('is_system_defined', e.target.value === 'system')}
            >
              <option value="company">Company</option>
              <option value="system">System (Global)</option>
            </select>
          </div>
        ) : null}

        <div className="gt-field">
          <label>Gas Code *</label>
          <input value={formData.gas_code} onChange={(e) => setField('gas_code', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>Gas Name *</label>
          <input value={formData.gas_name} onChange={(e) => setField('gas_name', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>Gas Category *</label>
          <select
            className="gt-select"
            value={formData.gas_category_id}
            onChange={(e) => setField('gas_category_id', e.target.value)}
          >
            <option value="">Select Gas Category</option>
            {(gasCategories || []).map((c) => (
              <option key={String(c.value)} value={String(c.value)}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="gt-field">
          <label>Unit Of Measure *</label>
          <select
            className="gt-select"
            value={formData.unit_of_measure_id}
            onChange={(e) => setField('unit_of_measure_id', e.target.value)}
          >
            <option value="">Select Unit Of Measure</option>
            {(unitOfMeasures || []).map((u) => (
              <option key={String(u.value)} value={String(u.value)}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="gt-checks">
          <label className="gt-check">
            <input type="checkbox" checked={!!formData.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
            Active
          </label>
        </div>
      </div>

      <div className="gt-actions">
        <button type="submit" className="gt-btn primary">
          Save
        </button>
        <button type="button" className="gt-btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}


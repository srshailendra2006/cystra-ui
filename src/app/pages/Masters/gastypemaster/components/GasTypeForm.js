import React from 'react';
import './GasTypeForm.css';

const DEFAULTS = {
  gas_code: '',
  gas_name: '',
  gas_category_id: '',
  unit_of_measure_id: '',
  gas_state: '',
  is_system_defined: true,
  is_active: true
};

export default function GasTypeForm({
  selectedGasType,
  onSubmit,
  onClose,
  resetSeq = 0,
  gasCategories = [],
  unitOfMeasures = []
}) {
  const [formData, setFormData] = React.useState(DEFAULTS);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (selectedGasType) {
      setFormData({
        ...DEFAULTS,
        ...selectedGasType,
        gas_category_id: selectedGasType.gas_category_id ?? '',
        unit_of_measure_id: selectedGasType.unit_of_measure_id ?? ''
      });
    } else {
      setFormData(DEFAULTS);
    }
    setError('');
  }, [selectedGasType]);

  React.useEffect(() => {
    setFormData(DEFAULTS);
    setError('');
  }, [resetSeq]);

  const setField = (k, v) => setFormData((s) => ({ ...s, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const missing =
      !String(formData.gas_code || '').trim() ||
      !String(formData.gas_name || '').trim() ||
      String(formData.gas_category_id || '').trim() === '' ||
      String(formData.unit_of_measure_id || '').trim() === '' ||
      !String(formData.gas_state || '').trim();

    if (missing) {
      setError('Gas Code, Gas Name, Gas Category ID, Unit Of Measure ID, and Gas State are required.');
      return;
    }

    const payload = {
      gas_code: String(formData.gas_code || '').trim(),
      gas_name: String(formData.gas_name || '').trim(),
      gas_category_id: Number(formData.gas_category_id),
      unit_of_measure_id: Number(formData.unit_of_measure_id),
      gas_state: String(formData.gas_state || '').trim(),
      is_system_defined: !!formData.is_system_defined,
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

        <div className="gt-field">
          <label>Gas State *</label>
          <input value={formData.gas_state} onChange={(e) => setField('gas_state', e.target.value)} />
        </div>

        <div className="gt-checks">
          <label className="gt-check">
            <input type="checkbox" checked={!!formData.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
            Active
          </label>

          <label className="gt-check">
            <input
              type="checkbox"
              checked={!!formData.is_system_defined}
              onChange={(e) => setField('is_system_defined', e.target.checked)}
            />
            System Defined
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


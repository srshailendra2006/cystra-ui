import React from 'react';
import './GasTypeForm.css';

const DEFAULTS = {
  gas_code: '',
  gas_name: '',
  gas_category_id: '',
  unit_of_measure_id: '',
  gas_purity: '',
  cas_number: '',
  un_number: '',
  gas_state: '',
  hazard_class: '',
  is_flammable: false,
  is_toxic: false,
  is_oxidizer: false,
  working_pressure_bar: '',
  storage_temp_min: '',
  storage_temp_max: '',
  is_mixture: false,
  is_system_defined: true,
  is_active: true
};

export default function GasTypeForm({ selectedGasType, onSubmit, onClose, resetSeq = 0 }) {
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
      gas_purity: String(formData.gas_purity || '').trim() || null,
      cas_number: String(formData.cas_number || '').trim() || null,
      un_number: String(formData.un_number || '').trim() || null,
      gas_state: String(formData.gas_state || '').trim(),
      hazard_class: String(formData.hazard_class || '').trim() || null,
      is_flammable: !!formData.is_flammable,
      is_toxic: !!formData.is_toxic,
      is_oxidizer: !!formData.is_oxidizer,
      working_pressure_bar:
        String(formData.working_pressure_bar || '').trim() === '' ? null : Number(formData.working_pressure_bar),
      storage_temp_min:
        String(formData.storage_temp_min || '').trim() === '' ? null : Number(formData.storage_temp_min),
      storage_temp_max:
        String(formData.storage_temp_max || '').trim() === '' ? null : Number(formData.storage_temp_max),
      is_mixture: !!formData.is_mixture,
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
          <label>Gas Category ID *</label>
          <input
            type="number"
            value={formData.gas_category_id}
            onChange={(e) => setField('gas_category_id', e.target.value)}
          />
        </div>

        <div className="gt-field">
          <label>Unit Of Measure ID *</label>
          <input
            type="number"
            value={formData.unit_of_measure_id}
            onChange={(e) => setField('unit_of_measure_id', e.target.value)}
          />
        </div>

        <div className="gt-field">
          <label>Gas State *</label>
          <input value={formData.gas_state} onChange={(e) => setField('gas_state', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>Gas Purity</label>
          <input value={formData.gas_purity} onChange={(e) => setField('gas_purity', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>CAS Number</label>
          <input value={formData.cas_number} onChange={(e) => setField('cas_number', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>UN Number</label>
          <input value={formData.un_number} onChange={(e) => setField('un_number', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>Hazard Class</label>
          <input value={formData.hazard_class} onChange={(e) => setField('hazard_class', e.target.value)} />
        </div>

        <div className="gt-field">
          <label>Working Pressure (bar)</label>
          <input
            type="number"
            value={formData.working_pressure_bar}
            onChange={(e) => setField('working_pressure_bar', e.target.value)}
          />
        </div>

        <div className="gt-field">
          <label>Storage Temp Min</label>
          <input
            type="number"
            step="0.01"
            value={formData.storage_temp_min}
            onChange={(e) => setField('storage_temp_min', e.target.value)}
          />
        </div>

        <div className="gt-field">
          <label>Storage Temp Max</label>
          <input
            type="number"
            step="0.01"
            value={formData.storage_temp_max}
            onChange={(e) => setField('storage_temp_max', e.target.value)}
          />
        </div>

        <div className="gt-checks">
          <label className="gt-check">
            <input
              type="checkbox"
              checked={!!formData.is_flammable}
              onChange={(e) => setField('is_flammable', e.target.checked)}
            />
            Flammable
          </label>

          <label className="gt-check">
            <input type="checkbox" checked={!!formData.is_toxic} onChange={(e) => setField('is_toxic', e.target.checked)} />
            Toxic
          </label>

          <label className="gt-check">
            <input
              type="checkbox"
              checked={!!formData.is_oxidizer}
              onChange={(e) => setField('is_oxidizer', e.target.checked)}
            />
            Oxidizer
          </label>

          <label className="gt-check">
            <input type="checkbox" checked={!!formData.is_mixture} onChange={(e) => setField('is_mixture', e.target.checked)} />
            Mixture
          </label>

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


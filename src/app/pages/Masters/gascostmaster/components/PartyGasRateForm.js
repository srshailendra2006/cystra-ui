import React from 'react';
import './PartyGasRateForm.css';

const DEFAULTS = {
  party_id: '',
  gas_type_id: '',
  cylinder_family_id: '',
  unit_of_measure_id: '',
  ownership_type: 'OWN',
  rate: '',
  effective_from: '',
  effective_to: '',
  is_active: true
};

// Backend currently validates effective_to as required.
// To support "open-ended" UI without backend changes, send a far-future date.
const OPEN_ENDED_TO = '9999-12-31T23:59';

function toDateTimeLocalValue(v) {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  // Treat far-future "open-ended" as blank in UI
  if (d.getFullYear() >= 9999) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PartyGasRateForm({
  selectedRate,
  resetSeq = 0,
  onSubmit,
  onClose,
  parties = [],
  gasTypes = [],
  cylinderFamilies = [],
  units = []
}) {
  const isEdit = !!selectedRate?.id;
  const [form, setForm] = React.useState(DEFAULTS);
  const [error, setError] = React.useState('');
  const ownership = String(form.ownership_type || 'OWN').toUpperCase();

  // Reset first (avoid overriding edit prefill on initial mount)
  React.useEffect(() => {
    setForm(DEFAULTS);
    setError('');
  }, [resetSeq]);

  React.useEffect(() => {
    if (!selectedRate) return;
    setForm({
      party_id: selectedRate.party_id == null ? '' : String(selectedRate.party_id),
      gas_type_id: selectedRate.gas_type_id == null ? '' : String(selectedRate.gas_type_id),
      cylinder_family_id: selectedRate.cylinder_family_id == null ? '' : String(selectedRate.cylinder_family_id),
      unit_of_measure_id: selectedRate.unit_of_measure_id == null ? '' : String(selectedRate.unit_of_measure_id),
      ownership_type: (selectedRate.ownership_type || 'OWN').toUpperCase(),
      rate: selectedRate.rate ?? '',
      effective_from: toDateTimeLocalValue(selectedRate.effective_from),
      effective_to: toDateTimeLocalValue(selectedRate.effective_to),
      is_active: selectedRate.is_active == null ? true : !!selectedRate.is_active
    });
    setError('');
  }, [selectedRate]);

  const setField = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const validate = () => {
    if (!String(form.gas_type_id || '').trim()) return 'Gas Type is required.';
    if (!String(form.unit_of_measure_id || '').trim()) return 'UOM is required.';
    if (!String(form.ownership_type || '').trim()) return 'Ownership is required.';
    // When OWN, Party must not apply
    if (ownership === 'OWN' && String(form.party_id || '').trim()) return 'Party must be blank when Ownership is OWN.';
    if (String(form.rate || '').trim() === '') return 'Rate is required.';
    const rateNum = Number(form.rate);
    if (!Number.isFinite(rateNum) || rateNum < 0) return 'Rate must be a valid number.';
    if (!String(form.effective_from || '').trim()) return 'Effective From is required.';
    const from = new Date(form.effective_from);
    if (Number.isNaN(from.getTime())) return 'Invalid Effective From date.';
    if (String(form.effective_to || '').trim()) {
      const to = new Date(form.effective_to);
      if (Number.isNaN(to.getTime())) return 'Invalid Effective To date.';
      if (from >= to) return 'Effective From must be earlier than Effective To.';
    }
    return '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    const payload = isEdit
      ? {
          // Update endpoint requires ONLY these fields
          rate: Number(form.rate),
          currency: 'INR',
          effective_from: String(form.effective_from).trim(),
          // Optional in UI; send far-future when blank to satisfy backend validation.
          effective_to: String(form.effective_to || '').trim() || OPEN_ENDED_TO,
          is_active: !!form.is_active
        }
      : {
          // Ownership = OWN => party_id must be NULL (default or company-owned pricing)
          // Ownership = PARTY => party_id may be NULL (default PARTY rate) or a specific Party override
          party_id: ownership === 'OWN' ? null : form.party_id ? Number(form.party_id) : null,
          gas_type_id: Number(form.gas_type_id),
          cylinder_family_id: form.cylinder_family_id ? Number(form.cylinder_family_id) : null,
          unit_of_measure_id: Number(form.unit_of_measure_id),
          ownership_type: ownership,
          rate: Number(form.rate),
          currency: 'INR',
          effective_from: String(form.effective_from).trim(),
          // Optional in UI; send far-future when blank to satisfy backend validation.
          effective_to: String(form.effective_to || '').trim() || OPEN_ENDED_TO,
          is_active: !!form.is_active
        };

    await onSubmit(payload);
  };

  return (
    <form className="pgr-form" onSubmit={handleSave}>
      <div className="form-header">
        <h3>{isEdit ? 'Edit Gas Cost' : 'Add Gas Cost'}</h3>
        <button type="button" className="form-header-close-btn" onClick={onClose} title="Close">
          ✕
        </button>
      </div>

      {error ? <div className="pgr-error">{error}</div> : null}

      <div className="pgr-grid">
        <div className="pgr-field">
          <label>
            Ownership <span className="req">*</span>
          </label>
          <div className="pgr-radio">
            <label>
              <input
                type="radio"
                name="ownership_type"
                value="OWN"
                checked={form.ownership_type === 'OWN'}
                onChange={() => {
                  setField('ownership_type', 'OWN');
                  // Party must NOT apply for OWN
                  setField('party_id', '');
                }}
                disabled={isEdit}
              />
              OWN
            </label>
            <label>
              <input
                type="radio"
                name="ownership_type"
                value="PARTY"
                checked={form.ownership_type === 'PARTY'}
                onChange={() => setField('ownership_type', 'PARTY')}
                disabled={isEdit}
              />
              PARTY
            </label>
          </div>
        </div>

        <div className="pgr-field">
          <label>Party (optional)</label>
          <select
            value={form.party_id}
            onChange={(e) => setField('party_id', e.target.value)}
            disabled={isEdit || ownership === 'OWN'}
            title={
              isEdit
                ? 'Party cannot be changed on update'
                : ownership === 'OWN'
                  ? 'Party is not applicable for Ownership = OWN'
                  : undefined
            }
          >
            <option value="">Default rates (no party)</option>
            {parties.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pgr-field">
          <label>
            Gas Type <span className="req">*</span>
          </label>
          <select
            value={form.gas_type_id}
            onChange={(e) => setField('gas_type_id', e.target.value)}
            disabled={isEdit}
            title={isEdit ? 'Gas Type cannot be changed on update' : undefined}
          >
            <option value="">Select Gas Type</option>
            {gasTypes.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pgr-field">
          <label>Cylinder Family (optional)</label>
          <select
            value={form.cylinder_family_id}
            onChange={(e) => setField('cylinder_family_id', e.target.value)}
            disabled={isEdit}
            title={isEdit ? 'Cylinder Family cannot be changed on update' : undefined}
          >
            <option value="">(NULL) Volume-based</option>
            {cylinderFamilies.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pgr-field">
          <label>
            UOM <span className="req">*</span>
          </label>
          <select
            value={form.unit_of_measure_id}
            onChange={(e) => setField('unit_of_measure_id', e.target.value)}
            disabled={isEdit}
            title={isEdit ? 'UOM cannot be changed on update' : undefined}
          >
            <option value="">Select UOM</option>
            {units.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="pgr-field">
          <label>
            Rate <span className="req">*</span>
          </label>
          <input type="number" step="0.01" value={form.rate} onChange={(e) => setField('rate', e.target.value)} />
        </div>

        <div className="pgr-row">
          <div className="pgr-field">
            <label>
              Effective From <span className="req">*</span>
            </label>
            <input
              type="datetime-local"
              className="pgr-dt"
              value={form.effective_from}
              onChange={(e) => setField('effective_from', e.target.value)}
            />
          </div>

          <div className="pgr-field">
            <label>
              Effective To{' '}
              <span
                className="pgr-tooltip"
                title="If Effective To is empty, this rate will apply indefinitely until changed."
                aria-label="If Effective To is empty, this rate will apply indefinitely until changed."
              >
                ⓘ
              </span>
            </label>
            <input
              type="datetime-local"
              className="pgr-dt"
              value={form.effective_to}
              onChange={(e) => setField('effective_to', e.target.value)}
              placeholder="Leave blank for open-ended rate"
            />
          </div>
        </div>

        <div className="pgr-field pgr-field-inline">
          <label className="pgr-check">
            <input type="checkbox" checked={!!form.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
            Active
          </label>
        </div>
      </div>

      <div className="pgr-actions">
        <button type="submit" className="pgr-btn primary">
          {isEdit ? 'Update' : 'Save'}
        </button>
        <button type="button" className="pgr-btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}


import React from 'react';
import './CylinderFamilyForm.css';

function clamp01(n) {
  const x = Number(n);
  if (Number.isNaN(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

function numOrNull(v) {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function toBool(v) {
  return !!v;
}

// IMPORTANT: API validates material as EXACT strings: "Seamless Steel" | "Aluminium"
const MATERIAL_OPTIONS = [
  { value: 'Seamless Steel', label: 'Seamless Steel' },
  { value: 'Aluminium', label: 'Aluminium' }
];

function normalizeMaterialValue(v) {
  const s = String(v ?? '').trim();
  if (!s) return '';
  // Accept older/internal enum-like values and map to API-accepted strings.
  const upper = s.toUpperCase();
  if (upper === 'SEAMLESS_STEEL' || upper === 'SEAMLESS STEEL') return 'Seamless Steel';
  if (upper === 'ALUMINIUM' || upper === 'ALUMINUM') return 'Aluminium';
  return s;
}

function normalizeDesignStandardValue(v) {
  const s = String(v ?? '').trim();
  if (!s) return '';
  const upper = s.toUpperCase().replace(/\s+/g, ' ');
  if (upper === 'IS_7285' || upper === 'IS 7285') return 'IS 7285';
  if (upper === 'ISO_9809' || upper === 'ISO 9809') return 'ISO 9809';
  return s;
}

function normalizeCylinderShapeValue(v) {
  const s = String(v ?? '').trim();
  if (!s) return '';
  const upper = s.toUpperCase();
  if (upper === 'TALL') return 'Tall';
  if (upper === 'SHORT') return 'Short';
  if (upper === 'JUMBO') return 'Jumbo';
  return s;
}

const WORKING_PRESSURE_OPTIONS = [
  { value: 150, label: '150 bar' },
  { value: 200, label: '200 bar' },
  { value: 300, label: '300 bar' }
];

const DESIGN_STANDARD_OPTIONS = [
  // Prefer sending human-readable values unless backend specifies coded enums.
  { value: 'IS 7285', label: 'IS 7285' },
  { value: 'ISO 9809', label: 'ISO 9809' }
];

const TEST_INTERVAL_OPTIONS = [
  { value: 2, label: '2 years' },
  { value: 5, label: '5 years' }
];

const CYLINDER_SHAPE_OPTIONS = [
  { value: 'Tall', label: 'Tall' },
  { value: 'Short', label: 'Short' },
  { value: 'Jumbo', label: 'Jumbo' }
];

const NECK_THREAD_OPTIONS = [
  { value: '17E', label: '17E' },
  { value: '25E', label: '25E' }
];

const DEFAULTS = {
  cylinder_family_code: '',
  cylinder_family_name: '',
  // Defaults to avoid backend validation errors when user only enters Code/Name.
  material: 'Seamless Steel',
  water_capacity_liters: 10,
  working_pressure_bar: '200',
  test_pressure_bar: 300,
  design_standard: 'IS 7285',
  test_interval_years: '5',
  cylinder_shape: 'Tall',
  tare_weight_kg: '',
  max_fill_ratio: 0.8, // 0..1
  valve_type_id: '',
  neck_thread: '17E',
  is_medical_approved: false,
  is_industrial_approved: true,
  is_active: true
};

function Section({ title, isOpen, onToggle, children }) {
  return (
    <div className="cff-section">
      <button type="button" className="cff-section-header" onClick={onToggle}>
        <span className="cff-section-title">{title}</span>
        <span className={`cff-section-arrow ${isOpen ? 'open' : ''}`}>▾</span>
      </button>
      {isOpen ? <div className="cff-section-body">{children}</div> : null}
    </div>
  );
}

export default function CylinderFamilyForm({
  selectedFamily,
  onSubmit,
  onClose,
  resetSeq = 0,
  valveTypes = [],
  gasTypes = []
}) {
  const [formData, setFormData] = React.useState(DEFAULTS);
  const [error, setError] = React.useState('');
  const [isFamilyDirty, setIsFamilyDirty] = React.useState(false);

  const [openSections, setOpenSections] = React.useState({
    basic: true,
    technical: true,
    valve: false,
    mapping: false
  });

  const [mappings, setMappings] = React.useState([]);
  const [mappingError, setMappingError] = React.useState('');
  const [mappingLoading, setMappingLoading] = React.useState(false);
  const [pendingMapChanges, setPendingMapChanges] = React.useState({});
  const [newMap, setNewMap] = React.useState({
    gas_type_id: '',
    is_allowed: true,
    remarks: ''
  });

  React.useEffect(() => {
    setFormData(DEFAULTS);
    setError('');
    setOpenSections({ basic: true, technical: true, valve: false, mapping: false });
    setMappings([]);
    setMappingError('');
    setPendingMapChanges({});
    setNewMap({ gas_type_id: '', is_allowed: true, remarks: '' });
    setIsFamilyDirty(false);
  }, [resetSeq]);

  // Keep this AFTER resetSeq effect so the initial mount reset does not overwrite edit-prefill.
  React.useEffect(() => {
    if (selectedFamily) {
      setFormData({
        ...DEFAULTS,
        ...selectedFamily,
        cylinder_family_code: selectedFamily.cylinder_family_code ?? '',
        cylinder_family_name: selectedFamily.cylinder_family_name ?? '',
        material: normalizeMaterialValue(selectedFamily.material),
        water_capacity_liters: selectedFamily.water_capacity_liters ?? '',
        working_pressure_bar: selectedFamily.working_pressure_bar ?? '',
        test_pressure_bar: selectedFamily.test_pressure_bar ?? '',
        design_standard: normalizeDesignStandardValue(selectedFamily.design_standard),
        test_interval_years: selectedFamily.test_interval_years ?? '',
        cylinder_shape: normalizeCylinderShapeValue(selectedFamily.cylinder_shape),
        tare_weight_kg: selectedFamily.tare_weight_kg ?? '',
        max_fill_ratio:
          selectedFamily.max_fill_ratio == null ? DEFAULTS.max_fill_ratio : Number(selectedFamily.max_fill_ratio),
        valve_type_id: selectedFamily.valve_type_id ?? '',
        neck_thread: selectedFamily.neck_thread ?? '',
        is_medical_approved: !!selectedFamily.is_medical_approved,
        is_industrial_approved:
          selectedFamily.is_industrial_approved == null ? true : !!selectedFamily.is_industrial_approved,
        is_active: selectedFamily.is_active == null ? true : !!selectedFamily.is_active
      });
    } else {
      setFormData(DEFAULTS);
    }
    setError('');
    setIsFamilyDirty(false);
  }, [selectedFamily]);

  const familyId = selectedFamily?.id;

  // Auto-calc TestPressure = 1.5 × WorkingPressure (when working pressure is valid)
  React.useEffect(() => {
    const wp = numOrNull(formData.working_pressure_bar);
    if (wp == null) return;
    const calc = Math.round(wp * 1.5 * 100) / 100;
    setFormData((s) => ({ ...s, test_pressure_bar: calc }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.working_pressure_bar]);

  const setField = (k, v) => {
    setIsFamilyDirty(true);
    setFormData((s) => ({ ...s, [k]: v }));
  };

  const toggleSection = (key) => {
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));
  };

  // Gas compatibility mappings - only for existing families
  React.useEffect(() => {
    if (!familyId) return;
    let cancelled = false;
    setMappingLoading(true);
    setMappingError('');
    (async () => {
      try {
        const { default: mapService } = await import('../../../../../core/services/gasTypeCylinderFamilyMapService');
        const res = await mapService.getMaps({ cylinder_family_id: familyId, active: 'all' });
        if (!cancelled) {
          setMappings(res.data || []);
          setPendingMapChanges({});
        }
      } catch (e) {
        if (!cancelled) setMappingError(e?.message || 'Failed to load mappings');
      } finally {
        if (!cancelled) setMappingLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [familyId]);

  const upsertMapping = async (payload) => {
    setMappingError('');
    try {
      const { default: mapService } = await import('../../../../../core/services/gasTypeCylinderFamilyMapService');
      await mapService.upsertMap(payload);
      const res = await mapService.getMaps({ cylinder_family_id: familyId, active: 'all' });
      setMappings(res.data || []);
    } catch (e) {
      setMappingError(e?.message || 'Failed to save mapping');
      throw e;
    }
  };

  const savePendingMappings = async () => {
    if (!familyId) return;
    const entries = Object.entries(pendingMapChanges || {});
    if (entries.length === 0) return;
    setMappingError('');
    setMappingLoading(true);
    try {
      const { default: mapService } = await import('../../../../../core/services/gasTypeCylinderFamilyMapService');
      for (const [gasTypeId, change] of entries) {
        await mapService.upsertMap({
          gas_type_id: Number(gasTypeId),
          cylinder_family_id: Number(familyId),
          is_allowed: change.is_allowed !== undefined ? !!change.is_allowed : true,
          remarks: String(change.remarks || '').trim() || null,
          is_active: change.is_active !== undefined ? !!change.is_active : true
        });
      }
      const res = await mapService.getMaps({ cylinder_family_id: familyId, active: 'all' });
      setMappings(res.data || []);
      setPendingMapChanges({});
    } catch (e) {
      setMappingError(e?.message || 'Failed to save mapping changes');
      throw e;
    } finally {
      setMappingLoading(false);
    }
  };

  const gasTypeLabelById = React.useMemo(() => {
    const m = new Map();
    (gasTypes || []).forEach((g) => m.set(String(g.value), g.label));
    return m;
  }, [gasTypes]);

  const usedGasTypeIds = React.useMemo(() => {
    const s = new Set();
    (mappings || []).forEach((x) => {
      const gid = x.gas_type_id ?? x.GasTypeID ?? x.gasTypeId ?? x.gasTypeID ?? x.gas_type?.id ?? x.gas_type?.GasTypeID;
      if (gid != null) s.add(String(gid));
    });
    return s;
  }, [mappings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    // If user only edited mappings, save them and close without updating the family record.
    if (familyId && Object.keys(pendingMapChanges || {}).length > 0 && !isFamilyDirty) {
      try {
        await savePendingMappings();
        onClose?.();
      } catch {
        // mappingError is shown in the mapping section
      }
      return;
    }

    const code = String(formData.cylinder_family_code || '').trim();
    const name = String(formData.cylinder_family_name || '').trim();
    if (!code || !name) {
      setError('Cylinder Family Code and Cylinder Family Name are required.');
      return;
    }

    const wp = numOrNull(formData.working_pressure_bar);
    const tp = numOrNull(formData.test_pressure_bar);
    const wc = numOrNull(formData.water_capacity_liters);

    if (wc != null && wc <= 0) {
      setError('Water Capacity (Liters) must be greater than 0.');
      return;
    }

    const payload = {
      cylinder_family_code: code,
      cylinder_family_name: name,
      material: normalizeMaterialValue(formData.material) || normalizeMaterialValue(DEFAULTS.material) || null,
      water_capacity_liters: wc ?? DEFAULTS.water_capacity_liters,
      working_pressure_bar: wp ?? numOrNull(DEFAULTS.working_pressure_bar),
      test_pressure_bar: tp ?? DEFAULTS.test_pressure_bar,
      design_standard:
        normalizeDesignStandardValue(formData.design_standard) || normalizeDesignStandardValue(DEFAULTS.design_standard) || null,
      test_interval_years: numOrNull(formData.test_interval_years) ?? numOrNull(DEFAULTS.test_interval_years),
      cylinder_shape:
        normalizeCylinderShapeValue(formData.cylinder_shape) || normalizeCylinderShapeValue(DEFAULTS.cylinder_shape) || null,
      tare_weight_kg: numOrNull(formData.tare_weight_kg),
      max_fill_ratio: clamp01(formData.max_fill_ratio ?? DEFAULTS.max_fill_ratio),
      valve_type_id: String(formData.valve_type_id || '').trim() ? Number(formData.valve_type_id) : null,
      neck_thread: String(formData.neck_thread || '').trim() || DEFAULTS.neck_thread || null,
      is_medical_approved: toBool(formData.is_medical_approved),
      is_industrial_approved: toBool(formData.is_industrial_approved),
      is_active: toBool(formData.is_active)
    };

    // If user edited both family + mappings, persist mappings before closing (the parent closes onSubmit).
    if (familyId && Object.keys(pendingMapChanges || {}).length > 0) {
      try {
        await savePendingMappings();
      } catch {
        return;
      }
    }

    await onSubmit(payload);
  };

  return (
    <form className="cff-form" onSubmit={handleSave}>
      <div className="form-header">
        <h3>{selectedFamily?.id ? 'Edit Cylinder Family' : 'Add Cylinder Family'}</h3>
        <button type="button" className="form-header-close-btn" onClick={onClose} title="Close">
          ✕
        </button>
      </div>

      {error ? <div className="cff-error">{error}</div> : null}

      <Section title="1️⃣ Basic Information" isOpen={openSections.basic} onToggle={() => toggleSection('basic')}>
        <div className="cff-grid">
          <div className="cff-field">
            <label>Cylinder Family Code *</label>
            <input
              value={formData.cylinder_family_code}
              onChange={(e) => setField('cylinder_family_code', e.target.value)}
              placeholder="e.g. CF-001"
            />
          </div>
          <div className="cff-field">
            <label>Cylinder Family Name *</label>
            <input
              value={formData.cylinder_family_name}
              onChange={(e) => setField('cylinder_family_name', e.target.value)}
              placeholder="e.g. 10L Seamless Steel"
            />
          </div>
          <div className="cff-field">
            <label>Material</label>
            <select value={formData.material} onChange={(e) => setField('material', e.target.value)}>
              <option value="">Select Material</option>
              {MATERIAL_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      <Section
        title="2️⃣ Technical Specifications"
        isOpen={openSections.technical}
        onToggle={() => toggleSection('technical')}
      >
        <div className="cff-grid">
          <div className="cff-field">
            <label>Water Capacity (Liters)</label>
            <input
              type="number"
              step="0.01"
              value={formData.water_capacity_liters}
              onChange={(e) => setField('water_capacity_liters', e.target.value)}
              placeholder="e.g. 10"
            />
          </div>
          <div className="cff-field">
            <label>Working Pressure (bar)</label>
            <select value={formData.working_pressure_bar} onChange={(e) => setField('working_pressure_bar', e.target.value)}>
              <option value="">Select Working Pressure</option>
              {WORKING_PRESSURE_OPTIONS.map((p) => (
                <option key={p.value} value={String(p.value)}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="cff-field">
            <label>Test Pressure (bar)</label>
            <input type="number" step="0.01" value={formData.test_pressure_bar} readOnly />
            <div className="cff-hint">Auto-calculated as 1.5 × working pressure</div>
          </div>
          <div className="cff-field">
            <label>Design Standard</label>
            <select value={formData.design_standard} onChange={(e) => setField('design_standard', e.target.value)}>
              <option value="">Select Standard</option>
              {DESIGN_STANDARD_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="cff-field">
            <label>Test Interval</label>
            <select value={formData.test_interval_years} onChange={(e) => setField('test_interval_years', e.target.value)}>
              <option value="">Select Interval</option>
              {TEST_INTERVAL_OPTIONS.map((t) => (
                <option key={t.value} value={String(t.value)}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="cff-field">
            <label>Cylinder Shape</label>
            <select value={formData.cylinder_shape} onChange={(e) => setField('cylinder_shape', e.target.value)}>
              <option value="">Select Shape</option>
              {CYLINDER_SHAPE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="cff-field">
            <label>Tare Weight (kg)</label>
            <input
              type="number"
              step="0.01"
              value={formData.tare_weight_kg}
              onChange={(e) => setField('tare_weight_kg', e.target.value)}
              placeholder="optional"
            />
          </div>
          <div className="cff-field">
            <label>Max Fill Ratio</label>
            <div className="cff-fillratio">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={clamp01(formData.max_fill_ratio)}
                onChange={(e) => setField('max_fill_ratio', e.target.value)}
              />
              <span className="cff-pill">{Math.round(clamp01(formData.max_fill_ratio) * 100)}%</span>
            </div>
          </div>
        </div>
      </Section>

      <Section title="3️⃣ Valve & Safety" isOpen={openSections.valve} onToggle={() => toggleSection('valve')}>
        <div className="cff-grid">
          <div className="cff-field">
            <label>Valve Type</label>
            <select value={formData.valve_type_id} onChange={(e) => setField('valve_type_id', e.target.value)}>
              <option value="">Select Valve Type</option>
              {(valveTypes || []).map((v) => (
                <option key={String(v.value)} value={String(v.value)}>
                  {v.label}
                </option>
              ))}
            </select>
            {!valveTypes?.length ? <div className="cff-hint">Valve Type master API not configured yet.</div> : null}
          </div>
          <div className="cff-field">
            <label>Neck Thread</label>
            <select value={formData.neck_thread} onChange={(e) => setField('neck_thread', e.target.value)}>
              <option value="">Select Neck Thread</option>
              {NECK_THREAD_OPTIONS.map((n) => (
                <option key={n.value} value={n.value}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
          <div className="cff-checks">
            <label className="cff-check">
              <input
                type="checkbox"
                checked={!!formData.is_medical_approved}
                onChange={(e) => setField('is_medical_approved', e.target.checked)}
              />
              Medical Approved
            </label>
            <label className="cff-check">
              <input
                type="checkbox"
                checked={!!formData.is_industrial_approved}
                onChange={(e) => setField('is_industrial_approved', e.target.checked)}
              />
              Industrial Approved
            </label>
            <label className="cff-check">
              <input type="checkbox" checked={!!formData.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
              Active
            </label>
          </div>
          {formData.is_medical_approved ? (
            <div className="cff-warning">
              Medical Approved is ON. Ensure compliance documents are attached for this family.
            </div>
          ) : null}
        </div>
      </Section>

      <Section title="4️⃣ Gas Compatibility Mapping" isOpen={openSections.mapping} onToggle={() => toggleSection('mapping')}>
        <div className="cff-mapping">
          {!familyId ? (
            <div className="cff-hint">Save the Cylinder Family first, then you can map Gas Types here.</div>
          ) : (
            <>
              {mappingError ? <div className="cff-error">{mappingError}</div> : null}

              <div className="cff-map-add">
                <div className="cff-field">
                  <label>Gas Type</label>
                  <select
                    value={newMap.gas_type_id}
                    onChange={(e) => setNewMap((s) => ({ ...s, gas_type_id: e.target.value }))}
                  >
                    <option value="">Select Gas Type</option>
                    {(gasTypes || [])
                      .filter((g) => !usedGasTypeIds.has(String(g.value)))
                      .map((g) => (
                        <option key={String(g.value)} value={String(g.value)}>
                          {g.label}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="cff-field">
                  <label>Remarks</label>
                  <input
                    value={newMap.remarks}
                    onChange={(e) => setNewMap((s) => ({ ...s, remarks: e.target.value }))}
                    placeholder="optional"
                  />
                </div>

                <div className="cff-checks">
                  <label className="cff-check">
                    <input
                      type="checkbox"
                      checked={!!newMap.is_allowed}
                      onChange={(e) => setNewMap((s) => ({ ...s, is_allowed: e.target.checked }))}
                    />
                    Allowed
                  </label>
                </div>

                <div className="cff-actions cff-actions-inline">
                  <button
                    type="button"
                    className="cff-btn primary"
                    disabled={!newMap.gas_type_id || mappingLoading}
                    onClick={async () => {
                      await upsertMapping({
                        gas_type_id: Number(newMap.gas_type_id),
                        cylinder_family_id: Number(familyId),
                        is_allowed: !!newMap.is_allowed,
                        remarks: String(newMap.remarks || '').trim() || null,
                        is_active: true
                      });
                      setNewMap({ gas_type_id: '', is_allowed: true, remarks: '' });
                    }}
                  >
                    Add / Update
                  </button>
                </div>
              </div>

              <div className="cff-map-list">
                {mappingLoading ? (
                  <div className="cff-hint">Loading mappings…</div>
                ) : mappings.length === 0 ? (
                  <div className="cff-hint">No mappings yet.</div>
                ) : (
                  <table className="cff-map-table">
                    <thead>
                      <tr>
                        <th>Gas Type</th>
                        <th>Allowed</th>
                        <th>Active</th>
                        <th>Remarks</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {mappings.map((m, idx) => {
                        const gasTypeId =
                          m.gas_type_id ?? m.GasTypeID ?? m.gasTypeId ?? m.gasTypeID ?? m.gas_type?.id ?? null;
                        const allowed = m.is_allowed ?? m.IsAllowed ?? m.isAllowed ?? true;
                        const active = m.is_active ?? m.IsActive ?? m.isActive ?? true;
                        const remarks = m.remarks ?? m.Remarks ?? '';

                        return (
                          <CylinderFamilyMapRow
                            key={m.gas_type_cylinder_family_map_id ?? m.id ?? `${gasTypeId}-${idx}`}
                            familyId={familyId}
                            gasTypeId={gasTypeId}
                            gasTypeLabel={gasTypeLabelById.get(String(gasTypeId)) || m.gas_type_name || m.GasName || String(gasTypeId)}
                            initialAllowed={!!allowed}
                            initialActive={!!active}
                            initialRemarks={remarks || ''}
                            onSave={upsertMapping}
                            onDirtyChange={(id, next) => {
                              if (!id) return;
                              const key = String(id);
                              setPendingMapChanges((prev) => {
                                const base = { ...(prev || {}) };
                                if (!next) {
                                  delete base[key];
                                  return base;
                                }
                                base[key] = { ...(base[key] || {}), ...next };
                                return base;
                              });
                            }}
                            disabled={mappingLoading}
                          />
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </Section>

      <div className="cff-actions">
        <button type="submit" className="cff-btn primary">
          Save
        </button>
        <button type="button" className="cff-btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function CylinderFamilyMapRow({
  familyId,
  gasTypeId,
  gasTypeLabel,
  initialAllowed,
  initialActive,
  initialRemarks,
  onSave,
  onDirtyChange,
  disabled
}) {
  const [isAllowed, setIsAllowed] = React.useState(initialAllowed);
  const [isActive, setIsActive] = React.useState(initialActive);
  const [remarks, setRemarks] = React.useState(initialRemarks);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setIsAllowed(initialAllowed);
    setIsActive(initialActive);
    setRemarks(initialRemarks);
  }, [initialAllowed, initialActive, initialRemarks]);

  React.useEffect(() => {
    if (!gasTypeId) return;
    const dirty =
      !!(isAllowed !== initialAllowed || isActive !== initialActive || String(remarks || '') !== String(initialRemarks || ''));
    if (!dirty) {
      onDirtyChange?.(gasTypeId, null);
      return;
    }
    onDirtyChange?.(gasTypeId, { is_allowed: isAllowed, is_active: isActive, remarks });
  }, [gasTypeId, isAllowed, isActive, remarks, initialAllowed, initialActive, initialRemarks, onDirtyChange]);

  const handleSave = async () => {
    if (!gasTypeId || !familyId) return;
    setSaving(true);
    try {
      await onSave({
        gas_type_id: Number(gasTypeId),
        cylinder_family_id: Number(familyId),
        is_allowed: !!isAllowed,
        remarks: String(remarks || '').trim() || null,
        is_active: !!isActive
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr>
      <td>{gasTypeLabel}</td>
      <td>
        <input type="checkbox" checked={!!isAllowed} disabled={disabled || saving} onChange={(e) => setIsAllowed(e.target.checked)} />
      </td>
      <td>
        <input type="checkbox" checked={!!isActive} disabled={disabled || saving} onChange={(e) => setIsActive(e.target.checked)} />
      </td>
      <td>
        <input value={remarks} disabled={disabled || saving} onChange={(e) => setRemarks(e.target.value)} placeholder="optional" />
      </td>
      <td>
        <button type="button" className="cff-btn" disabled={disabled || saving} onClick={handleSave}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </td>
    </tr>
  );
}

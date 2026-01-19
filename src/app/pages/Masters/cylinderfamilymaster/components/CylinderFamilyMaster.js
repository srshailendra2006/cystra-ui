import React from 'react';
import { useAuth } from '../../../../../core/context/AuthContext';
import cylinderFamilyService from '../../../../../core/services/cylinderFamilyService';
import gasTypeService from '../../../../../core/services/gasTypeService';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import CollapsibleFormPanel from '../../../../../shared/components/CollapsibleFormPanel/CollapsibleFormPanel';
import CylinderFamilyForm from './CylinderFamilyForm';
import './CylinderFamilyMaster.css';

function fmt(v) {
  if (v === null || v === undefined || v === '') return '-';
  return String(v);
}

function SectionView({ title, items = [] }) {
  return (
    <div className="cylfam-detail-section">
      <div className="cylfam-detail-title">{title}</div>
      <div className="cylfam-detail-grid">
        {items.map((it) => (
          <div key={it.label} className="cylfam-detail-item">
            <div className="cylfam-detail-label">{it.label}</div>
            <div className="cylfam-detail-value">{fmt(it.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExpandedRowDetails({ row }) {
  return (
    <div className="cylfam-expanded">
      <SectionView
        title="1️⃣ Basic Information"
        items={[
          { label: 'Cylinder Family Code', value: row.cylinder_family_code },
          { label: 'Cylinder Family Name', value: row.cylinder_family_name },
          { label: 'Material', value: row.material }
        ]}
      />
      <SectionView
        title="2️⃣ Technical Specifications"
        items={[
          { label: 'Water Capacity (L)', value: row.water_capacity_liters },
          { label: 'Working Pressure (bar)', value: row.working_pressure_bar },
          { label: 'Test Pressure (bar)', value: row.test_pressure_bar },
          { label: 'Design Standard', value: row.design_standard },
          { label: 'Test Interval (years)', value: row.test_interval_years },
          { label: 'Cylinder Shape', value: row.cylinder_shape },
          { label: 'Tare Weight (kg)', value: row.tare_weight_kg },
          { label: 'Max Fill Ratio', value: row.max_fill_ratio != null ? `${Math.round(Number(row.max_fill_ratio) * 100)}%` : null }
        ]}
      />
      <SectionView
        title="3️⃣ Valve & Safety"
        items={[
          { label: 'Valve Type ID', value: row.valve_type_id },
          { label: 'Neck Thread', value: row.neck_thread },
          { label: 'Medical Approved', value: row.is_medical_approved ? 'Yes' : 'No' },
          { label: 'Industrial Approved', value: row.is_industrial_approved ? 'Yes' : 'No' },
          { label: 'Active', value: row.is_active ? 'Yes' : 'No' }
        ]}
      />
      <SectionView
        title="4️⃣ Gas Compatibility Mapping"
        items={[{ label: 'Status', value: 'Coming soon (awaiting API endpoints)' }]}
      />
    </div>
  );
}

export default function CylinderFamilyMaster() {
  const { user } = useAuth();

  // API uses company_id from token; keep these available for future-proofing.
  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  const [rows, setRows] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [gasTypes, setGasTypes] = React.useState([]);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);
  const [formResetSeq, setFormResetSeq] = React.useState(0);

  const [expandedIds, setExpandedIds] = React.useState(() => new Set());

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const fetchList = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await cylinderFamilyService.getCylinderFamilies({
        search: searchTerm || undefined,
        active: 1
      });
      setRows(res.data || []);
    } catch (e) {
      setError(e?.message || 'Failed to load cylinder families');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  React.useEffect(() => {
    fetchList();
  }, [fetchList]);

  // Gas Types dropdown for mapping section
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await gasTypeService.getGasTypesDropdown({ active: 1 });
        if (!cancelled) setGasTypes(res.data || []);
      } catch (e) {
        console.warn('Failed to load gas types dropdown:', e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toHeader = React.useCallback((key) => {
    return String(key || '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }, []);

  const isIdLike = React.useCallback((key) => {
    const k = String(key || '').toLowerCase();
    if (k === 'id') return true;
    if (k.endsWith('_id')) return true;
    if (k === 'company_id' || k === 'branch_id') return true;
    return false;
  }, []);

  const columns = React.useMemo(() => {
    const base = [
      { id: '_expand', header: '', accessor: () => '', mandatory: true, exportable: false },
      { id: 'cylinder_family_code', header: 'Family Code', accessor: (r) => r.cylinder_family_code || '-', mandatory: true, defaultVisible: true },
      { id: 'cylinder_family_name', header: 'Family Name', accessor: (r) => r.cylinder_family_name || '-', defaultVisible: true },
      { id: 'material', header: 'Material', accessor: (r) => r.material || '-', defaultVisible: true },
      { id: 'water_capacity_liters', header: 'Water Capacity (L)', accessor: (r) => fmt(r.water_capacity_liters), defaultVisible: false },
      { id: 'working_pressure_bar', header: 'Working Pressure (bar)', accessor: (r) => fmt(r.working_pressure_bar), defaultVisible: false },
      { id: 'test_pressure_bar', header: 'Test Pressure (bar)', accessor: (r) => fmt(r.test_pressure_bar), defaultVisible: false },
      { id: 'is_active', header: 'Active', accessor: (r) => (r.is_active ? 'Yes' : 'No'), defaultVisible: false },
      { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }
    ];

    const seen = new Set(base.map((c) => c.id));
    const keys = new Set();
    (rows || []).forEach((row) => {
      Object.keys(row || {}).forEach((k) => {
        if (seen.has(k)) return;
        if (k.startsWith('_')) return;
        if (k === 'actions') return;
        if (isIdLike(k)) return;
        const v = row[k];
        if (v && (Array.isArray(v) || typeof v === 'object')) return;
        keys.add(k);
      });
    });

    const extras = Array.from(keys)
      .sort((a, b) => String(a).localeCompare(String(b)))
      .map((k) => ({
        id: k,
        header: toHeader(k),
        accessor: (r) => (r[k] === null || r[k] === undefined || r[k] === '' ? '-' : String(r[k])),
        defaultVisible: false
      }));

    return [...base.slice(0, base.length - 1), ...extras, base[base.length - 1]];
  }, [rows, isIdLike, toHeader]);

  const [visibleColumnIds, setVisibleColumnIds] = React.useState(() => {
    return columns.filter((c) => c.mandatory || c.defaultVisible === true).map((c) => c.id);
  });

  React.useEffect(() => {
    const allIds = new Set(columns.map((c) => c.id));
    const mandatory = new Set(columns.filter((c) => c.mandatory).map((c) => c.id));
    setVisibleColumnIds((prev) => {
      const next = new Set((prev || []).filter((id) => allIds.has(id)));
      mandatory.forEach((m) => next.add(m));
      if (next.size === 0) {
        columns.filter((c) => c.mandatory || c.defaultVisible === true).forEach((c) => next.add(c.id));
      }
      return Array.from(next);
    });
  }, [columns]);

  const visibleColumns = React.useMemo(() => {
    const set = new Set(visibleColumnIds || []);
    columns.forEach((c) => {
      if (c.mandatory) set.add(c.id);
    });
    return columns.filter((c) => set.has(c.id));
  }, [columns, visibleColumnIds]);

  const handleAdd = () => {
    setSelected(null);
    setIsFormOpen(true);
  };

  const handleEdit = async (row) => {
    setError('');
    try {
      const res = await cylinderFamilyService.getCylinderFamilyById(row.id);
      setSelected(res.data);
      setIsFormOpen(true);
    } catch (e) {
      setError(e?.message || 'Failed to load cylinder family');
    }
  };

  const handleSave = async (payload) => {
    setError('');
    try {
      if (selected?.id) {
        await cylinderFamilyService.updateCylinderFamily(selected.id, payload);
      } else {
        await cylinderFamilyService.createCylinderFamily(payload);
      }
      await fetchList();
      setIsFormOpen(false);
      setSelected(null);
      setFormResetSeq((s) => s + 1);
    } catch (e) {
      setError(e?.message || 'Save failed');
    }
  };

  const handleDelete = async (row) => {
    const ok = window.confirm(`Deactivate Cylinder Family "${row.cylinder_family_name || row.cylinder_family_code || row.id}"?`);
    if (!ok) return;
    setError('');
    try {
      await cylinderFamilyService.deleteCylinderFamily(row.id);
      await fetchList();
    } catch (e) {
      setError(e?.message || 'Delete failed');
    }
  };

  return (
    <div className="cylfam-master">
      <div className="cylfam-header">
        <h1>Cylinder Family</h1>
        <p className="cylfam-subtitle">Manage cylinder family master data</p>
      </div>

      <div className="cylfam-actions">
        <div className="cylfam-search">
          <input
            className="cylfam-search-input"
            placeholder="Search cylinder families..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="cylfam-search-icon">🔍</span>
        </div>
      </div>

      {error ? <div className="cylfam-error">{error}</div> : null}

      <div className={`cylfam-content ${isFormOpen ? 'with-form' : 'no-form'}`}>
        {isFormOpen ? (
          <div className="cylfam-form-section">
            <CollapsibleFormPanel isOpen={isFormOpen} hideHeader>
              <CylinderFamilyForm
                selectedFamily={selected}
                onSubmit={handleSave}
                resetSeq={formResetSeq}
                gasTypes={gasTypes}
                onClose={() => {
                  setIsFormOpen(false);
                  setSelected(null);
                  setFormResetSeq((s) => s + 1);
                }}
              />
            </CollapsibleFormPanel>
          </div>
        ) : null}

        <div className="cylfam-list-section">
          <div className="list-header">
            <div className="list-header-actions">
              <span className="count-badge">{rows.length} Families</span>
              <button type="button" className="header-action-btn primary" onClick={handleAdd}>
                + Add Cylinder Family
              </button>
              <TableToolbar
                storageKey="cylinder-families"
                prefKey="table.columns.cylinder-families"
                companyId={companyId}
                branchId={branchId}
                columns={columns}
                rows={rows}
                visibleColumnIds={visibleColumnIds}
                onVisibleColumnIdsChange={setVisibleColumnIds}
                exportConfig={{ fileName: 'cylinder-families', scope: 'visible' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="cylfam-loading">Loading cylinder families...</div>
          ) : rows.length === 0 ? (
            <div className="cylfam-empty">No cylinder families found.</div>
          ) : (
            <div className="cylfam-table-wrapper">
              <table className="cylfam-table">
                <thead>
                  <tr>
                    {visibleColumns.map((c) => (
                      <th key={c.id}>{c.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const isExpanded = expandedIds.has(r.id);
                    return (
                      <React.Fragment key={r.id}>
                        <tr>
                          {visibleColumns.map((col) => {
                            if (col.id === '_expand') {
                              return (
                                <td key={col.id}>
                                  <button
                                    type="button"
                                    className={`cylfam-expand-btn ${isExpanded ? 'open' : ''}`}
                                    onClick={() => toggleExpanded(r.id)}
                                    title={isExpanded ? 'Collapse' : 'Expand'}
                                  >
                                    ▸
                                  </button>
                                </td>
                              );
                            }
                            if (col.id === 'actions') {
                              return (
                                <td key={col.id}>
                                  <div className="action-buttons-cell">
                                    <button className="btn-icon btn-edit" onClick={() => handleEdit(r)} title="Edit">
                                      ✏️
                                    </button>
                                    <button className="btn-icon btn-delete" onClick={() => handleDelete(r)} title="Deactivate">
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              );
                            }
                            const v = typeof col.accessor === 'function' ? col.accessor(r) : r[col.id];
                            return <td key={col.id}>{v}</td>;
                          })}
                        </tr>
                        {isExpanded ? (
                          <tr className="cylfam-expanded-row">
                            <td colSpan={visibleColumns.length}>
                              <ExpandedRowDetails row={r} />
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


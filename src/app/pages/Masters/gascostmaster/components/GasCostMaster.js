import React from 'react';
import { useAuth } from '../../../../../core/context/AuthContext';
import partyGasRateService from '../../../../../core/services/partyGasRateService';
import gasTypeService from '../../../../../core/services/gasTypeService';
import cylinderFamilyService from '../../../../../core/services/cylinderFamilyService';
import unitOfMeasureService from '../../../../../core/services/unitOfMeasureService';
import partyService from '../../../../../core/services/partyService';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import CollapsibleFormPanel from '../../../../../shared/components/CollapsibleFormPanel/CollapsibleFormPanel';
import PartyGasRateForm from './PartyGasRateForm';
import './GasCostMaster.css';

function fmtDateTime(v) {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}

function overlap(aFrom, aTo, bFrom, bTo) {
  const af = new Date(aFrom);
  const at = new Date(aTo);
  const bf = new Date(bFrom);
  const bt = new Date(bTo);
  if ([af, at, bf, bt].some((x) => Number.isNaN(x.getTime()))) return false;
  // [from, to) overlap check
  return af < bt && bf < at;
}

export default function GasCostMaster() {
  const { user } = useAuth();
  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  const [rows, setRows] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const [searchTerm, setSearchTerm] = React.useState('');
  const [activeFilter, setActiveFilter] = React.useState('all'); // all|1|0
  const [partyFilter, setPartyFilter] = React.useState('');
  const [gasTypeFilter, setGasTypeFilter] = React.useState('');

  const [parties, setParties] = React.useState([]);
  const [gasTypes, setGasTypes] = React.useState([]);
  const [cylinderFamilies, setCylinderFamilies] = React.useState([]);
  const [units, setUnits] = React.useState([]);

  const partyLabelById = React.useMemo(() => {
    const m = new Map();
    (parties || []).forEach((p) => m.set(String(p.value), p.label));
    return m;
  }, [parties]);
  const gasTypeLabelById = React.useMemo(() => {
    const m = new Map();
    (gasTypes || []).forEach((g) => m.set(String(g.value), g.label));
    return m;
  }, [gasTypes]);
  const cylFamilyLabelById = React.useMemo(() => {
    const m = new Map();
    (cylinderFamilies || []).forEach((c) => m.set(String(c.value), c.label));
    return m;
  }, [cylinderFamilies]);
  const uomLabelById = React.useMemo(() => {
    const m = new Map();
    (units || []).forEach((u) => m.set(String(u.value), u.label));
    return m;
  }, [units]);

  const fetchList = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {
        active: activeFilter,
        ...(partyFilter && partyFilter !== '__default__' ? { party_id: Number(partyFilter) } : {}),
        ...(gasTypeFilter ? { gas_type_id: Number(gasTypeFilter) } : {})
      };
      const res = await partyGasRateService.getPartyGasRates(params);
      const list = res.data || [];
      setRows(partyFilter === '__default__' ? list.filter((r) => r.party_id == null) : list);
    } catch (e) {
      setError(e?.message || 'Failed to load gas costs');
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, partyFilter, gasTypeFilter]);

  React.useEffect(() => {
    fetchList();
  }, [fetchList]);

  React.useEffect(() => {
    (async () => {
      try {
        const [g, u, cf, p] = await Promise.all([
          gasTypeService.getGasTypesDropdown({ active: 1 }),
          unitOfMeasureService.getUnits({ include_inactive: true, dropdown: true }),
          cylinderFamilyService.getCylinderFamilies({ dropdown: true, active: 'all' }),
          partyService.getParties({ company_id: companyId, branch_id: branchId, page: 1, limit: 200 })
        ]);

        setGasTypes(g?.data || []);
        setUnits(u?.data || []);

        const cyl = (cf?.data || []).map((x) => ({
          value: x.value ?? x.id,
          label: x.label ?? x.cylinder_family_name ?? x.cylinder_family_code ?? String(x.value ?? x.id ?? '')
        }));
        setCylinderFamilies(cyl.filter((x) => x.value != null && x.label));

        const partyOpts = (p?.data || [])
          .map((x) => ({
            value: x.id,
            label: `${x.party_code || x.id} - ${x.party_name || ''}`.trim()
          }))
          .filter((x) => x.value != null && x.label);
        setParties(partyOpts);
      } catch (e) {
        console.warn('Gas Cost meta load failed:', e);
      }
    })();
  }, [companyId, branchId]);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);
  const [formResetSeq, setFormResetSeq] = React.useState(0);

  const filteredRows = React.useMemo(() => {
    const q = String(searchTerm || '').trim().toLowerCase();
    if (!q) return rows || [];

    const list = rows || [];
    return list.filter((r) => {
      const partyLabel = r.party_id ? partyLabelById.get(String(r.party_id)) || String(r.party_id) : 'default';
      const gasLabel = r.gas_type_id ? gasTypeLabelById.get(String(r.gas_type_id)) || String(r.gas_type_id) : '';
      const cylLabel = r.cylinder_family_id
        ? cylFamilyLabelById.get(String(r.cylinder_family_id)) || String(r.cylinder_family_id)
        : 'volume';
      const uomLabel = r.unit_of_measure_id ? uomLabelById.get(String(r.unit_of_measure_id)) || String(r.unit_of_measure_id) : '';
      const blob = [
        partyLabel,
        gasLabel,
        cylLabel,
        uomLabel,
        r.ownership_type,
        r.rate,
        r.effective_from,
        r.effective_to,
        r.is_active ? 'active' : 'inactive'
      ]
        .filter((x) => x !== null && x !== undefined)
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [rows, searchTerm, partyLabelById, gasTypeLabelById, cylFamilyLabelById, uomLabelById]);

  const columns = React.useMemo(() => {
    const base = [
      {
        id: 'party',
        header: 'Party',
        accessor: (r) => (r.party_id ? partyLabelById.get(String(r.party_id)) || String(r.party_id) : 'Default'),
        defaultVisible: true
      },
      {
        id: 'ownership_type',
        header: 'Ownership',
        accessor: (r) => r.ownership_type || '-',
        defaultVisible: true
      },
      {
        id: 'gas_type',
        header: 'Gas Type',
        accessor: (r) => (r.gas_type_id ? gasTypeLabelById.get(String(r.gas_type_id)) || String(r.gas_type_id) : '-'),
        defaultVisible: true
      },
      {
        id: 'cylinder_family',
        header: 'Cylinder Family',
        accessor: (r) =>
          r.cylinder_family_id
            ? cylFamilyLabelById.get(String(r.cylinder_family_id)) || String(r.cylinder_family_id)
            : 'Volume-based',
        defaultVisible: true
      },
      {
        id: 'uom',
        header: 'UOM',
        accessor: (r) =>
          r.unit_of_measure_id ? uomLabelById.get(String(r.unit_of_measure_id)) || String(r.unit_of_measure_id) : '-',
        defaultVisible: true
      },
      { id: 'rate', header: 'Rate', accessor: (r) => (r.rate == null ? '-' : String(r.rate)), defaultVisible: true },
      { id: 'currency', header: 'Currency', accessor: (r) => r.currency || 'INR', defaultVisible: false },
      { id: 'effective_from', header: 'From', accessor: (r) => fmtDateTime(r.effective_from), defaultVisible: true },
      { id: 'effective_to', header: 'To', accessor: (r) => fmtDateTime(r.effective_to), defaultVisible: true },
      { id: 'is_active', header: 'Active', accessor: (r) => (r.is_active ? 'Yes' : 'No'), defaultVisible: true }
    ];

    return [...base, { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }];
  }, [partyLabelById, gasTypeLabelById, cylFamilyLabelById, uomLabelById]);

  const [visibleColumnIds, setVisibleColumnIds] = React.useState(() => {
    return columns.filter((c) => c.mandatory || c.defaultVisible === true).map((c) => c.id);
  });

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
    try {
      if (row?.id) {
        const res = await partyGasRateService.getPartyGasRateById(row.id);
        if (res?.success && res.data) {
          setSelected(res.data);
          setIsFormOpen(true);
          return;
        }
      }
    } catch (e) {
      console.warn('Falling back to row for edit gas cost:', e);
    }
    setSelected(row);
    setIsFormOpen(true);
  };

  const validateOverlap = React.useCallback(
    ({ currentId, payload, isEdit }) => {
      // If the new/updated record is inactive, allow overlap (backend may still enforce its own rule).
      if (payload?.is_active === false) return '';

      const combo = {
        party_id: isEdit ? selected?.party_id ?? null : payload.party_id ?? null,
        gas_type_id: isEdit ? selected?.gas_type_id : payload.gas_type_id,
        cylinder_family_id: isEdit ? selected?.cylinder_family_id ?? null : payload.cylinder_family_id ?? null,
        ownership_type: isEdit ? selected?.ownership_type : payload.ownership_type
      };

      const from = payload.effective_from;
      const to = payload.effective_to;
      const list = rows || [];
      const match = (r) =>
        String(r?.id ?? '') !== String(currentId ?? '') &&
        r.is_active === true &&
        String(r.party_id ?? '') === String(combo.party_id ?? '') &&
        String(r.gas_type_id ?? '') === String(combo.gas_type_id ?? '') &&
        String(r.cylinder_family_id ?? '') === String(combo.cylinder_family_id ?? '') &&
        String((r.ownership_type || '').toUpperCase()) === String((combo.ownership_type || '').toUpperCase());

      const conflict = list.find((r) => match(r) && overlap(from, to, r.effective_from, r.effective_to));
      if (conflict) {
        return 'Effective From/To overlaps with an existing rate for the same Party/Gas Type/Cylinder Family/Ownership combination.';
      }
      return '';
    },
    [rows, selected, activeFilter]
  );

  const handleSave = async (payload) => {
    setError('');
    try {
      const isEdit = !!selected?.id;
      const msg = validateOverlap({ currentId: selected?.id, payload, isEdit });
      if (msg) {
        setError(msg);
        return;
      }

      if (isEdit) {
        await partyGasRateService.updatePartyGasRate(selected.id, payload);
      } else {
        await partyGasRateService.createPartyGasRate(payload);
      }

      await fetchList();
      setIsFormOpen(false);
      setSelected(null);
      setFormResetSeq((s) => s + 1);
    } catch (e) {
      setError(e?.message || 'Save failed');
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this gas rate?')) return;
    try {
      await partyGasRateService.deactivatePartyGasRate(id);
      await fetchList();
    } catch (e) {
      alert(e?.message || 'Deactivate failed');
    }
  };

  return (
    <div className="gascost-master">
      <div className="gascost-header">
        <h1>Gas Cost</h1>
        <p className="gascost-subtitle">Manage party gas rates and default rates</p>
      </div>

      <div className="gascost-actions">
        <div className="gascost-search">
          <input
            className="gascost-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search gas costs..."
          />
          <span className="gascost-search-icon">🔍</span>
        </div>

        <div className="gascost-status-filters">
          <button
            type="button"
            className={`gascost-chip ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`gascost-chip ${activeFilter === 1 || activeFilter === '1' ? 'active' : ''}`}
            onClick={() => setActiveFilter(1)}
          >
            Active
          </button>
          <button
            type="button"
            className={`gascost-chip ${activeFilter === 0 || activeFilter === '0' ? 'active' : ''}`}
            onClick={() => setActiveFilter(0)}
          >
            Inactive
          </button>
        </div>
      </div>

      <div className="gascost-filters-row">
        <div className="gascost-filter">
          <label>Party</label>
          <select value={partyFilter} onChange={(e) => setPartyFilter(e.target.value)}>
            <option value="">All</option>
            <option value="__default__">Default rates only</option>
            {parties.map((p) => (
              <option key={p.value} value={String(p.value)}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="gascost-filter">
          <label>Gas Type</label>
          <select value={gasTypeFilter} onChange={(e) => setGasTypeFilter(e.target.value)}>
            <option value="">All</option>
            {gasTypes.map((g) => (
              <option key={g.value} value={String(g.value)}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? <div className="gascost-error">{error}</div> : null}

      <div className={`gascost-content ${isFormOpen ? 'with-form' : 'no-form'}`}>
        {isFormOpen ? (
          <div className="gascost-form-section">
            <CollapsibleFormPanel isOpen={isFormOpen} hideHeader>
              <PartyGasRateForm
                selectedRate={selected}
                resetSeq={formResetSeq}
                onClose={() => {
                  setIsFormOpen(false);
                  setSelected(null);
                  setFormResetSeq((s) => s + 1);
                }}
                onSubmit={handleSave}
                parties={parties}
                gasTypes={gasTypes}
                cylinderFamilies={cylinderFamilies}
                units={units}
              />
            </CollapsibleFormPanel>
          </div>
        ) : null}

        <div className="gascost-list-section">
          <div className="list-header">
            <div className="list-header-right">
              <span className="count-badge">{filteredRows.length} Rates</span>
              <button type="button" className="header-action-btn primary" onClick={handleAdd}>
                + Add Gas Cost
              </button>
              <TableToolbar
                storageKey="gas-costs"
                prefKey="table.columns.gas-costs"
                companyId={companyId}
                branchId={branchId}
                columns={columns}
                rows={filteredRows}
                visibleColumnIds={visibleColumnIds}
                onVisibleColumnIdsChange={setVisibleColumnIds}
                exportConfig={{ fileName: 'gas-costs', scope: 'visible' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading gas costs...</p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">💰</span>
              <p>No gas costs found</p>
              <span className="empty-hint">Add a gas cost using the form</span>
            </div>
          ) : (
            <div className="gascost-table-wrapper">
              <table className="gascost-table">
                <thead>
                  <tr>
                    {visibleColumns.map((c) => (
                      <th key={c.id}>{c.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((r) => (
                    <tr key={r.id}>
                      {visibleColumns.map((c) => {
                        if (c.id === 'actions') {
                          return (
                            <td key="actions" className="actions-cell">
                              <button
                                type="button"
                                className="btn-action-icon"
                                title="Edit"
                                onClick={() => handleEdit(r)}
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                className="btn-action-icon danger"
                                title="Deactivate"
                                onClick={() => handleDeactivate(r.id)}
                              >
                                🗑️
                              </button>
                            </td>
                          );
                        }
                        return <td key={c.id}>{c.accessor ? c.accessor(r) : ''}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


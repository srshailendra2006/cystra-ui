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
import GasCostHistoryModal from './GasCostHistoryModal';
import GasRateUploadModal from './GasRateUploadModal';
import './GasCostMaster.css';

function fmtDateTime(v) {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}

function overlap(aFrom, aTo, bFrom, bTo) {
  const af = new Date(aFrom);
  const at = aTo ? new Date(aTo) : null;
  const bf = new Date(bFrom);
  const bt = bTo ? new Date(bTo) : null;
  if (Number.isNaN(af.getTime()) || Number.isNaN(bf.getTime())) return false;
  if (at && Number.isNaN(at.getTime())) return false;
  if (bt && Number.isNaN(bt.getTime())) return false;

  // Treat open-ended (null/empty) as Infinity
  const aEnd = at ? at.getTime() : Number.POSITIVE_INFINITY;
  const bEnd = bt ? bt.getTime() : Number.POSITIVE_INFINITY;
  // [from, to) overlap check
  return af.getTime() < bEnd && bf.getTime() < aEnd;
}

function toLocalDateTimeString(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
        active: activeFilter
      };
      const res = await partyGasRateService.getPartyGasRates(params);
      setRows(res.data || []);
    } catch (e) {
      setError(e?.message || 'Failed to load gas costs');
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter]);

  React.useEffect(() => {
    fetchList();
  }, [fetchList]);

  React.useEffect(() => {
    (async () => {
      try {
        const [g, u, cf, p] = await Promise.all([
          // Use full list to ensure dropdown values are numeric IDs (API dropdown may return codes).
          gasTypeService.getGasTypes({ active: 1 }),
          unitOfMeasureService.getUnits({ include_inactive: true, dropdown: true }),
          // Use full list to ensure dropdown values are numeric CylinderFamilyID (dropdown may return code).
          cylinderFamilyService.getCylinderFamilies({ active: 'all' }),
          partyService.getParties({ company_id: companyId, branch_id: branchId, page: 1, limit: 200 })
        ]);

        const gasOpts = (g?.data || [])
          .map((x) => ({
            value: x.id ?? x.GasTypeID ?? x.gas_type_id,
            label: x.gas_code && x.gas_name ? `${x.gas_code} - ${x.gas_name}` : x.gas_name || x.gas_code || String(x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);
        setGasTypes(gasOpts);
        setUnits(u?.data || []);

        const cyl = (cf?.data || [])
          .map((x) => ({
            value: x.id ?? x.CylinderFamilyID ?? x.cylinder_family_id,
            label:
              x.cylinder_family_code && x.cylinder_family_name
                ? `${x.cylinder_family_code} - ${x.cylinder_family_name}`
                : x.cylinder_family_name || x.cylinder_family_code || String(x.id ?? '')
          }))
          .filter((x) => x.value != null && x.label);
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
  const [formMode, setFormMode] = React.useState('create'); // create | revise
  const [showUploadModal, setShowUploadModal] = React.useState(false);

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [historyRows, setHistoryRows] = React.useState([]);
  const [historyTitle, setHistoryTitle] = React.useState('');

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
        defaultVisible: false,
        mandatory: false
      },
      {
        id: 'ownership_type',
        header: 'Ownership',
        accessor: (r) => {
          const own = String(r.ownership_type || '').toUpperCase();
          if (!own) return '-';
          if (own === 'OWN') return 'OWN (Company)';
          if (own === 'PARTY') return 'PARTY';
          return own;
        },
        defaultVisible: true,
        mandatory: true
      },
      {
        id: 'gas_type',
        header: 'Gas Type',
        accessor: (r) => (r.gas_type_id ? gasTypeLabelById.get(String(r.gas_type_id)) || String(r.gas_type_id) : '-'),
        defaultVisible: true,
        mandatory: true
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
      { id: 'rate', header: 'Rate', accessor: (r) => (r.rate == null ? '-' : String(r.rate)), defaultVisible: true, mandatory: true },
      { id: 'currency', header: 'Currency', accessor: (r) => r.currency || 'INR', defaultVisible: false },
      { id: 'effective_from', header: 'From', accessor: (r) => fmtDateTime(r.effective_from), defaultVisible: true, mandatory: true },
      {
        id: 'effective_to',
        header: 'To',
        accessor: (r) =>
          !r.effective_to || String(r.effective_to).startsWith('9999-12-31') ? 'Open-ended' : fmtDateTime(r.effective_to),
        defaultVisible: true,
        mandatory: true
      },
      { id: 'is_active', header: 'Active', accessor: (r) => (r.is_active ? 'Yes' : 'No'), defaultVisible: true, mandatory: true }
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

  // Safety: if user prefs accidentally hide everything except actions, restore sensible defaults.
  React.useEffect(() => {
    const set = new Set(visibleColumnIds || []);
    const nonActions = (columns || []).filter((c) => c.id !== 'actions' && c.defaultVisible);
    const hasAnyNonAction = nonActions.some((c) => set.has(c.id));
    if (!hasAnyNonAction) {
      setVisibleColumnIds(columns.filter((c) => c.mandatory || c.defaultVisible === true).map((c) => c.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns]);

  const handleAdd = () => {
    setSelected(null);
    setFormMode('create');
    setIsFormOpen(true);
  };

  const handleRevise = async (row) => {
    // Revise Rate workflow only for ACTIVE rows (we want to keep history).
    if (!row?.is_active) return;

    try {
      if (row?.id) {
        const res = await partyGasRateService.getPartyGasRateById(row.id);
        if (res?.success && res.data) {
          setSelected(res.data);
          setFormMode('revise');
          setIsFormOpen(true);
          return;
        }
      }
    } catch (e) {
      console.warn('Falling back to row for revise gas cost:', e);
    }

    setSelected(row);
    setFormMode('revise');
    setIsFormOpen(true);
  };

  const openHistory = async (row) => {
    if (!row) return;
    setHistoryOpen(true);
    setHistoryRows([]);
    setHistoryTitle('Gas Cost History');
    try {
      // Fetch broad (active=all) and filter client-side for exact dimension match.
      // If party_id is set, include it; if null (default), omit to avoid backend treating it as "default only".
      const params = { active: 'all' };
      if (row.party_id != null) params.party_id = row.party_id;
      if (row.gas_type_id != null) params.gas_type_id = row.gas_type_id;

      const res = await partyGasRateService.getPartyGasRates(params);
      const all = res.data || [];

      const match = (r) =>
        String(r.party_id ?? '') === String(row.party_id ?? '') &&
        String(r.gas_type_id ?? '') === String(row.gas_type_id ?? '') &&
        String(r.cylinder_family_id ?? '') === String(row.cylinder_family_id ?? '') &&
        String(r.unit_of_measure_id ?? '') === String(row.unit_of_measure_id ?? '') &&
        String((r.ownership_type || '').toUpperCase()) === String((row.ownership_type || '').toUpperCase());

      const filtered = all.filter(match).sort((a, b) => new Date(b.effective_from) - new Date(a.effective_from));
      setHistoryRows(filtered);

      const gas = row.gas_type_id ? gasTypeLabelById.get(String(row.gas_type_id)) || String(row.gas_type_id) : 'Gas';
      const own = String(row.ownership_type || '').toUpperCase() || '-';
      setHistoryTitle(`${gas} • ${own}`);
    } catch (e) {
      console.warn('History fetch failed:', e);
    }
  };

  const validateOverlap = React.useCallback(
    ({ currentId, payload, isEdit }) => {
      // If the new/updated record is inactive, allow overlap (backend may still enforce its own rule).
      if (payload?.is_active === false) return '';

      // Ownership = OWN => party_id must be treated as NULL (Party must not apply)
      const normalizedPayloadPartyId =
        String(payload?.ownership_type || '').toUpperCase() === 'OWN' ? null : payload?.party_id ?? null;

      const combo = {
        party_id: isEdit ? selected?.party_id ?? null : normalizedPayloadPartyId,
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
      const isRevise = formMode === 'revise' && !!selected?.id;
      // Important: In revise flow we close the currently-active row first, so it must be excluded
      // from overlap validation (otherwise it will always "overlap" with the new revision).
      const msg = validateOverlap({ currentId: selected?.id, payload, isEdit: false });
      if (msg) {
        setError(msg);
        return;
      }

      if (isRevise) {
        // 1) Close/deactivate old row (PUT)
        // effective_to = new_effective_from - 1 day
        // is_active = false
        const newFrom = new Date(payload.effective_from);
        const oldFrom = new Date(selected.effective_from);
        if (Number.isNaN(newFrom.getTime())) throw new Error('Invalid Effective From');
        if (Number.isNaN(oldFrom.getTime())) throw new Error('Invalid existing Effective From');
        if (newFrom <= oldFrom) {
          throw new Error('Effective From (new) must be after the existing Effective From to revise rate.');
        }

        const closeTo = new Date(newFrom.getTime());
        closeTo.setDate(closeTo.getDate() - 1);
        const closeToStr = toLocalDateTimeString(closeTo);

        await partyGasRateService.updatePartyGasRate(selected.id, {
          effective_to: closeToStr,
          is_active: false
        });

        // 2) Insert new row (POST) with same dimensions
        await partyGasRateService.createPartyGasRate(payload);
      } else {
        // Normal create
        await partyGasRateService.createPartyGasRate(payload);
      }

      await fetchList();
      setIsFormOpen(false);
      setSelected(null);
      setFormResetSeq((s) => s + 1);
      setFormMode('create');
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
                  setFormMode('create');
                }}
                onSubmit={handleSave}
                parties={parties}
                gasTypes={gasTypes}
                cylinderFamilies={cylinderFamilies}
                units={units}
                mode={formMode}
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
              <button type="button" className="header-action-btn" onClick={() => setShowUploadModal(true)}>
                ⬆️ Upload CSV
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
                      <th
                        key={c.id}
                        className={
                          c.id === 'actions'
                            ? 'actions-cell'
                            : c.id === 'rate' || c.id === 'is_active'
                              ? 'center-cell'
                              : undefined
                        }
                      >
                        {c.header}
                      </th>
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
                                title={r.is_active ? 'Revise Rate' : 'Revise available only for active rows'}
                                onClick={() => handleRevise(r)}
                                disabled={!r.is_active}
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                className="btn-action-icon"
                                title="History"
                                onClick={() => openHistory(r)}
                              >
                                🕘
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
                        return (
                          <td key={c.id} className={c.id === 'rate' || c.id === 'is_active' ? 'center-cell' : undefined}>
                            {c.accessor ? c.accessor(r) : ''}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {historyOpen ? (
        <GasCostHistoryModal
          title={historyTitle}
          rows={historyRows}
          onClose={() => {
            setHistoryOpen(false);
            setHistoryRows([]);
          }}
        />
      ) : null}

      {showUploadModal ? (
        <GasRateUploadModal
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={() => {
            fetchList();
          }}
        />
      ) : null}
    </div>
  );
}


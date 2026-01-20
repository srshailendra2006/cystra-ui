import React from 'react';
import { useAuth } from '../../../../../core/context/AuthContext';
import gasTypeService from '../../../../../core/services/gasTypeService';
import gasCategoryService from '../../../../../core/services/gasCategoryService';
import unitOfMeasureService from '../../../../../core/services/unitOfMeasureService';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import CollapsibleFormPanel from '../../../../../shared/components/CollapsibleFormPanel/CollapsibleFormPanel';
import GasTypeForm from './GasTypeForm';
import './GasTypeMaster.css';

export default function GasTypeMaster() {
  const { user } = useAuth();
  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  // Best-effort admin detection for UI gating (backend must enforce real authorization).
  const isAdmin = React.useMemo(() => {
    const roleName =
      user?.role_name ??
      user?.RoleName ??
      user?.role?.role_name ??
      user?.role?.RoleName ??
      user?.role?.name ??
      user?.Role ??
      '';
    const perm =
      user?.permission_level ??
      user?.PermissionLevel ??
      user?.role_permission_level ??
      user?.role?.permission_level ??
      user?.role?.PermissionLevel ??
      null;
    const role = String(roleName || '').toLowerCase();
    if (user?.is_admin === true) return true;
    if (role.includes('admin') || role.includes('super')) return true;
    if (perm != null && Number(perm) >= 90) return true;
    return false;
  }, [user]);

  const [rows, setRows] = React.useState([]);
  const [allRows, setAllRows] = React.useState([]); // for validation (not affected by search filter)
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [scopeFilter, setScopeFilter] = React.useState('all'); // all | system | company

  const [gasCategories, setGasCategories] = React.useState([]);
  const [unitOfMeasures, setUnitOfMeasures] = React.useState([]);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);
  const [formResetSeq, setFormResetSeq] = React.useState(0);

  const toHeader = React.useCallback((key) => {
    return String(key || '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }, []);

  const isIdLike = React.useCallback((key) => {
    const k = String(key || '').toLowerCase();
    if (k === 'id') return true;
    if (k.endsWith('_id')) return true;
    if (k === 'created_by' || k === 'updated_by') return true;
    return false;
  }, []);

  const fetchList = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await gasTypeService.getGasTypes({
        active: 1,
        search: searchTerm || undefined
      });
      setRows(res.data || []);
    } catch (e) {
      setError(e?.message || 'Failed to load gas types');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm]);

  const fetchAllForValidation = React.useCallback(async () => {
    try {
      const res = await gasTypeService.getGasTypes({ active: 1 });
      setAllRows(res.data || []);
    } catch (e) {
      // Non-blocking: uniqueness validation will fall back to current rows.
      console.warn('Failed to fetch full gas type list for validation:', e);
    }
  }, []);

  React.useEffect(() => {
    fetchList();
  }, [fetchList]);

  React.useEffect(() => {
    fetchAllForValidation();
  }, [fetchAllForValidation]);

  const filteredRows = React.useMemo(() => {
    const list = rows || [];
    if (scopeFilter === 'system') return list.filter((r) => !!r.is_system_defined);
    if (scopeFilter === 'company') return list.filter((r) => !r.is_system_defined);
    return list;
  }, [rows, scopeFilter]);

  const normalizeKey = React.useCallback((v) => String(v ?? '').trim().toLowerCase(), []);

  const validateUnique = React.useCallback(
    ({ payload, currentId }) => {
      const code = normalizeKey(payload?.gas_code);
      const name = normalizeKey(payload?.gas_name);
      const list = Array.isArray(allRows) && allRows.length ? allRows : rows || [];
      const creatingSystem = !!payload?.is_system_defined;

      const other = (r) => String(r?.id ?? '') !== String(currentId ?? '');

      const codeDup = list.find((r) => other(r) && normalizeKey(r?.gas_code) === code);
      if (codeDup) {
        if (codeDup?.is_system_defined && !creatingSystem) {
          return `Gas Code "${payload.gas_code}" already exists as a System-defined gas. Please reuse the system gas (do not create a duplicate company gas).`;
        }
        return `Gas Code "${payload.gas_code}" already exists in this company.`;
      }

      const nameDup = list.find((r) => other(r) && normalizeKey(r?.gas_name) === name);
      if (nameDup) {
        if (nameDup?.is_system_defined && !creatingSystem) {
          return `Gas Name "${payload.gas_name}" already exists as a System-defined gas. Please reuse the system gas (do not create a duplicate company gas).`;
        }
        return `Gas Name "${payload.gas_name}" already exists in this company.`;
      }

      return '';
    },
    [allRows, rows, normalizeKey]
  );

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [catsRes, uomsRes] = await Promise.all([
          gasCategoryService.getGasCategories({
            dropdown: true,
            include_inactive: false,
            company_id: companyId,
            branch_id: branchId
          }),
          unitOfMeasureService.getUnits({
            dropdown: true,
            include_inactive: false,
            company_id: companyId,
            branch_id: branchId
          })
        ]);
        if (cancelled) return;
        setGasCategories(catsRes.data || []);
        setUnitOfMeasures(uomsRes.data || []);
      } catch (e) {
        // Don't block the page; keep numeric IDs as fallback, but show a soft warning.
        console.warn('Failed to load dropdowns for Gas Type form:', e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const columns = React.useMemo(() => {
    const base = [
      { id: 'gas_code', header: 'Gas Code', accessor: (r) => r.gas_code || '-', mandatory: true, defaultVisible: true },
      { id: 'gas_name', header: 'Gas Name', accessor: (r) => r.gas_name || '-', defaultVisible: true },
      {
        id: 'scope',
        header: 'Scope',
        accessor: (r) => (r.is_system_defined ? 'System' : 'Company'),
        defaultVisible: true
      },
      { id: 'gas_state', header: 'Gas State', accessor: (r) => r.gas_state || '-', defaultVisible: true },
      {
        id: 'is_active',
        header: 'Active',
        accessor: (r) => (r.is_active ? 'Yes' : 'No'),
        defaultVisible: false
      },
      { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }
    ];

    const seen = new Set(base.map((c) => c.id));
    const keys = new Set();
    (rows || []).forEach((row) => {
      Object.keys(row || {}).forEach((k) => {
        if (seen.has(k)) return;
        if (k.startsWith('_')) return;
        if (k === 'actions') return;
        if (k === 'is_system_defined') return; // shown via Scope badge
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

  // Keep mandatory columns always included + prune removed columns on schema changes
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
      const res = await gasTypeService.getGasTypeById(row.id);
      setSelected(res.data);
      setIsFormOpen(true);
    } catch (e) {
      setError(e?.message || 'Failed to load gas type');
    }
  };

  const handleSave = async (payload) => {
    setError('');
    try {
      const msg = validateUnique({ payload, currentId: selected?.id });
      if (msg) {
        setError(msg);
        return;
      }

      if (selected?.id) {
        await gasTypeService.updateGasType(selected.id, payload);
      } else {
        await gasTypeService.createGasType(payload);
      }
      await fetchList();
      await fetchAllForValidation();
      setIsFormOpen(false);
      setSelected(null);
      setFormResetSeq((s) => s + 1);
    } catch (e) {
      setError(e?.message || 'Save failed');
    }
  };

  const handleDelete = async (row) => {
    const ok = window.confirm(`Delete Gas Type "${row.gas_name || row.gas_code || row.id}"?`);
    if (!ok) return;
    setError('');
    try {
      await gasTypeService.deleteGasType(row.id);
      await fetchList();
    } catch (e) {
      setError(e?.message || 'Delete failed');
    }
  };

  return (
    <div className="gtm-master">
      <div className="gtm-header">
        <h1>Gas Type</h1>
        <p className="gtm-subtitle">Manage gas type master data</p>
      </div>

      <div className="gtm-actions">
        <div className="gtm-search">
          <input
            className="gtm-search-input"
            placeholder="Search gas types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="gtm-search-icon">🔍</span>
        </div>
        <div className="gtm-scope-filters">
          <button
            type="button"
            className={`gtm-chip ${scopeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setScopeFilter('all')}
          >
            All
          </button>
          <button
            type="button"
            className={`gtm-chip ${scopeFilter === 'system' ? 'active' : ''}`}
            onClick={() => setScopeFilter('system')}
          >
            System
          </button>
          <button
            type="button"
            className={`gtm-chip ${scopeFilter === 'company' ? 'active' : ''}`}
            onClick={() => setScopeFilter('company')}
          >
            Company
          </button>
        </div>
      </div>

      {error ? <div className="gtm-error">{error}</div> : null}

      <div className={`gtm-content ${isFormOpen ? 'with-form' : 'no-form'}`}>
        {isFormOpen ? (
          <div className="gtm-form-section">
            <CollapsibleFormPanel isOpen={isFormOpen} hideHeader>
              <GasTypeForm
                selectedGasType={selected}
                onSubmit={handleSave}
                resetSeq={formResetSeq}
                gasCategories={gasCategories}
                unitOfMeasures={unitOfMeasures}
                allowSystemDefined={isAdmin}
                onClose={() => {
                  setIsFormOpen(false);
                  setSelected(null);
                  setFormResetSeq((s) => s + 1);
                }}
              />
            </CollapsibleFormPanel>
          </div>
        ) : null}

        <div className="gtm-list-section">
          <div className="list-header">
            <div className="list-header-actions">
              <span className="count-badge">{filteredRows.length} Gas Types</span>
              <button type="button" className="header-action-btn primary" onClick={handleAdd}>
                + Add Gas Type
              </button>
              <TableToolbar
                storageKey="gas-types"
                prefKey="table.columns.gas-types"
                companyId={companyId}
                branchId={branchId}
                columns={columns}
                rows={filteredRows}
                visibleColumnIds={visibleColumnIds}
                onVisibleColumnIdsChange={setVisibleColumnIds}
                exportConfig={{ fileName: 'gas-types', scope: 'visible' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="gtm-loading">Loading gas types...</div>
          ) : filteredRows.length === 0 ? (
            <div className="gtm-empty">No gas types found.</div>
          ) : (
            <div className="gtm-table-wrapper">
              <table className="gtm-table">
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
                      {visibleColumns.map((col) => {
                        if (col.id === 'actions') {
                          const isSystem = !!r.is_system_defined;
                          const lock = isSystem && !isAdmin;
                          return (
                            <td key="actions">
                              <div className="action-buttons-cell">
                                <button
                                  className={`btn-icon btn-edit ${lock ? 'btn-disabled' : ''}`}
                                  onClick={() => (lock ? null : handleEdit(r))}
                                  title={lock ? 'System-defined gas type is read-only' : 'Edit'}
                                  disabled={lock}
                                >
                                  ✏️
                                </button>
                                <button
                                  className={`btn-icon btn-delete ${lock ? 'btn-disabled' : ''}`}
                                  onClick={() => (lock ? null : handleDelete(r))}
                                  title={lock ? 'System-defined gas type is read-only' : 'Delete'}
                                  disabled={lock}
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          );
                        }
                        if (col.id === 'scope') {
                          return (
                            <td key={col.id}>
                              <span className={`gtm-scope-badge ${r.is_system_defined ? 'system' : 'company'}`}>
                                {r.is_system_defined ? 'System' : 'Company'}
                              </span>
                            </td>
                          );
                        }

                        const v = typeof col.accessor === 'function' ? col.accessor(r) : r[col.id];
                        return <td key={col.id}>{v}</td>;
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


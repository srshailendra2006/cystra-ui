import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../../../core/context/AuthContext';
import partyService from '../../../../../core/services/partyService';
import PartyForm from './PartyForm';
import PartyUploadModal from './PartyUploadModal';
import TableToolbar from '../../../../../shared/components/TableToolbar/TableToolbar';
import CollapsibleFormPanel from '../../../../../shared/components/CollapsibleFormPanel/CollapsibleFormPanel';
import './PartyMaster.css';

// Enum options (UI-driven)
const COMPANY_CATEGORY_OPTIONS = [
  { id: '', name: 'None' },
  { id: 1, name: 'Public' },
  { id: 2, name: 'Private' },
  { id: 3, name: 'Limited' },
  { id: 4, name: 'Partner' }
];

const GST_TYPE_OPTIONS = [
  { id: '', name: 'None' },
  { id: 1, name: 'Business GST' },
  { id: 2, name: 'Tax Deductor' },
  { id: 3, name: 'Business SEZ' },
  { id: 4, name: 'SEZ Developer' }
];

const MSME_TYPE_OPTIONS = [
  { id: '', name: 'None' },
  { id: 1, name: 'Micro' },
  { id: 2, name: 'Small' },
  { id: 3, name: 'Medium' }
];

const PartyMaster = () => {
  const { user } = useAuth();

  const companyId = user?.company_id || 1;
  const branchId = user?.branch_id || 1;

  const [parties, setParties] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedParty, setSelectedParty] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [partyTypes, setPartyTypes] = useState([]);
  const [partyCategories, setPartyCategories] = useState([]);
  const [partyAddresses, setPartyAddresses] = useState([]); // existing + drafts, may include _deleted/_tempId
  const [formResetSeq, setFormResetSeq] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const partyTypeNameById = React.useMemo(() => {
    const map = new Map();
    (partyTypes || []).forEach((t) => map.set(String(t.id), t.name));
    return map;
  }, [partyTypes]);

  const partyCategoryNameById = React.useMemo(() => {
    const map = new Map();
    (partyCategories || []).forEach((c) => map.set(String(c.id), c.name));
    return map;
  }, [partyCategories]);

  const fetchParties = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await partyService.getParties({
        company_id: companyId,
        branch_id: branchId,
        page: 1,
        limit: 100,
        search: searchTerm || undefined
      });
      if (res.success) {
        setParties(res.data || []);
      }
    } catch (e) {
      console.error('Error fetching parties:', e);
      setError(e.message || 'Failed to load parties');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchParties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  // Fetch Party Type/Category + other master data (for dropdowns)
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [typesRes, categoriesRes] = await Promise.all([
          partyService.getPartyTypes(),
          partyService.getPartyCategories()
        ]);

        if (typesRes?.success) setPartyTypes(typesRes.data || []);
        if (categoriesRes?.success) setPartyCategories(categoriesRes.data || []);
      } catch (e) {
        console.error('Error fetching party type/category:', e);
        // Keep parties page functional even if meta fails
      }
    };

    fetchMeta();
  }, []);

  const normalizeAddressRow = (a) => ({
    address_id: a.address_id ?? a.AddressID ?? a.id ?? null,
    address_type: a.address_type ?? a.AddressType ?? a.addressType ?? 'Billing',
    address1: a.address1 ?? a.Address1 ?? '',
    address2: a.address2 ?? a.Address2 ?? null,
    address3: a.address3 ?? a.Address3 ?? null,
    city_id: a.city_id ?? a.CityID ?? null,
    state_id: a.state_id ?? a.StateID ?? null,
    country_id: a.country_id ?? a.CountryID ?? null,
    pincode: a.pincode ?? a.pin_code ?? a.PinCode ?? null,
    is_default: a.is_default ?? a.IsDefault ?? false
  });

  const syncPartyAddresses = async (partyId) => {
    const current = partyAddresses || [];
    const toDelete = current.filter((a) => a._deleted && a.address_id);
    const toUpsert = current.filter((a) => !a._deleted);

    for (const addr of toDelete) {
      await partyService.deletePartyAddress(addr.address_id, {
        company_id: companyId,
        branch_id: branchId
      });
    }

    for (const addr of toUpsert) {
      const payload = {
        company_id: companyId,
        branch_id: branchId,
        address: {
          address_type: addr.address_type,
          address1: addr.address1,
          address2: addr.address2 ?? null,
          address3: addr.address3 ?? null,
          city_id: addr.city_id ?? null,
          state_id: addr.state_id ?? null,
          country_id: addr.country_id ?? null,
          pincode: addr.pincode ?? null,
          is_default: addr.is_default ?? null
        }
      };

      if (addr.address_id) {
        await partyService.updatePartyAddress(addr.address_id, payload);
      } else {
        await partyService.createPartyAddress(partyId, payload);
      }
    }
  };

  // Persist single address immediately (used by Add/Edit Address modal when editing an existing party)
  const persistAddress = async (addr) => {
    if (!selectedParty?.id) return;

    const payload = {
      company_id: companyId,
      branch_id: branchId,
      address: {
        address_type: addr.address_type,
        address1: addr.address1,
        address2: addr.address2 ?? null,
        address3: addr.address3 ?? null,
        city_id: addr.city_id ?? null,
        state_id: addr.state_id ?? null,
        country_id: addr.country_id ?? null,
        pincode: addr.pincode ?? null,
        is_default: addr.is_default ?? null
      }
    };

    if (addr.address_id) {
      await partyService.updatePartyAddress(addr.address_id, payload);
    } else {
      await partyService.createPartyAddress(selectedParty.id, payload);
    }

    // Reload from DB so UI matches persisted state
    const res = await partyService.getPartyAddresses(selectedParty.id, {
      company_id: companyId,
      branch_id: branchId
    });
    if (res?.success) setPartyAddresses((res.data || []).map(normalizeAddressRow));
  };

  const persistDeleteAddress = async (addr) => {
    if (!selectedParty?.id) return;
    if (!addr?.address_id) return;

    await partyService.deletePartyAddress(addr.address_id, {
      company_id: companyId,
      branch_id: branchId
    });

    const res = await partyService.getPartyAddresses(selectedParty.id, {
      company_id: companyId,
      branch_id: branchId
    });
    if (res?.success) setPartyAddresses((res.data || []).map(normalizeAddressRow));
  };

  const handleSaveParty = async (partyData, meta) => {
    try {
      const payload = {
        ...partyData,
        company_id: companyId,
        branch_id: branchId,
        created_by: user?.user_id || user?.id || 1
      };

      // API expects these (new DB columns PartyPhone/PartyEmail)
      const normalizeOptionalText = (v) => {
        if (v === null || v === undefined) return null;
        const s = String(v).trim();
        return s.length ? s : null;
      };

      payload.party_phone = normalizeOptionalText(payload.party_phone ?? payload.phone);
      payload.party_email = normalizeOptionalText(payload.party_email ?? payload.email);

      // Avoid DB CHECK constraint failures (EmailFormat) when UI sends "".
      // If user entered something non-empty but invalid, stop early with a clear message.
      if (payload.party_email && !/\S+@\S+\.\S+/.test(payload.party_email)) {
        alert('Please enter a valid email address (or leave Email blank).');
        return;
      }

      // Ensure IDs are numbers or null (API expects IDs, optional)
      payload.party_type_id = payload.party_type_id ? Number(payload.party_type_id) : null;
      payload.party_category_id = payload.party_category_id ? Number(payload.party_category_id) : null;
      payload.company_category_id = payload.company_category_id ? Number(payload.company_category_id) : null;
      payload.gst_type_id = payload.gst_type_id ? Number(payload.gst_type_id) : null;
      payload.msme_type_id = payload.msme_type_id ? Number(payload.msme_type_id) : null;

      if (selectedParty?.id) {
        const res = await partyService.updateParty(selectedParty.id, payload);
        if (res.success) {
          // Sync addresses (use local state; meta is included for future extensions)
          await syncPartyAddresses(selectedParty.id);
          alert('Party updated successfully!');
          setSelectedParty(null);
          setPartyAddresses([]);
          setFormResetSeq((s) => s + 1);
          setIsFormOpen(false);
          fetchParties();
        }
      } else {
        const res = await partyService.createParty(payload);
        if (res.success) {
          const newPartyId = res.data?.id ?? res.data?.party_id ?? res.data?.PartyID;
          if (newPartyId) {
            await syncPartyAddresses(newPartyId);
          }
          alert('Party added successfully!');
          setSelectedParty(null);
          setPartyAddresses([]);
          setFormResetSeq((s) => s + 1);
          setIsFormOpen(false);
          fetchParties();
        }
      }
    } catch (e) {
      console.error('Error saving party:', e);
      alert(e.message || 'Failed to save party');
    }
  };

  const handleEditParty = async (party) => {
    // Try to fetch full details so edit form dropdowns + contact_person prefill correctly
    try {
      if (party?.id) {
        const res = await partyService.getPartyById(party.id, {
          company_id: companyId,
          branch_id: branchId
        });
        if (res?.success && res.data) {
          setSelectedParty(res.data);
          setIsFormOpen(true);
          return;
        }
      }
    } catch (e) {
      // Fallback to row data if endpoint isn't available or returns error
      console.warn('Falling back to list row for edit party:', e);
    }

    setSelectedParty(party);
    setIsFormOpen(true);
  };

  const handleAddNewParty = () => {
    setSelectedParty(null);
    setPartyAddresses([]);
    setIsFormOpen(true);
  };

  const handleDeleteParty = async (partyId) => {
    if (!window.confirm('Are you sure you want to delete this party?')) return;
    try {
      const res = await partyService.deleteParty(partyId, {
        company_id: companyId,
        branch_id: branchId
      });
      if (res.success) {
        alert('Party deleted successfully!');
        fetchParties();
      }
    } catch (e) {
      console.error('Error deleting party:', e);
      alert(e.message || 'Failed to delete party');
    }
  };

  // Load addresses when editing a party
  useEffect(() => {
    const loadAddresses = async () => {
      if (!selectedParty?.id) return;
      try {
        const res = await partyService.getPartyAddresses(selectedParty.id, {
          company_id: companyId,
          branch_id: branchId
        });
        if (res?.success) {
          setPartyAddresses((res.data || []).map(normalizeAddressRow));
        }
      } catch (e) {
        console.error('Error fetching party addresses:', e);
      }
    };

    loadAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedParty?.id]);

  const filteredParties = searchTerm
    ? parties.filter((p) => {
        const q = searchTerm.toLowerCase();
        const typeName = p.party_type_id ? partyTypeNameById.get(String(p.party_type_id)) : '';
        const categoryName = p.party_category_id
          ? partyCategoryNameById.get(String(p.party_category_id))
          : '';

        return (
          (p.party_code && p.party_code.toLowerCase().includes(q)) ||
          (p.party_name && p.party_name.toLowerCase().includes(q)) ||
          (typeName && typeName.toLowerCase().includes(q)) ||
          (categoryName && categoryName.toLowerCase().includes(q)) ||
          (p.phone && p.phone.toLowerCase().includes(q)) ||
          (p.email && p.email.toLowerCase().includes(q))
        );
      })
    : parties;

  const toHeader = React.useCallback((key) => {
    const map = {
      id: 'ID',
      party_id: 'Party ID',
      PartyID: 'Party ID',
      cust_code: 'Cust Code',
      cust_name: 'Cust Name',
      party_code: 'Party Code',
      party_name: 'Party Name',
      party_type_id: 'Party Type ID',
      party_category_id: 'Party Category ID',
      party_type: 'Party Type',
      party_category: 'Party Category',
      party_phone: 'Party Phone',
      party_email: 'Party Email',
      contact_person: 'Contact Person',
      company_id: 'Company ID',
      branch_id: 'Branch ID',
      gst_num: 'GST No',
      pan_no: 'PAN No',
      cin_no: 'CIN No',
      msme_no: 'MSME No',
      udyam_no: 'UDYAM No',
      is_active: 'Active'
    };
    if (map[key]) return map[key];
    // snake_case -> Title Case
    return String(key)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }, []);

  const partyColumns = React.useMemo(() => {
    const base = [
      { id: 'party_code', header: 'Party Code', accessor: (p) => p.party_code, mandatory: true },
      { id: 'party_name', header: 'Party Name', accessor: (p) => p.party_name, mandatory: true },
      {
        id: 'type',
        header: 'Type',
        accessor: (p) =>
          p.party_type_id
            ? partyTypeNameById.get(String(p.party_type_id)) || p.party_type_id
            : p.party_type || p.partyType || '-',
        defaultVisible: true
      },
      {
        id: 'category',
        header: 'Category',
        accessor: (p) =>
          p.party_category_id
            ? partyCategoryNameById.get(String(p.party_category_id)) || p.party_category_id
            : p.party_category || p.partyCategory || '-',
        defaultVisible: true
      },
      { id: 'contact_person', header: 'Contact Person', accessor: (p) => p.contact_person || '-', defaultVisible: true },
      { id: 'phone', header: 'Phone', accessor: (p) => p.phone || '-', defaultVisible: true },
      { id: 'email', header: 'Email', accessor: (p) => p.email || '-', defaultVisible: true }
    ];

    const seen = new Set(base.map((c) => c.id));
    const keys = new Set();
    (parties || []).forEach((p) => {
      Object.keys(p || {}).forEach((k) => {
        if (seen.has(k)) return;
        if (k.startsWith('_')) return;
        if (k === 'actions') return;
        const v = p[k];
        if (v && (Array.isArray(v) || typeof v === 'object')) return; // skip non-scalar in table chooser
        keys.add(k);
      });
    });

    const extras = Array.from(keys)
      .sort((a, b) => String(a).localeCompare(String(b)))
      .map((k) => ({
        id: k,
        header: toHeader(k),
        accessor: (p) => (p[k] === null || p[k] === undefined || p[k] === '' ? '-' : String(p[k])),
        defaultVisible: false
      }));

    return [
      ...base,
      ...extras,
      { id: 'actions', header: 'Actions', accessor: () => '', mandatory: true, exportable: false }
    ];
  }, [parties, partyTypeNameById, partyCategoryNameById, toHeader]);

  const [visiblePartyColumnIds, setVisiblePartyColumnIds] = useState(() => {
    return partyColumns.filter((c) => c.mandatory || c.defaultVisible === true).map((c) => c.id);
  });

  const visiblePartyColumns = React.useMemo(() => {
    const set = new Set(visiblePartyColumnIds || []);
    partyColumns.forEach((c) => {
      if (c.mandatory) set.add(c.id);
    });
    return partyColumns.filter((c) => set.has(c.id));
  }, [partyColumns, visiblePartyColumnIds]);

  return (
    <div className="party-master">
      <div className="party-header">
        <h1>Party Information</h1>
        <p className="party-subtitle">Manage party master data and contacts</p>
      </div>

      <div className="party-actions">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search parties..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {error && <div className="party-error">{error}</div>}

      <div className={`party-content ${isFormOpen ? 'with-form' : 'no-form'}`}>
        {isFormOpen ? (
          <div className="party-form-section">
            <CollapsibleFormPanel
              isOpen={isFormOpen}
              hideHeader
            >
              <PartyForm
                onSubmit={handleSaveParty}
                selectedParty={selectedParty}
                onClearSelection={() => {
                  setSelectedParty(null);
                  setPartyAddresses([]);
                  setIsFormOpen(false);
                }}
                resetSeq={formResetSeq}
                onClose={() => {
                  setIsFormOpen(false);
                  setSelectedParty(null);
                  setPartyAddresses([]);
                  setFormResetSeq((s) => s + 1);
                }}
                partyTypes={partyTypes}
                partyCategories={partyCategories}
                companyCategories={COMPANY_CATEGORY_OPTIONS}
                gstTypes={GST_TYPE_OPTIONS}
                msmeTypes={MSME_TYPE_OPTIONS}
                addresses={partyAddresses}
                onAddressesChange={setPartyAddresses}
                onPersistAddress={persistAddress}
                onPersistDeleteAddress={persistDeleteAddress}
              />
            </CollapsibleFormPanel>
          </div>
        ) : null}

        <div className="party-list-section">
          <div className="list-header">
            <h3>Party List</h3>
            <div className="list-header-right">
              <span className="count-badge">{filteredParties.length} Parties</span>
              <button type="button" className="header-action-btn primary" onClick={handleAddNewParty}>
                + Add Party
              </button>
              <button type="button" className="header-action-btn" onClick={() => setShowUploadModal(true)}>
                ⬆️ Upload CSV
              </button>
              <TableToolbar
                storageKey="parties"
                prefKey="table.columns.parties"
                companyId={companyId}
                branchId={branchId}
                columns={partyColumns}
                rows={filteredParties}
                visibleColumnIds={visiblePartyColumnIds}
                onVisibleColumnIdsChange={setVisiblePartyColumnIds}
                exportConfig={{ fileName: 'parties', scope: 'visible' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading parties...</p>
            </div>
          ) : filteredParties.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">👥</span>
              <p>No parties found</p>
              <span className="empty-hint">Add a party using the form</span>
            </div>
          ) : (
            <div className="party-table-wrapper">
              <table className="party-table">
                <thead>
                  <tr>
                    {visiblePartyColumns.map((c) => (
                      <th key={c.id}>{c.header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredParties.map((party) => (
                    <tr key={party.id}>
                      {visiblePartyColumns.map((col) => {
                        if (col.id === 'actions') {
                          return (
                            <td key={col.id}>
                              <div className="action-buttons-cell">
                                <button
                                  className="btn-icon btn-edit"
                                  onClick={() => handleEditParty(party)}
                                  title="Edit"
                                >
                                  ✏️
                                </button>
                                <button
                                  className="btn-icon btn-delete"
                                  onClick={() => handleDeleteParty(party.id)}
                                  title="Delete"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          );
                        }
                        const getter = col.accessor;
                        const value = typeof getter === 'function' ? getter(party) : party[col.id];
                        return <td key={col.id}>{value}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showUploadModal ? (
        <PartyUploadModal
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={() => {
            fetchParties();
          }}
        />
      ) : null}
    </div>
  );
};

export default PartyMaster;



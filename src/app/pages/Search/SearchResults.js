import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../core/context/AuthContext';
import searchService from '../../../core/services/searchService';
import './SearchResults.css';

const getSectionTitle = (key) => {
  if (!key) return '';
  if (key === 'users') return 'Users';
  if (key === 'branches') return 'Branches';
  if (key === 'companies') return 'Companies';
  if (key === 'cylinders') return 'Cylinders';
  return String(key).replace(/_/g, ' ');
};

const getPrimaryLabel = (item, sectionKey) => {
  if (!item || typeof item !== 'object') return String(item ?? '');

  if (sectionKey === 'users') {
    const fullName = [item.first_name, item.last_name].filter(Boolean).join(' ');
    return fullName || item.username || item.email || `User #${item.id}`;
  }

  if (sectionKey === 'branches') {
    return item.branch_name || item.branch_code || `Branch #${item.id}`;
  }

  if (sectionKey === 'companies') {
    return item.company_name || item.company_code || `Company #${item.id}`;
  }

  if (sectionKey === 'cylinders') {
    return item.cylinder_code || item.barcode_number || item.serial_number || `Cylinder #${item.id}`;
  }

  return (
    item.cylinder_code ||
    item.barcode_number ||
    item.serial_number ||
    item.first_name ||
    item.username ||
    item.email ||
    item.branch_name ||
    item.company_name ||
    item.name ||
    item.id ||
    JSON.stringify(item)
  );
};

const getSecondaryLabel = (item, sectionKey) => {
  if (!item || typeof item !== 'object') return '';

  if (sectionKey === 'users') {
    return [item.username ? `@${item.username}` : null, item.email ? item.email : null]
      .filter(Boolean)
      .join(' • ');
  }

  if (sectionKey === 'branches') {
    return [item.branch_code ? `Code: ${item.branch_code}` : null, item.id ? `ID: ${item.id}` : null]
      .filter(Boolean)
      .join(' • ');
  }

  if (sectionKey === 'companies') {
    return [item.company_code ? `Code: ${item.company_code}` : null, item.id ? `ID: ${item.id}` : null]
      .filter(Boolean)
      .join(' • ');
  }

  if (sectionKey === 'cylinders') {
    return [
      item.barcode_number ? `Barcode: ${item.barcode_number}` : null,
      item.serial_number ? `Serial: ${item.serial_number}` : null
    ]
      .filter(Boolean)
      .join(' • ');
  }

  return item.id ? `ID: ${item.id}` : '';
};

const SearchResults = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const query = (params.get('q') || '').trim();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [selected, setSelected] = useState(null); // { sectionKey, item }

  useEffect(() => {
    const run = async () => {
      if (!query) {
        setResults(null);
        setError('');
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const res = await searchService.search(query, {
          company_id: user?.company_id,
          branch_id: user?.branch_id
        });
        setResults(res.data || {});
      } catch (e) {
        setError(e?.message || 'Search failed');
        setResults(null);
      } finally {
        setIsLoading(false);
      }
    };

    run();
  }, [query, user?.company_id, user?.branch_id]);

  const sections = useMemo(() => {
    if (!results || typeof results !== 'object') return [];
    return Object.entries(results).map(([key, value]) => ({
      key,
      items: Array.isArray(value) ? value : []
    }));
  }, [results]);

  const handleOpenResult = (sectionKey, item) => {
    if (sectionKey === 'cylinders') {
      // Prefer public cylinder info by barcode
      if (item?.barcode_number) {
        navigate(`/cyl?info=${encodeURIComponent(item.barcode_number)}`);
        return;
      }
      // Otherwise jump to cylinder master with a prefilled search
      const prefill = item?.cylinder_code || item?.serial_number || String(item?.id || '');
      navigate(`/masters/cylinders?search=${encodeURIComponent(prefill)}`);
      return;
    }

    // No dedicated pages yet for users/branches/companies → show a small details modal
    setSelected({ sectionKey, item });
  };

  return (
    <div className="global-search-page">
      <div className="global-search-header">
        <h1>Global Search</h1>
        <p className="global-search-subtitle">
          Query: <strong>{query || '-'}</strong>
        </p>
      </div>

      {error && <div className="global-search-error">{error}</div>}
      {isLoading && <div className="global-search-loading">Searching...</div>}

      {!isLoading && query && sections.every((s) => s.items.length === 0) && (
        <div className="global-search-empty">No results found.</div>
      )}

      {!isLoading &&
        sections
          .filter((s) => s.items.length > 0)
          .map((section) => (
            <div key={section.key} className="global-search-section">
              <div className="global-search-section-title">{getSectionTitle(section.key)}</div>

              <div className="global-search-list">
                {section.items.map((item, idx) => (
                  <div
                    key={item?.id ?? item?.user_id ?? item?.cylinder_id ?? `${section.key}-${idx}`}
                    className="global-search-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenResult(section.key, item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleOpenResult(section.key, item);
                    }}
                  >
                    <div className="global-search-item-title">{getPrimaryLabel(item, section.key)}</div>
                    <div className="global-search-item-meta">{getSecondaryLabel(item, section.key)}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}

      {selected && (
        <div className="global-search-modal-overlay" onClick={() => setSelected(null)}>
          <div className="global-search-modal" onClick={(e) => e.stopPropagation()}>
            <div className="global-search-modal-header">
              <div className="global-search-modal-title">
                {getSectionTitle(selected.sectionKey)} Details
              </div>
              <button className="global-search-modal-close" onClick={() => setSelected(null)}>
                ×
              </button>
            </div>
            <div className="global-search-modal-body">
              {selected.sectionKey === 'users' && (
                <div className="global-search-kv">
                  <div><strong>ID:</strong> {selected.item.id}</div>
                  <div><strong>Name:</strong> {[selected.item.first_name, selected.item.last_name].filter(Boolean).join(' ')}</div>
                  <div><strong>Username:</strong> {selected.item.username || '-'}</div>
                  <div><strong>Email:</strong> {selected.item.email || '-'}</div>
                </div>
              )}

              {selected.sectionKey === 'branches' && (
                <div className="global-search-kv">
                  <div><strong>ID:</strong> {selected.item.id}</div>
                  <div><strong>Branch:</strong> {selected.item.branch_name}</div>
                  <div><strong>Code:</strong> {selected.item.branch_code || '-'}</div>
                </div>
              )}

              {selected.sectionKey === 'companies' && (
                <div className="global-search-kv">
                  <div><strong>ID:</strong> {selected.item.id}</div>
                  <div><strong>Company:</strong> {selected.item.company_name}</div>
                  <div><strong>Code:</strong> {selected.item.company_code || '-'}</div>
                </div>
              )}

              {selected.sectionKey !== 'users' &&
                selected.sectionKey !== 'branches' &&
                selected.sectionKey !== 'companies' && (
                  <pre className="global-search-json">{JSON.stringify(selected.item, null, 2)}</pre>
                )}
            </div>
            <div className="global-search-modal-footer">
              <button className="global-search-modal-btn" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResults;



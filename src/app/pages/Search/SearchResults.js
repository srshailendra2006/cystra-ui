import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../core/context/AuthContext';
import searchService from '../../../core/services/searchService';
import './SearchResults.css';

const getPrimaryLabel = (item) => {
  if (!item || typeof item !== 'object') return String(item ?? '');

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

const getSecondaryLabel = (item) => {
  if (!item || typeof item !== 'object') return '';
  return [
    item.email ? `Email: ${item.email}` : null,
    item.branch_name ? `Branch: ${item.branch_name}` : null,
    item.company_name ? `Company: ${item.company_name}` : null
  ]
    .filter(Boolean)
    .join(' • ');
};

const SearchResults = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const query = (params.get('q') || '').trim();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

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

  const handleOpenResult = (item) => {
    // Best-effort navigation without needing new detail pages.
    // Cylinders → open public cylinder info screen if barcode exists.
    if (item?.barcode_number) {
      navigate(`/cyl?info=${encodeURIComponent(item.barcode_number)}`);
      return;
    }

    // Otherwise, navigate to the most relevant list page for now.
    // (Can be expanded later when you add user/branch/company detail pages.)
    navigate('/dashboard');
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
              <div className="global-search-section-title">{section.key}</div>

              <div className="global-search-list">
                {section.items.map((item, idx) => (
                  <div
                    key={item?.id ?? item?.user_id ?? item?.cylinder_id ?? `${section.key}-${idx}`}
                    className="global-search-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenResult(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleOpenResult(item);
                    }}
                  >
                    <div className="global-search-item-title">{getPrimaryLabel(item)}</div>
                    <div className="global-search-item-meta">{getSecondaryLabel(item)}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
    </div>
  );
};

export default SearchResults;



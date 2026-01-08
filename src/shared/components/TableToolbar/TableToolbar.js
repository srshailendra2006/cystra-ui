import React, { useEffect, useMemo, useRef, useState } from 'react';
import './TableToolbar.css';

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const s = String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadTextFile({ content, fileName, mimeType }) {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * columns: [{ id, header, accessor?, exportAccessor?, defaultVisible?, mandatory?, exportable? }]
 * rows: array of row objects (already filtered/sorted)
 */
export default function TableToolbar({
  storageKey,
  columns,
  rows,
  visibleColumnIds,
  onVisibleColumnIdsChange,
  exportConfig,
  upload
}) {
  const popoverRef = useRef(null);
  const fileInputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const allColumnIds = useMemo(() => (columns || []).map((c) => c.id), [columns]);
  const mandatoryIds = useMemo(
    () => new Set((columns || []).filter((c) => c.mandatory).map((c) => c.id)),
    [columns]
  );

  // Initialize from localStorage when parent doesn't manage state
  const [internalVisible, setInternalVisible] = useState(() => {
    if (!storageKey) return [];
    const saved = safeJsonParse(localStorage.getItem(`table:columns:${storageKey}`), null);
    if (Array.isArray(saved) && saved.length) return saved;
    const defaults = (columns || [])
      .filter((c) => c.mandatory || c.defaultVisible !== false)
      .map((c) => c.id);
    return defaults;
  });

  const effectiveVisible = visibleColumnIds || internalVisible;
  const setVisible = onVisibleColumnIdsChange || setInternalVisible;

  // Persist
  useEffect(() => {
    if (!storageKey) return;
    if (!effectiveVisible || !effectiveVisible.length) return;
    localStorage.setItem(`table:columns:${storageKey}`, JSON.stringify(effectiveVisible));
  }, [storageKey, effectiveVisible]);

  // Close popover on outside click
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const filteredColumns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return columns || [];
    return (columns || []).filter((c) => String(c.header || c.id).toLowerCase().includes(q));
  }, [columns, search]);

  const toggleColumn = (id) => {
    if (mandatoryIds.has(id)) return;
    const set = new Set(effectiveVisible || []);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    // Always keep mandatory columns on
    mandatoryIds.forEach((m) => set.add(m));
    setVisible(Array.from(set));
  };

  const selectAll = () => {
    const next = new Set(allColumnIds);
    mandatoryIds.forEach((m) => next.add(m));
    setVisible(Array.from(next));
  };

  const clearAll = () => {
    setVisible(Array.from(mandatoryIds));
  };

  const resetDefault = () => {
    const defaults = (columns || [])
      .filter((c) => c.mandatory || c.defaultVisible !== false)
      .map((c) => c.id);
    setVisible(Array.from(new Set(defaults)));
  };

  const doExportCsv = (scope) => {
    const cols =
      scope === 'all'
        ? (columns || []).filter((c) => c.exportable !== false)
        : (columns || []).filter((c) => (effectiveVisible || []).includes(c.id) && c.exportable !== false);

    const headers = cols.map((c) => escapeCsvCell(c.header || c.id));
    const lines = [headers.join(',')];

    (rows || []).forEach((row) => {
      const values = cols.map((c) => {
        const getter = c.exportAccessor || c.accessor;
        const v = typeof getter === 'function' ? getter(row) : row?.[c.id];
        return escapeCsvCell(v);
      });
      lines.push(values.join(','));
    });

    const baseName = exportConfig?.fileName || storageKey || 'export';
    const fileName = `${baseName}.csv`;
    downloadTextFile({ content: lines.join('\n'), fileName, mimeType: 'text/csv;charset=utf-8;' });
  };

  const handleUploadClick = () => {
    if (!upload) return;
    if (typeof upload.onClick === 'function') {
      upload.onClick();
      return;
    }
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (typeof upload?.onUpload === 'function') {
        await upload.onUpload({ file });
      }
    } finally {
      // allow selecting same file again
      e.target.value = '';
    }
  };

  return (
    <div className="table-toolbar">
      {/* Column chooser */}
      <button type="button" className="tb-btn" title="Columns" onClick={() => setOpen((v) => !v)}>
        <span className="tb-icon">🔷</span>
      </button>

      {/* Export */}
      <button
        type="button"
        className="tb-btn"
        title="Export CSV"
        onClick={() => doExportCsv(exportConfig?.scope || 'visible')}
        disabled={!rows || rows.length === 0}
      >
        <span className="tb-icon">⬇️</span>
      </button>

      {/* Upload (optional) */}
      {upload && (
        <>
          <button
            type="button"
            className="tb-btn primary"
            title={upload.label || 'Upload'}
            onClick={handleUploadClick}
          >
            <span className="tb-icon">📤</span> {upload.label || 'Upload'}
          </button>
          {upload.onUpload && (
            <input
              ref={fileInputRef}
              type="file"
              accept={upload.accept || '*'}
              style={{ display: 'none' }}
              onChange={handleFileSelected}
            />
          )}
        </>
      )}

      {open && (
        <div className="tb-popover" ref={popoverRef}>
          <div className="tb-popover-header">
            <div className="tb-popover-title">Columns</div>
            <div className="tb-popover-actions">
              <button type="button" className="tb-link" onClick={selectAll}>
                All
              </button>
              <button type="button" className="tb-link" onClick={clearAll}>
                None
              </button>
              <button type="button" className="tb-link" onClick={resetDefault}>
                Reset
              </button>
            </div>
          </div>
          <div className="tb-popover-body">
            <input
              className="tb-search"
              placeholder="Search columns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {filteredColumns.map((c) => {
              const checked = (effectiveVisible || []).includes(c.id) || c.mandatory;
              const disabled = !!c.mandatory;
              return (
                <div key={c.id} className="tb-col" onClick={() => toggleColumn(c.id)}>
                  <input type="checkbox" checked={checked} disabled={disabled} readOnly />
                  <div className="tb-col-label">{c.header || c.id}</div>
                  {c.mandatory ? <div className="tb-col-meta">Required</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}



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

function downloadBlob({ blob, fileName }) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

function prettyValue(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (v instanceof Date) return v.toISOString();
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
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
  const exportRef = useRef(null);
  const fileInputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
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

  // Close export menu on outside click
  useEffect(() => {
    if (!exportOpen) return;
    const onDocClick = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [exportOpen]);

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

  const getExportColumns = (scope) => {
    const all = (columns || []).filter((c) => c.exportable !== false);
    if (scope === 'all') return all;
    const visibleSet = new Set(effectiveVisible || []);
    return all.filter((c) => visibleSet.has(c.id));
  };

  const buildAoa = (cols) => {
    const headers = cols.map((c) => c.header || c.id);
    const body = (rows || []).map((row) =>
      cols.map((c) => {
        const getter = c.exportAccessor || c.accessor;
        const v = typeof getter === 'function' ? getter(row) : row?.[c.id];
        return prettyValue(v);
      })
    );
    return [headers, ...body];
  };

  const doExportCsv = (scope) => {
    const cols = getExportColumns(scope);
    const aoa = buildAoa(cols);
    const lines = aoa.map((r) => r.map(escapeCsvCell).join(',')).join('\n');

    const baseName = exportConfig?.fileName || storageKey || 'export';
    const fileName = `${baseName}-${scope}.csv`;
    downloadTextFile({ content: lines, fileName, mimeType: 'text/csv;charset=utf-8;' });
  };

  const doExportExcel = async (scope) => {
    const cols = getExportColumns(scope);
    const aoa = buildAoa(cols);
    const baseName = exportConfig?.fileName || storageKey || 'export';
    const fileName = `${baseName}-${scope}.xlsx`;

    // Lazy import to keep initial bundle light
    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([arrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    downloadBlob({ blob, fileName });
  };

  const doExportPdf = (scope) => {
    const cols = getExportColumns(scope);
    const aoa = buildAoa(cols);
    const baseName = exportConfig?.fileName || storageKey || 'export';
    const title = `${baseName} (${scope})`;

    const win = window.open('', '_blank');
    if (!win) return;

    const head = `
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 18px; }
            h2 { margin: 0 0 12px 0; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #ddd; padding: 6px 8px; vertical-align: top; }
            th { background: #f3f4f6; text-align: left; }
          </style>
        </head>
        <body>
          <h2>${title}</h2>
    `;
    const rowsHtml = aoa
      .map((row, i) => {
        const cells = row
          .map((cell) => `<${i === 0 ? 'th' : 'td'}>${String(cell ?? '')}</${i === 0 ? 'th' : 'td'}>`)
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');
    const tail = `
          <table>${rowsHtml}</table>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `;

    win.document.open();
    win.document.write(head + tail);
    win.document.close();
    win.focus();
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

      {/* Export menu */}
      <div style={{ position: 'relative' }} ref={exportRef}>
        <button
          type="button"
          className="tb-btn"
          title="Export"
          onClick={() => setExportOpen((v) => !v)}
          disabled={!rows || rows.length === 0}
        >
          <span className="tb-icon">⬇️</span>
        </button>

        {exportOpen && (
          <div className="tb-menu">
            <div className="tb-menu-section">Export</div>
            <button
              type="button"
              className="tb-menu-item"
              onClick={() => {
                setExportOpen(false);
                doExportCsv('visible');
              }}
            >
              <span>CSV (Visible Columns)</span>
              <span className="tb-menu-hint">.csv</span>
            </button>
            <button
              type="button"
              className="tb-menu-item"
              onClick={() => {
                setExportOpen(false);
                doExportCsv('all');
              }}
            >
              <span>CSV (All Columns)</span>
              <span className="tb-menu-hint">.csv</span>
            </button>
            <button
              type="button"
              className="tb-menu-item"
              onClick={async () => {
                setExportOpen(false);
                await doExportExcel('visible');
              }}
            >
              <span>Excel (Visible Columns)</span>
              <span className="tb-menu-hint">.xlsx</span>
            </button>
            <button
              type="button"
              className="tb-menu-item"
              onClick={async () => {
                setExportOpen(false);
                await doExportExcel('all');
              }}
            >
              <span>Excel (All Columns)</span>
              <span className="tb-menu-hint">.xlsx</span>
            </button>
            <button
              type="button"
              className="tb-menu-item"
              onClick={() => {
                setExportOpen(false);
                doExportPdf('visible');
              }}
            >
              <span>PDF (Visible Columns)</span>
              <span className="tb-menu-hint">print</span>
            </button>
            <button
              type="button"
              className="tb-menu-item"
              onClick={() => {
                setExportOpen(false);
                doExportPdf('all');
              }}
            >
              <span>PDF (All Columns)</span>
              <span className="tb-menu-hint">print</span>
            </button>
          </div>
        )}
      </div>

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



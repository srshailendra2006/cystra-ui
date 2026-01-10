import React, { useEffect, useRef } from 'react';
import './CollapsibleFormPanel.css';

/**
 * A reusable collapsible panel for "Add/Edit" forms.
 *
 * Usage pattern:
 * - Default collapsed
 * - Open on Add/Edit
 * - Collapse on successful Save or Cancel
 */
export default function CollapsibleFormPanel({
  title,
  isOpen,
  onToggle,
  onCollapse,
  rightActions,
  hideHeader,
  className,
  children
}) {
  const rootRef = useRef(null);

  // When opened, bring panel into view (useful on smaller screens).
  useEffect(() => {
    if (!isOpen) return;
    if (!rootRef.current) return;
    try {
      rootRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      // ignore
    }
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className={`cfp ${hideHeader ? 'no-header' : ''} ${isOpen ? 'open' : 'closed'} ${className || ''}`}
    >
      {!hideHeader ? (
        <div className="cfp-header">
          <div className="cfp-title">{title}</div>

          <div className="cfp-actions">
            {rightActions ? <div className="cfp-right-actions">{rightActions}</div> : null}

            {onCollapse ? (
              <button type="button" className="cfp-btn" onClick={onCollapse} title="Close">
                ✕
              </button>
            ) : null}

            {onToggle ? (
              <button type="button" className="cfp-btn" onClick={onToggle} title={isOpen ? 'Collapse' : 'Expand'}>
                {isOpen ? '▾' : '▸'}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="cfp-body" aria-hidden={!isOpen}>
        {isOpen ? children : null}
      </div>
    </div>
  );
}


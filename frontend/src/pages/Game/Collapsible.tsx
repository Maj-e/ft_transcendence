/**
 * Collapsible.tsx — Wrapper that adds a toggle button to collapse/expand any panel.
 *
 * Click the header arrow to collapse; the panel slides to a compact header.
 */

import { useState } from 'react';
import { THEME } from './types';

interface CollapsibleProps {
  title: string;
  defaultOpen?: boolean;
  /** Max height of the content area when open. Enables per-panel independent scroll. */
  maxHeight?: string | number;
  /** Controlled mode: if provided, overrides internal state. */
  open?: boolean;
  /** Controlled mode: called when the header is clicked. */
  onToggle?: () => void;
  children: React.ReactNode;
}

export default function Collapsible({ title, defaultOpen = true, maxHeight = 260, open: controlledOpen, onToggle, children }: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  return (
    <div style={{
      background: THEME.panelBg,
      border: `1px solid ${THEME.panelBorder}`,
      borderRadius: 10,
      boxShadow: THEME.panelShadow,
      overflow: 'hidden',
      transition: 'all 0.25s ease',
    }}>
      {/* Header bar — always visible */}
      <button
        onClick={() => { if (isControlled) { onToggle?.(); } else { setInternalOpen(!open); } }}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 10px',
          background: 'rgba(255,255,255,0.03)',
          border: 'none',
          borderBottom: open ? `1px solid ${THEME.panelBorder}` : 'none',
          color: THEME.textSecondary,
          fontSize: 10,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: 1.2,
          cursor: 'pointer',
          fontFamily: "'Segoe UI', sans-serif",
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
      >
        <span>{title}</span>
        <span style={{ fontSize: 12, transition: 'transform 0.25s', transform: open ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
          ▾
        </span>
      </button>

      {/* Collapsible content */}
      <div
        onWheel={(e) => e.stopPropagation()}
        style={{
        maxHeight: open ? maxHeight : 0,
        opacity: open ? 1 : 0,
        overflowY: open ? 'auto' : 'hidden',
        overflowX: 'hidden',
        transition: 'max-height 0.3s ease, opacity 0.2s ease',
        scrollbarWidth: 'thin' as any,
        scrollbarColor: `${THEME.panelBorder} transparent`,
        pointerEvents: open ? 'auto' : 'none',
      }}>
        {children}
      </div>
    </div>
  );
}

/**
 * CombatLog.tsx — Scrollable combat log panel.
 *
 * Displays all game events (moves, attacks, kills, turn changes)
 * with color-coded entries. Auto-scrolls to the latest entry.
 */

import { useEffect, useRef } from 'react';
import type { CombatLogEntry } from './types';
import { THEME } from './types';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface CombatLogProps {
  entries: CombatLogEntry[];
  maxHeight?: number;
}

/* ──────────────────────────────────────────────
 * Color by entry type
 * ────────────────────────────────────────────── */

const TYPE_COLORS: Record<CombatLogEntry['type'], string> = {
  move: '#88bb88',
  attack: '#ffaa44',
  damage: '#ff6644',
  miss: '#888888',
  kill: '#ff4444',
  turnEnd: THEME.gold,
  buff: '#66ccff',
  system: THEME.textSecondary,
  heal: '#44cc88',
};

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export default function CombatLog({ entries, maxHeight = 240 }: CombatLogProps) {
  const endRef = useRef<HTMLDivElement>(null);

  /* Auto-scroll to bottom on new entries. */
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries.length]);

  return (
    <div style={{
      background: THEME.panelBg,
      border: `1px solid ${THEME.panelBorder}`,
      borderRadius: 10,
      padding: 10,
      width: 220,
      boxShadow: THEME.panelShadow,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {/* Header */}
      <div style={{
        fontSize: 10,
        fontWeight: 700,
        color: THEME.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 6,
        paddingBottom: 4,
        borderBottom: `1px solid ${THEME.panelBorder}`,
      }}>
        Combat Log
      </div>

      {/* Scrollable list */}
      <div style={{
        maxHeight,
        overflowY: 'auto',
        fontSize: 11,
        lineHeight: 1.5,
        /* Thin scrollbar styling */
        scrollbarWidth: 'thin',
        scrollbarColor: `${THEME.panelBorder} transparent`,
      }}>
        {entries.length === 0 && (
          <div style={{ color: THEME.textMuted, fontStyle: 'italic', padding: 8 }}>
            No events yet...
          </div>
        )}

        {entries.map((entry) => (
          <div key={entry.id} style={{
            color: TYPE_COLORS[entry.type] ?? THEME.textPrimary,
            padding: '2px 0',
            borderBottom: entry.type === 'system' ? `1px solid ${THEME.panelBorder}33` : 'none',
          }}>
            {entry.type === 'system' ? (
              <span style={{ fontWeight: 700, fontSize: 10 }}>{entry.message}</span>
            ) : (
              <>
                <span style={{ color: THEME.textMuted, fontSize: 9, marginRight: 4 }}>
                  {entry.type === 'turnEnd' ? '⟫' : '›'}
                </span>
                {entry.message}
              </>
            )}
          </div>
        ))}

        {/* Scroll anchor */}
        <div ref={endRef} />
      </div>
    </div>
  );
}

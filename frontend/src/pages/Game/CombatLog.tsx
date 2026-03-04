/**
 * CombatLog.tsx — Scrollable combat log panel.
 *
 * Displays all game events (moves, attacks, kills, turn changes)
 * with color-coded entries. Auto-scrolls to the latest entry.
 *
 * Attack/miss messages that contain roll detail "(d20+mod=total vs AC x)"
 * are parsed and each token is rendered with its own colour so the
 * dice result is easy to read at a glance.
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

const TYPE_COLORS: Record<string, string> = {
  move:    '#88bb88',
  attack:  '#ffaa44',
  damage:  '#ff6644',
  miss:    '#888888',
  kill:    '#ff4444',
  turnEnd: THEME.gold,
  buff:    '#66ccff',
  system:  THEME.textSecondary,
  heal:    '#44cc88',
  spell:   '#aa88ff',
  talent:  '#ffdd88',
};

/* ──────────────────────────────────────────────
 * Roll-detail parser
 *
 * Splits a message like:
 *   "⚡CRIT Aragorn hits Goblin (20+3=23 vs AC 12) → 10 dmg"
 * into a prefix, the structured roll segment, and an optional suffix.
 * ────────────────────────────────────────────── */

interface RollSegment {
  prefix: string;
  roll: number;
  mod: number;
  total: number;
  ac: number;
  suffix: string;
}

// Matches "(roll+mod=total vs AC ac)" — mod can be negative
const ROLL_RE = /\((\d+)\+(-?\d+)=(-?\d+)\s+vs\s+AC\s+(\d+)\)/;

function parseRoll(message: string): RollSegment | null {
  const m = ROLL_RE.exec(message);
  if (!m) return null;
  return {
    prefix: message.slice(0, m.index).trimEnd(),
    roll:   parseInt(m[1], 10),
    mod:    parseInt(m[2], 10),
    total:  parseInt(m[3], 10),
    ac:     parseInt(m[4], 10),
    suffix: message.slice(m.index + m[0].length).trimStart(),
  };
}

/* ──────────────────────────────────────────────
 * Sub-component: richly coloured roll detail
 * ────────────────────────────────────────────── */

function RollDetail({ seg, entryType }: { seg: RollSegment; entryType: string }) {
  const isHit    = entryType === 'attack' || entryType === 'spell';
  const isCrit  = seg.roll === 20;
  const isFumble = seg.roll === 1;

  /* Roll colour: gold for nat-20, crimson for nat-1, else white */
  const rollColor = isCrit ? THEME.gold : isFumble ? '#cc3333' : THEME.textPrimary;
  /* Modifier colour: green if positive, red if negative, grey if zero */
  const modColor  = seg.mod > 0 ? '#88dd88' : seg.mod < 0 ? '#dd8888' : '#888';
  /* Total colour: bright orange-yellow on hit, muted grey on miss */
  const totalColor = isHit ? '#ffcc66' : '#aaaaaa';
  /* AC colour: always a soft red to signal "the bar to beat" */
  const acColor   = '#e07070';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 0, flexWrap: 'wrap' }}>
      {/* prefix: "Aragorn hits Goblin" */}
      <span>{seg.prefix} </span>

      {/* roll detail block */}
      <span style={{
        fontSize: 9,
        opacity: 0.9,
        background: 'rgba(0,0,0,0.35)',
        borderRadius: 3,
        padding: '0 4px',
        marginLeft: 2,
        marginRight: 2,
        letterSpacing: 0.3,
        whiteSpace: 'nowrap',
      }}>
        <span style={{ color: rollColor, fontWeight: 700 }}>{seg.roll}</span>
        <span style={{ color: '#666' }}>+</span>
        <span style={{ color: modColor, fontWeight: 600 }}>{seg.mod}</span>
        <span style={{ color: '#666' }}>=</span>
        <span style={{ color: totalColor, fontWeight: 700 }}>{seg.total}</span>
        <span style={{ color: '#555' }}> vs AC </span>
        <span style={{ color: acColor, fontWeight: 700 }}>{seg.ac}</span>
      </span>

      {/* suffix: "→ 10 dmg" */}
      {seg.suffix && (
        <span style={{ color: isHit ? '#ff9944' : '#777', fontWeight: isHit ? 600 : 400 }}>
          {seg.suffix}
        </span>
      )}
    </span>
  );
}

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
      padding: 10,
      width: '100%',
      boxSizing: 'border-box' as const,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {/* Scrollable list */}
      <div style={{
        maxHeight,
        overflowY: 'auto',
        fontSize: 11,
        lineHeight: 1.6,
        scrollbarWidth: 'thin',
        scrollbarColor: `${THEME.panelBorder} transparent`,
      }}>
        {entries.length === 0 && (
          <div style={{ color: THEME.textMuted, fontStyle: 'italic', padding: 8 }}>
            No events yet...
          </div>
        )}

        {entries.map((entry) => {
          const rollSeg = (entry.type === 'attack' || entry.type === 'miss' || entry.type === 'spell')
            ? parseRoll(entry.message)
            : null;

          return (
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
                  {rollSeg
                    ? <RollDetail seg={rollSeg} entryType={entry.type} />
                    : entry.message
                  }
                </>
              )}
            </div>
          );
        })}

        {/* Scroll anchor */}
        <div ref={endRef} />
      </div>
    </div>
  );
}

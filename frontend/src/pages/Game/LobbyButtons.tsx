/**
 * LobbyButtons.tsx — Reusable button components for the lobby screen.
 *
 * Extracted from LobbyScreen.tsx for modularity.
 */

import { THEME } from './types';

/* ──────────────────────────────────────────────
 * Generic lobby action button
 * ────────────────────────────────────────────── */

export function LobbyButton({
  label,
  onClick,
  disabled = false,
  accent = false,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  accent?: boolean;
}) {
  const bg = disabled
    ? '#444'
    : accent
    ? `linear-gradient(135deg, ${THEME.accent}, ${THEME.accentLight})`
    : `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '10px 28px',
        background: bg,
        border: 'none',
        borderRadius: 8,
        color: disabled ? '#888' : accent ? '#fff' : THEME.bg,
        fontSize: 14,
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: 0.8,
        boxShadow: disabled ? 'none' : `0 4px 16px rgba(0,0,0,0.3)`,
        transition: 'all 0.15s ease',
        opacity: disabled ? 0.6 : 1,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(1.04)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
    >
      {label}
    </button>
  );
}

/* ──────────────────────────────────────────────
 * Mode toggle button (FFA / Teams)
 * ────────────────────────────────────────────── */

export function ModeButton({
  label,
  sub,
  active,
  color,
  activeBg,
  onClick,
}: {
  label: string;
  sub: string;
  active: boolean;
  color: string;
  activeBg: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 18px',
        background: active ? activeBg : 'rgba(60,40,20,0.5)',
        border: `2px solid ${active ? color : THEME.panelBorder}`,
        borderRadius: 10,
        color: active ? THEME.bg : THEME.textSecondary,
        fontSize: 13,
        fontWeight: 700,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        transition: 'all 0.15s',
        minWidth: 110,
      }}
    >
      <span>{label}</span>
      <span style={{ fontSize: 9, opacity: 0.7, fontWeight: 400 }}>{sub}</span>
    </button>
  );
}

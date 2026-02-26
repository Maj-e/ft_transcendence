/**
 * PhaseScreens.tsx — Pre-game phase UI screens.
 *
 * Contains:
 *   • PlayerNameForm  — "Enter your name" screen.
 *   • ModeSelectScreen — Choose between Local (vs AI) and Online (multiplayer).
 */

import { useState } from 'react';
import { THEME } from './types';
import type { GameMode } from './types';

/* ──────────────────────────────────────────────
 * Name Entry
 * ────────────────────────────────────────────── */

/** Full-screen form asking the player for their in-game name. */
export function PlayerNameForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh', background: THEME.bgGradient,
        fontFamily: "'Segoe UI', sans-serif",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: THEME.panelBg, border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 14, padding: '40px 48px', boxShadow: THEME.panelShadow,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
        }}
      >
        <h1 style={{ color: THEME.gold, fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: 2 }}>
          ⚔ Arena of Legends
        </h1>
        <p style={{ color: THEME.textSecondary, fontSize: 13, margin: 0 }}>
          Enter your name, hero.
        </p>
        <input
          type="text" value={value} onChange={(e) => setValue(e.target.value)}
          placeholder="Your name..." autoFocus
          style={{
            padding: '10px 16px', fontSize: 16, borderRadius: 8,
            border: `1px solid ${THEME.panelBorder}`, background: 'rgba(0,0,0,0.3)',
            color: THEME.parchment, width: 240, outline: 'none', textAlign: 'center',
          }}
        />
        <button
          type="submit" disabled={!value.trim()}
          style={{
            padding: '10px 36px',
            background: value.trim() ? `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})` : '#444',
            border: 'none', borderRadius: 8, color: THEME.bg, fontSize: 15,
            fontWeight: 700, cursor: value.trim() ? 'pointer' : 'not-allowed', letterSpacing: 1,
          }}
        >
          Continue
        </button>
      </form>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Mode Select
 * ────────────────────────────────────────────── */

interface ModeSelectProps {
  playerName: string;
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
}

/** Choose between "Play Local" (vs AI) and "Play Online" (multiplayer). */
export function ModeSelectScreen({ playerName, onSelectMode, onBack }: ModeSelectProps) {
  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh', background: THEME.bgGradient,
        fontFamily: "'Segoe UI', sans-serif", gap: 24, position: 'relative',
      }}
    >
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          position: 'absolute', top: 24, left: 24,
          background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(196,163,90,0.3)',
          borderRadius: 8, color: '#d4c5a0', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', padding: '8px 16px',
          display: 'flex', alignItems: 'center', gap: 6,
          transition: 'background 0.15s', zIndex: 10,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(196,163,90,0.25)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.4)')}
      >
        ← Back
      </button>

      <div
        style={{
          background: THEME.panelBg, border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 14, padding: '40px 48px', boxShadow: THEME.panelShadow,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
        }}
      >
        <h1 style={{ color: THEME.gold, fontSize: 26, fontWeight: 700, margin: 0, letterSpacing: 2 }}>
          ⚔ Choose Mode
        </h1>
        <p style={{ color: THEME.textSecondary, fontSize: 13, margin: 0 }}>
          Welcome, <span style={{ color: THEME.parchment }}>{playerName}</span>
        </p>

        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
          <ModeButton
            emoji="🏰" label="Play Local" sub="vs AI opponents"
            colors={{ bg: '#4a7c59', bgEnd: '#2d5a3f', border: '#5a9a6a', text: '#e8f5e9' }}
            onClick={() => onSelectMode('local')}
          />
          <ModeButton
            emoji="⚔️" label="Play Online" sub="multiplayer battle"
            colors={{ bg: '#5a4a7c', bgEnd: '#3f2d5a', border: '#7a5a9a', text: '#e8e0f5' }}
            onClick={() => onSelectMode('online')}
          />
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Reusable styled button for mode selection
 * ────────────────────────────────────────────── */

function ModeButton({
  emoji, label, sub, colors, onClick,
}: {
  emoji: string;
  label: string;
  sub: string;
  colors: { bg: string; bgEnd: string; border: string; text: string };
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '16px 32px',
        background: `linear-gradient(135deg, ${colors.bg}, ${colors.bgEnd})`,
        border: `1px solid ${colors.border}`, borderRadius: 10,
        color: colors.text, fontSize: 15, fontWeight: 700, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        transition: 'transform 0.15s', minWidth: 140,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
    >
      <span style={{ fontSize: 28 }}>{emoji}</span>
      <span>{label}</span>
      <span style={{ fontSize: 10, opacity: 0.7, fontWeight: 400 }}>{sub}</span>
    </button>
  );
}

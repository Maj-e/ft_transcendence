/**
 * PhaseScreens.tsx — Pre-game phase UI screens.
 *
 * Contains:
 *   • PlayerNameForm  — "Enter your name" screen.
 *   • ModeSelectScreen — Choose between Local (vs AI) and Online (multiplayer).
 */

import { useState, useEffect } from 'react';
import { THEME } from './types';
import type { GameMode } from './types';
import { buildUrl } from '../../lib/api';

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
 * Join Type Select (online only)
 * ────────────────────────────────────────────── */

export type OnlineJoinType = 'create' | 'join' | 'spectate';

interface JoinTypeProps {
  playerName: string;
  onSelectJoinType: (type: OnlineJoinType) => void;
  onBack: () => void;
}

type ServerStatus = 'loading' | 'no-room' | 'waiting' | 'in-progress';

/**
 * Choose between Create Room, Join Room, or Spectate.
 * Shown BEFORE class select for online mode.
 * Replicates the old LobbyScreen chooser design with server status polling.
 */
export function JoinTypeScreen({ playerName, onSelectJoinType, onBack }: JoinTypeProps) {
  const [serverStatus, setServerStatus] = useState<ServerStatus>('loading');

  /* Poll server to determine current game state (self-scheduling setTimeout) */
  useEffect(() => {
    const controller = new AbortController();
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const checkStatus = async () => {
      try {
        const res = await fetch(buildUrl('/api/game'), { signal: controller.signal });
        if (!res.ok) { setServerStatus('no-room'); return; }
        const games = await res.json();
        if (!Array.isArray(games) || games.length === 0) {
          setServerStatus('no-room');
          return;
        }
        const waiting = games.some((g: any) => !g?.started && g?.status !== 'finished');
        const inProgress = games.some((g: any) => g?.started || g?.status === 'in-game');
        if (waiting) setServerStatus('waiting');
        else if (inProgress) setServerStatus('in-progress');
        else setServerStatus('no-room');
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setServerStatus('no-room');
      }
      /* Schedule next poll only after current one finishes */
      if (!controller.signal.aborted) {
        timerId = setTimeout(checkStatus, 2000);
      }
    };
    checkStatus();
    return () => {
      controller.abort();
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '100vh', background: THEME.bgGradient,
        fontFamily: "'Segoe UI', sans-serif", gap: 24, position: 'relative',
        padding: 24,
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

      <h1 style={{ color: THEME.gold, fontSize: 28, fontWeight: 700, marginBottom: 4, letterSpacing: 2 }}>
        ⚔ Multiplayer Arena
      </h1>
      <p style={{ color: THEME.textSecondary, fontSize: 13, marginBottom: 8 }}>
        Welcome, <span style={{ color: THEME.gold }}>{playerName}</span>
      </p>

      {/* Loading */}
      {serverStatus === 'loading' && (
        <div style={{ color: THEME.textSecondary, fontSize: 13, marginBottom: 16 }}>
          Checking server status...
        </div>
      )}

      {/* Status indicator + buttons */}
      {serverStatus !== 'loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <div style={{
            fontSize: 11,
            color: serverStatus === 'in-progress' ? '#ff8866'
                 : serverStatus === 'waiting' ? '#ffcc66' : '#66cc88',
            background: 'rgba(0,0,0,0.3)',
            padding: '6px 16px',
            borderRadius: 6,
            marginBottom: 8,
            border: `1px solid ${
              serverStatus === 'in-progress' ? 'rgba(255,100,80,0.3)'
                : serverStatus === 'waiting' ? 'rgba(255,200,80,0.3)' : 'rgba(80,200,120,0.3)'
            }`,
          }}>
            {serverStatus === 'no-room' && '🟢 No active game — create a room'}
            {serverStatus === 'waiting' && '🟡 A room is waiting for players — join now'}
            {serverStatus === 'in-progress' && '🔴 A game is in progress — spectate only'}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {/* Create Room — disabled when a room already exists */}
            <JoinButton
              label="🏰 Create Room"
              disabled={serverStatus !== 'no-room'}
              onClick={() => onSelectJoinType('create')}
            />
            {/* Join Room — disabled when no room is waiting */}
            <JoinButton
              label="⚔️ Join Room"
              disabled={serverStatus !== 'waiting'}
              onClick={() => onSelectJoinType('join')}
            />
            {/* Spectator — always available */}
            <JoinButton
              label="👁 Spectate"
              disabled={false}
              onClick={() => onSelectJoinType('spectate')}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Styled button for join-type chooser (matches old LobbyScreen design). */
function JoinButton({ label, onClick, disabled = false }: {
  label: string; onClick: () => void; disabled?: boolean;
}) {
  const bg = disabled ? '#444' : `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '10px 28px',
        background: bg,
        border: 'none', borderRadius: 8,
        color: disabled ? '#888' : THEME.bg,
        fontSize: 14, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: 0.8,
        boxShadow: disabled ? 'none' : '0 4px 16px rgba(0,0,0,0.3)',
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

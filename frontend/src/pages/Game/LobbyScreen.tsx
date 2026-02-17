/**
 * LobbyScreen.tsx — Multiplayer lobby for waiting and joining games.
 *
 * Two modes:
 *   - Create a new room (shows room ID for others to join)
 *   - Join an existing room by entering a room ID
 *
 * Shows a list of connected players and a "Start" button when ready.
 */

import { useState } from 'react';
import { THEME } from './types';
import type { CharacterClass } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface LobbyPlayer {
  id: string;
  name: string;
  classType: string;
}

interface LobbyScreenProps {
  playerName: string;
  selectedClass: CharacterClass;
  lobbyPlayers: LobbyPlayer[];
  gameId: string | null;
  status: string;
  error: string | null;
  isHost: boolean;
  onCreateRoom: () => void;
  onJoinRoom: (roomId: string) => void;
  onStartGame: () => void;
  onBack: () => void;
}

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export default function LobbyScreen({
  playerName,
  selectedClass,
  lobbyPlayers,
  gameId,
  status,
  error,
  isHost,
  onCreateRoom,
  onJoinRoom,
  onStartGame,
  onBack,
}: LobbyScreenProps) {
  const [roomInput, setRoomInput] = useState('');
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');

  const canStart = lobbyPlayers.length >= 2 && isHost;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: THEME.bgGradient,
      padding: 24,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{
        color: THEME.gold,
        fontSize: 28,
        fontWeight: 700,
        marginBottom: 4,
        letterSpacing: 2,
      }}>
        ⚔ Multiplayer Arena
      </h1>
      <p style={{ color: THEME.textSecondary, fontSize: 13, marginBottom: 24 }}>
        Playing as <span style={{ color: THEME.gold }}>{playerName}</span> ({CLASS_DEFS[selectedClass].name})
      </p>

      {/* Error display */}
      {error && (
        <div style={{
          padding: '10px 20px',
          background: 'rgba(200,50,50,0.2)',
          border: '1px solid #cc3333',
          borderRadius: 8,
          color: '#ff6666',
          fontSize: 12,
          marginBottom: 16,
          maxWidth: 400,
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* Mode selection */}
      {mode === 'choose' && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <LobbyButton label="Create Room" onClick={() => { setMode('create'); onCreateRoom(); }} />
          <LobbyButton label="Join Room" onClick={() => setMode('join')} />
        </div>
      )}

      {/* Create room — waiting for players */}
      {mode === 'create' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 24,
          minWidth: 320,
          textAlign: 'center',
        }}>
          {gameId ? (
            <>
              <div style={{ fontSize: 12, color: THEME.textSecondary, marginBottom: 8 }}>
                Room ID — share with others:
              </div>
              <div style={{
                fontSize: 24,
                fontWeight: 700,
                color: THEME.gold,
                letterSpacing: 3,
                padding: '10px 20px',
                background: 'rgba(196,163,90,0.1)',
                borderRadius: 8,
                border: `1px solid ${THEME.gold}44`,
                marginBottom: 16,
                fontFamily: 'monospace',
                userSelect: 'all',
                cursor: 'text',
              }}>
                {gameId}
              </div>
              <div style={{
                fontSize: 11,
                color: THEME.textSecondary,
                marginBottom: 8,
                animation: 'pulse 2s infinite',
              }}>
                {status === 'connecting' ? 'Creating room...' : 'Waiting for players to join...'}
              </div>
            </>
          ) : (
            <div style={{ color: THEME.textSecondary, fontSize: 13 }}>
              {status === 'connecting' ? 'Creating room...' : 'Setting up...'}
            </div>
          )}
        </div>
      )}

      {/* Join room — enter room ID */}
      {mode === 'join' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 24,
          minWidth: 320,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 12, color: THEME.textSecondary, marginBottom: 12 }}>
            Enter the room ID:
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (roomInput.trim()) onJoinRoom(roomInput.trim()); }}>
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Room ID..."
              autoFocus
              style={{
                padding: '10px 16px',
                fontSize: 16,
                borderRadius: 8,
                border: `1px solid ${THEME.panelBorder}`,
                background: 'rgba(0,0,0,0.3)',
                color: THEME.parchment,
                width: 220,
                outline: 'none',
                textAlign: 'center',
                fontFamily: 'monospace',
                letterSpacing: 2,
                marginBottom: 12,
              }}
            />
            <br />
            <LobbyButton
              label={status === 'connecting' ? 'Joining...' : 'Join'}
              onClick={() => { if (roomInput.trim()) onJoinRoom(roomInput.trim()); }}
              disabled={!roomInput.trim() || status === 'connecting'}
            />
          </form>
        </div>
      )}

      {/* Player list */}
      {(mode === 'create' || mode === 'join') && lobbyPlayers.length > 0 && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 16,
          marginTop: 16,
          minWidth: 320,
        }}>
          <div style={{
            fontSize: 10,
            fontWeight: 700,
            color: THEME.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 1.2,
            marginBottom: 8,
          }}>
            Players ({lobbyPlayers.length})
          </div>
          {lobbyPlayers.map((p, i) => {
            const cls = CLASS_DEFS[p.classType as CharacterClass];
            return (
              <div key={p.id ?? i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 8px',
                borderRadius: 6,
                marginBottom: 2,
                background: 'rgba(255,255,255,0.03)',
              }}>
                <div style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: cls?.color ?? THEME.textSecondary,
                }} />
                <span style={{ flex: 1, color: THEME.textPrimary, fontSize: 12 }}>
                  {p.name}
                </span>
                <span style={{ fontSize: 10, color: cls?.color ?? THEME.textSecondary }}>
                  {cls?.name ?? p.classType}
                </span>
              </div>
            );
          })}

          {/* Start button — only host can start when 2+ players are in */}
          {canStart && (
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <LobbyButton
                label="Start Game"
                onClick={onStartGame}
                accent
              />
            </div>
          )}
          {!canStart && lobbyPlayers.length >= 2 && !isHost && (
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: THEME.textSecondary, fontStyle: 'italic' }}>
              Waiting for host to start the game...
            </div>
          )}
          {!canStart && lobbyPlayers.length < 2 && lobbyPlayers.length > 0 && (
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: THEME.textSecondary, fontStyle: 'italic' }}>
              Waiting for more players to join...
            </div>
          )}
        </div>
      )}

      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          marginTop: 20,
          padding: '8px 24px',
          background: 'none',
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 8,
          color: THEME.textSecondary,
          fontSize: 12,
          cursor: 'pointer',
          transition: 'all 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = THEME.gold; e.currentTarget.style.color = THEME.gold; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = THEME.panelBorder; e.currentTarget.style.color = THEME.textSecondary; }}
      >
        ← Back
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Button helper
 * ────────────────────────────────────────────── */

function LobbyButton({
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

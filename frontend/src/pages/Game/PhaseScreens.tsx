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
  onSelectJoinType: (type: OnlineJoinType, gameId?: string, gameMode?: 'ffa' | 'teams') => void;
  onBack: () => void;
}

type ServerStatus = 'loading' | 'no-room' | 'waiting' | 'in-progress';

interface RoomInfo {
  gameId: string;
  status: string;
  started: boolean;
  gameMode: 'ffa' | 'teams';
  playerCount: number;
  maxPlayers: number;
  spectatorCount: number;
  maxSpectators: number;
  hostId: string;
  createdAt: number;
  players: Array<{ id: string; name: string; classType: string; teamId?: string }>;
}

/**
 * Choose between Create Room, Join Room, or Spectate.
 * Shown BEFORE class select for online mode.
 * Now shows a room browser so users can select which room to join.
 */
export function JoinTypeScreen({ playerName, onSelectJoinType, onBack }: JoinTypeProps) {
  const [serverStatus, setServerStatus] = useState<ServerStatus>('loading');
  const [rooms, setRooms] = useState<RoomInfo[]>([]);

  /* Poll server to get room list */
  useEffect(() => {
    const controller = new AbortController();
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const checkStatus = async () => {
      try {
        const res = await fetch(buildUrl('/api/game'), { signal: controller.signal });
        if (!res.ok) { 
          setServerStatus('no-room');
          setRooms([]);
          return; 
        }
        const games = await res.json();
        if (!Array.isArray(games) || games.length === 0) {
          setServerStatus('no-room');
          setRooms([]);
          return;
        }
        
        // Map all games to RoomInfo (including finished for spectating)
        const allRooms: RoomInfo[] = games
          .map((g: any) => ({
            gameId: g.gameId,
            status: g.status,
            started: g.started ?? false,
            gameMode: g.gameMode ?? 'ffa',
            playerCount: g.playerCount ?? g.players?.length ?? 0,
            maxPlayers: g.maxPlayers ?? 6,
            spectatorCount: g.spectatorCount ?? 0,
            maxSpectators: g.maxSpectators ?? 7,
            hostId: g.hostId ?? '',
            createdAt: g.createdAt ?? Date.now(),
            players: g.players ?? [],
          }));
        
        setRooms(allRooms);
        
        const activeRooms = allRooms.filter(g => g.status !== 'finished');
        const waiting = activeRooms.some(g => !g.started);
        const inProgress = activeRooms.some(g => g.started);
        
        if (waiting) setServerStatus('waiting');
        else if (inProgress) setServerStatus('in-progress');
        else setServerStatus('no-room');
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setServerStatus('no-room');
        setRooms([]);
      } finally {
        /* Always schedule next poll (unless unmounted) */
        if (!controller.signal.aborted) {
          timerId = setTimeout(checkStatus, 800);
        }
      }
    };
    checkStatus();
    return () => {
      controller.abort();
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const waitingRooms = rooms.filter(r => !r.started && r.status !== 'finished');
  const inProgressRooms = rooms.filter(r => r.started && r.status !== 'finished');
  const finishedRooms = rooms.filter(r => r.status === 'finished');

  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'flex-start', minHeight: '100vh', background: THEME.bgGradient,
        fontFamily: "'Segoe UI', sans-serif", gap: 16, position: 'relative',
        padding: '48px 24px',
        overflowY: 'auto',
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
          Loading rooms...
        </div>
      )}

      {/* Main content */}
      {serverStatus !== 'loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', width: '100%', maxWidth: 600 }}>
          
          {/* Create Room Button - goes directly to class select, mode is chosen in lobby */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
            <JoinButton
              label="🏰 Create New Room"
              disabled={false}
              onClick={() => onSelectJoinType('create', undefined, 'ffa')}
            />
          </div>

          {/* Waiting Rooms Section */}
          {waitingRooms.length > 0 && (
            <div style={{
              width: '100%',
              background: THEME.panelBg,
              border: `1px solid ${THEME.panelBorder}`,
              borderRadius: 12,
              padding: 16,
            }}>
              <div style={{
                fontSize: 12, color: THEME.gold, fontWeight: 700, 
                marginBottom: 12, letterSpacing: 1,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                🟡 Waiting for Players ({waitingRooms.length})
              </div>
              {waitingRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                  onJoin={() => onSelectJoinType('join', room.gameId)}
                  onSpectate={() => onSelectJoinType('spectate', room.gameId)}
                  showJoin
                />
              ))}
            </div>
          )}

          {/* In Progress Rooms Section */}
          {inProgressRooms.length > 0 && (
            <div style={{
              width: '100%',
              background: THEME.panelBg,
              border: `1px solid ${THEME.panelBorder}`,
              borderRadius: 12,
              padding: 16,
            }}>
              <div style={{
                fontSize: 12, color: '#ff8866', fontWeight: 700, 
                marginBottom: 12, letterSpacing: 1,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                🔴 Games in Progress ({inProgressRooms.length})
              </div>
              {inProgressRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                  onJoin={() => {}}
                  onSpectate={() => onSelectJoinType('spectate', room.gameId)}
                  showJoin={false}
                />
              ))}
            </div>
          )}

          {/* Finished Games Section — spectate only */}
          {finishedRooms.length > 0 && (
            <div style={{
              width: '100%',
              background: THEME.panelBg,
              border: `1px solid ${THEME.panelBorder}`,
              borderRadius: 12,
              padding: 16,
              opacity: 0.8,
            }}>
              <div style={{
                fontSize: 12, color: '#888', fontWeight: 700, 
                marginBottom: 12, letterSpacing: 1,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                ⚪ Finished ({finishedRooms.length})
              </div>
              {finishedRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                  onJoin={() => {}}
                  onSpectate={() => {}}
                  showJoin={false}
                  showSpectate={false}
                />
              ))}
            </div>
          )}

          {/* No rooms */}
          {rooms.length === 0 && (
            <div style={{
              padding: '24px 32px',
              background: 'rgba(80,200,120,0.1)',
              border: '1px solid rgba(80,200,120,0.3)',
              borderRadius: 12,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 14, color: '#66cc88', fontWeight: 600, marginBottom: 8 }}>
                🟢 No Active Games
              </div>
              <div style={{ fontSize: 12, color: THEME.textSecondary }}>
                Create a room to start playing!
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Room card component for the room browser */
function RoomCard({ room, onJoin, onSpectate, showJoin, showSpectate = true }: {
  room: RoomInfo;
  onJoin: () => void;
  onSpectate: () => void;
  showJoin: boolean;
  showSpectate?: boolean;
}) {
  const playersFull    = room.playerCount >= room.maxPlayers;
  const spectatorsFull = room.spectatorCount >= room.maxSpectators;
  const modeLabel = room.gameMode === 'teams' ? '⚔️ Teams' : '🗡️ FFA';
  const modeColor = room.gameMode === 'teams' ? '#5a7ac4' : THEME.gold;
  
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      background: 'rgba(255,255,255,0.03)',
      border: `1px solid ${THEME.panelBorder}`,
      borderRadius: 10,
      marginBottom: 8,
      gap: 12,
    }}>
      {/* Mode badge */}
      <div style={{
        padding: '4px 10px',
        background: modeColor + '22',
        border: `1px solid ${modeColor}44`,
        borderRadius: 6,
        fontSize: 11,
        color: modeColor,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}>
        {modeLabel}
      </div>
      
      {/* Room info */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, color: THEME.textPrimary, fontWeight: 600 }}>
          Room {room.gameId}
        </div>
        <div style={{ fontSize: 11, color: THEME.textSecondary }}>
          <span style={{ color: playersFull ? '#ff6666' : THEME.textSecondary }}>
            {room.playerCount}/{room.maxPlayers} players
          </span>
          {' • '}
          <span style={{ color: spectatorsFull ? '#ff6666' : THEME.textSecondary }}>
            {room.spectatorCount}/{room.maxSpectators} spectators
          </span>
        </div>
        {/* Show player names if in teams mode */}
        {room.gameMode === 'teams' && room.players && room.players.length > 0 && (
          <div style={{ fontSize: 10, marginTop: 4, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {room.players.map((p, i) => (
              <span key={i} style={{
                color: p.teamId === 'red' ? '#cc4444' : p.teamId === 'blue' ? '#6688ff' : THEME.textSecondary,
                background: p.teamId === 'red' ? 'rgba(200,50,50,0.15)' : p.teamId === 'blue' ? 'rgba(100,100,255,0.15)' : 'transparent',
                padding: '1px 6px',
                borderRadius: 4,
              }}>
                {p.name}
              </span>
            ))}
          </div>
        )}
      </div>
      
      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        {showJoin && (
          <button
            onClick={playersFull ? undefined : onJoin}
            disabled={playersFull}
            style={{
              padding: '6px 16px',
              background: playersFull ? '#444' : `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`,
              border: 'none', borderRadius: 6,
              color: playersFull ? '#888' : THEME.bg,
              fontSize: 12, fontWeight: 700,
              cursor: playersFull ? 'not-allowed' : 'pointer',
              opacity: playersFull ? 0.6 : 1,
            }}
            title={playersFull ? `Room full (${room.maxPlayers} players max)` : undefined}
          >
            {playersFull ? 'Full' : 'Join'}
          </button>
        )}
        {showSpectate && (
          <button
            onClick={onSpectate}
            style={{
              padding: '6px 12px',
              background: 'rgba(100,100,100,0.3)',
              border: `1px solid ${THEME.panelBorder}`,
              borderRadius: 6,
              color: THEME.textSecondary,
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
            }}
          >
            👁
          </button>
        )}
      </div>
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

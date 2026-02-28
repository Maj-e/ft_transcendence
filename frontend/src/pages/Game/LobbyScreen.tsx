/**
 * LobbyScreen.tsx — Multiplayer lobby with Create / Join / Spectator flows.
 *
 * Rules:
 *   • Only ONE game room can exist at a time.
 *   • Host sees: mode picker (FFA/Teams) + player list + Start — all on one page.
 *   • Non-host sees: the chosen mode (or "waiting for host") + player list.
 *   • Start button is only visible to the host with 2+ players.
 *   • In Teams mode, balanced random teams are formed at start time.
 */

import { useState, useEffect, useRef } from 'react';
import { THEME } from './types';
import type { CharacterClass } from './types';
import { CLASS_DEFS } from './gameData';
import { buildUrl } from '../../lib/api';
import GameChatPanel from './GameChatPanel';
import type { GameChatMessage } from './useGameChat';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

export type GameModeType = 'ffa' | 'teams';

interface LobbyPlayer {
  id: string | number;
  name: string;
  classType: string;
  team?: string;
}

type ServerStatus = 'loading' | 'no-room' | 'waiting' | 'in-progress';

interface LobbyScreenProps {
  playerName: string;
  selectedClass: CharacterClass;
  lobbyPlayers: LobbyPlayer[];
  gameId: string | null;
  status: string;
  error: string | null;
  isHost: boolean;
  hostPlayerId: number | null;
  serverGameMode: 'ffa' | 'teams' | null;
  isSpectator: boolean;
  spectators: Array<{ id: number; name: string; classType: string }>;
  onCreateRoom: (mode: GameModeType) => void;
  onJoinRoom: () => void;
  onStartGame: (mode: GameModeType, teams: Record<number, string> | null) => void;
  onSetGameMode: (mode: GameModeType) => void;
  onSpectate: () => void;
  onBack: () => void;
  chatMessages: GameChatMessage[];
  onSendChatMessage: (text: string) => void;
  /** If set, skip the create/join/spectate chooser and go straight to this mode. */
  initialMode?: 'create' | 'join' | 'spectate';
}

/* ──────────────────────────────────────────────
 * Team balancing helper
 * ────────────────────────────────────────────── */

/**
 * Assign players to 2 balanced teams randomly.
 * Acceptable splits: N/2 vs N/2, or ceil(N/2) vs floor(N/2).
 * NOT acceptable: 1 vs 3+ (minimum 2 per team when total >= 4).
 */
export function balanceTeams(playerIds: number[]): Record<number, string> {
  const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
  const total = shuffled.length;
  const half = Math.ceil(total / 2);
  const teams: Record<number, string> = {};
  shuffled.forEach((id, i) => {
    teams[id] = i < half ? 'red' : 'blue';
  });
  return teams;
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
  hostPlayerId,
  serverGameMode,
  onCreateRoom,
  onJoinRoom,
  onStartGame,
  onSetGameMode,
  onSpectate,
  onBack,
  isSpectator: _isSpectator,
  spectators,
  chatMessages,
  onSendChatMessage,
  initialMode,
}: LobbyScreenProps) {
  const [mode, setMode] = useState<'choose' | 'create' | 'join' | 'spectate'>(initialMode ?? 'choose');
  const [gameMode, setGameMode] = useState<GameModeType>('ffa');
  const [serverStatus, setServerStatus] = useState<ServerStatus>('loading');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Poll server to determine current game state */
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch(buildUrl('/api/game/state'));
        if (!res.ok) {
          setServerStatus('no-room');
          return;
        }
        const data = await res.json();
        if (data.started) {
          setServerStatus('in-progress');
        } else if (data.players && data.players.length > 0) {
          setServerStatus('waiting');
        } else {
          setServerStatus('no-room');
        }
      } catch {
        setServerStatus('no-room');
      }
    };

    checkStatus();
    pollRef.current = setInterval(checkStatus, 2000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  /* Update status when we join/create */
  useEffect(() => {
    if (status === 'joined' || status === 'playing') {
      if (serverStatus === 'no-room') setServerStatus('waiting');
    }
  }, [status, serverStatus]);

  const canStart = lobbyPlayers.length >= 2 && isHost;

  /* Sync serverGameMode → local state for non-host */
  useEffect(() => {
    if (serverGameMode && !isHost) {
      setGameMode(serverGameMode);
    }
  }, [serverGameMode, isHost]);

  /* When host transfers to us (e.g. previous host left), switch to 'create' mode
     so we see the FFA/Teams picker and Start button */
  useEffect(() => {
    if (isHost && mode === 'join') {
      setMode('create');
    }
  }, [isHost, mode]);

  const handleGameModeChange = (m: GameModeType) => {
    setGameMode(m);
    onSetGameMode(m);
  };

  const handleStartGame = () => {
    if (gameMode === 'teams') {
      const ids = lobbyPlayers.map((p) => typeof p.id === 'number' ? p.id : parseInt(String(p.id), 10));
      const teams = balanceTeams(ids);
      onStartGame(gameMode, teams);
    } else {
      onStartGame(gameMode, null);
    }
  };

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
          color: THEME.teamColors.red,
          fontSize: 12,
          marginBottom: 16,
          maxWidth: 400,
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {serverStatus === 'loading' && mode === 'choose' && (
        <div style={{ color: THEME.textSecondary, fontSize: 13, marginBottom: 16 }}>
          Checking server status...
        </div>
      )}

      {/* Mode selection */}
      {mode === 'choose' && serverStatus !== 'loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24, alignItems: 'center' }}>
          {/* Status indicator */}
          <div style={{
            fontSize: 11,
            color: serverStatus === 'in-progress' ? '#ff8866' : serverStatus === 'waiting' ? '#ffcc66' : '#66cc88',
            background: 'rgba(0,0,0,0.3)',
            padding: '6px 16px',
            borderRadius: 6,
            marginBottom: 8,
            border: `1px solid ${serverStatus === 'in-progress' ? 'rgba(255,100,80,0.3)' : serverStatus === 'waiting' ? 'rgba(255,200,80,0.3)' : 'rgba(80,200,120,0.3)'}`,
          }}>
            {serverStatus === 'no-room' && '🟢 No active game — create or join'}
            {serverStatus === 'waiting' && '🟡 A room is waiting for players — join now'}
            {serverStatus === 'in-progress' && '🔴 A game is in progress — spectate only'}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {/* Create Room — disabled when a room already exists */}
            <LobbyButton
              label="🏰 Create Room"
              disabled={serverStatus !== 'no-room'}
              onClick={() => {
                if (serverStatus !== 'no-room') return;
                onCreateRoom('ffa');
                setMode('create');
              }}
            />

            {/* Join Room — disabled when no room is waiting */}
            <LobbyButton
              label="⚔️ Join Room"
              disabled={serverStatus !== 'waiting'}
              onClick={() => {
                if (serverStatus !== 'waiting') return;
                setMode('join');
                onJoinRoom();
              }}
            />

            {/* Spectator — always available */}
            <LobbyButton
              label="👁 Spectator"
              onClick={() => {
                setMode('spectate');
                onSpectate();
              }}
            />
          </div>
        </div>
      )}

      {/* Host view: mode picker + status — all in one panel */}
      {mode === 'create' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 24,
          minWidth: 340,
          textAlign: 'center',
        }}>
          {/* Mode picker inline */}
          <div style={{ fontSize: 12, color: THEME.gold, fontWeight: 700, marginBottom: 12, letterSpacing: 1 }}>
            Game Mode
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 16 }}>
            <ModeButton
              label="🗡️ Free for All"
              sub="Everyone for themselves"
              active={gameMode === 'ffa'}
              color={THEME.gold}
              activeBg="linear-gradient(135deg, #c4a35a, #e8d5a3)"
              onClick={() => handleGameModeChange('ffa')}
            />
            <ModeButton
              label="⚔️ Teams"
              sub="Random balanced teams"
              active={gameMode === 'teams'}
              color="#5a7ac4"
              activeBg="linear-gradient(135deg, #5a7ac4, #a3c4e8)"
              onClick={() => handleGameModeChange('teams')}
            />
          </div>

          {/* Status text */}
          {gameId ? (
            <div style={{ fontSize: 11, color: THEME.textSecondary, animation: 'pulse 2s infinite' }}>
              {status === 'connecting' ? 'Creating room...' : 'Waiting for players to join...'}
            </div>
          ) : (
            <div style={{ color: THEME.textSecondary, fontSize: 13 }}>
              {status === 'connecting' ? 'Creating room...' : 'Setting up...'}
            </div>
          )}
        </div>
      )}

      {/* Join room — auto-joined, show status + server game mode */}
      {mode === 'join' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 24,
          minWidth: 320,
          textAlign: 'center',
        }}>
          {/* Show server's chosen game mode */}
          {serverGameMode ? (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 12,
            }}>
              <span style={{
                fontSize: 11,
                padding: '3px 10px',
                background: serverGameMode === 'ffa' ? 'rgba(196,163,90,0.15)' : 'rgba(90,122,196,0.15)',
                border: `1px solid ${serverGameMode === 'ffa' ? THEME.gold + '44' : '#5a7ac444'}`,
                borderRadius: 6,
                color: serverGameMode === 'ffa' ? THEME.gold : '#8ab4ff',
                fontWeight: 600,
              }}>
                {serverGameMode === 'ffa' ? '🗡️ Free for All' : '⚔️ Teams'}
              </span>
            </div>
          ) : (
            <div style={{ fontSize: 11, color: THEME.textSecondary, marginBottom: 8, fontStyle: 'italic' }}>
              Host is choosing game mode...
            </div>
          )}
          <div style={{ fontSize: 12, color: THEME.textSecondary }}>
            {status === 'connecting' ? 'Joining room...' : status === 'joined' ? 'Joined! Waiting for host to start...' : 'Connecting...'}
          </div>
        </div>
      )}

      {/* Spectator mode */}
      {mode === 'spectate' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 24,
          minWidth: 320,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 14, color: THEME.gold, fontWeight: 700, marginBottom: 8 }}>
            👁 Spectator Mode
          </div>
          <div style={{ fontSize: 12, color: THEME.textSecondary }}>
            {serverStatus === 'in-progress'
              ? 'Watching the current game...'
              : serverStatus === 'waiting'
              ? 'Waiting for the game to start...'
              : 'No active game to spectate.'}
          </div>
        </div>
      )}

      {/* Player list */}
      {(mode === 'create' || mode === 'join' || mode === 'spectate') && lobbyPlayers.length > 0 && (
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
            const teamColor = p.team === 'red' ? THEME.teamColors.red : p.team === 'blue' ? THEME.teamColors.blue : undefined;
            const isPlayerHost = hostPlayerId != null && Number(p.id) === hostPlayerId;
            return (
              <div key={String(p.id ?? i)} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 8px',
                borderRadius: 6,
                marginBottom: 2,
                background: isPlayerHost ? 'rgba(255,215,0,0.08)' : 'rgba(255,255,255,0.03)',
                border: isPlayerHost ? `1px solid ${THEME.gold}44` : '1px solid transparent',
              }}>
                <div style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: teamColor ?? cls?.color ?? THEME.textSecondary,
                }} />
                <span style={{ flex: 1, color: isPlayerHost ? THEME.gold : THEME.textPrimary, fontSize: 12, fontWeight: isPlayerHost ? 600 : 400 }}>
                  {p.name}
                </span>
                {isPlayerHost && (
                  <span style={{ fontSize: 9, color: THEME.gold, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
                    HOST
                  </span>
                )}
                {teamColor && (
                  <span style={{ fontSize: 9, color: teamColor, fontWeight: 600 }}>
                    {p.team?.toUpperCase()}
                  </span>
                )}
                <span style={{ fontSize: 10, color: cls?.color ?? THEME.textSecondary }}>
                  {cls?.name ?? p.classType}
                </span>
              </div>
            );
          })}

          {/* Start button — only host can start when 2+ players are in */}
          {mode !== 'spectate' && canStart && (
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <LobbyButton
                label="Start Game"
                onClick={handleStartGame}
                accent
              />
              {gameMode === 'teams' && lobbyPlayers.length >= 2 && (
                <div style={{ fontSize: 10, color: THEME.textSecondary, marginTop: 6, fontStyle: 'italic' }}>
                  Teams will be randomly balanced at start
                </div>
              )}
            </div>
          )}
          {mode !== 'spectate' && !canStart && lobbyPlayers.length >= 2 && !isHost && (
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: THEME.textSecondary, fontStyle: 'italic' }}>
              Waiting for host to start the game...
            </div>
          )}
          {mode !== 'spectate' && !canStart && lobbyPlayers.length < 2 && lobbyPlayers.length > 0 && (
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 11, color: THEME.textSecondary, fontStyle: 'italic' }}>
              Waiting for more players to join...
            </div>
          )}
        </div>
      )}

      {/* Spectators list */}
      {(mode === 'create' || mode === 'join' || mode === 'spectate') && spectators.length > 0 && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: 16,
          marginTop: 12,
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
            👁 Spectators ({spectators.length})
          </div>
          {spectators.map((s) => {
            const cls = CLASS_DEFS[s.classType as CharacterClass];
            return (
              <div key={s.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 8px',
                borderRadius: 6,
                marginBottom: 2,
                background: 'rgba(255,255,255,0.03)',
              }}>
                <span style={{ fontSize: 12, opacity: 0.6 }}>👁</span>
                <span style={{ flex: 1, color: THEME.textSecondary, fontSize: 12 }}>
                  {s.name}
                </span>
                <span style={{ fontSize: 10, color: cls?.color ?? THEME.textSecondary }}>
                  {cls?.name ?? s.classType}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Lobby Chat — visible as soon as we're in any lobby sub-mode */}
      {mode !== 'choose' && (
        <div style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          marginTop: 16,
          minWidth: 340,
          maxWidth: 440,
          width: '100%',
          overflow: 'hidden',
        }}>
          <div style={{
            fontSize: 10,
            fontWeight: 700,
            color: THEME.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: 1.2,
            padding: '8px 12px 4px',
            borderBottom: `1px solid ${THEME.panelBorder}`,
          }}>
            💬 Lobby Game Chat
          </div>
          <GameChatPanel
            playerName={playerName}
            messages={chatMessages}
            onSendMessage={onSendChatMessage}
          />
        </div>
      )}

      {/* Back button */}
      <button
        onClick={() => {
          /* Always disconnect (leave/abandon) and go back to class select */
          onBack();
        }}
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

/* ──────────────────────────────────────────────
 * Mode toggle button
 * ────────────────────────────────────────────── */

function ModeButton({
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

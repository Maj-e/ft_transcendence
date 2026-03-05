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
import { LobbyButton, ModeButton } from './LobbyButtons';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

export type GameModeType = 'ffa' | 'teams';

interface LobbyPlayer {
  id: string;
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
  hostPlayerId: string | null;
  serverGameMode: 'ffa' | 'teams' | null;
  isSpectator: boolean;
  spectators: Array<{ id: string; name: string; classType: string }>;
  onCreateRoom: (mode: GameModeType) => void;
  onJoinRoom: () => void;
  onStartGame: (mode: GameModeType, teams: Record<string, string> | null) => void;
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
export function balanceTeams(playerIds: string[]): Record<string, string> {
  const shuffled = [...playerIds].sort(() => Math.random() - 0.5);
  const total = shuffled.length;
  const half = Math.ceil(total / 2);
  const teams: Record<string, string> = {};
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
        const res = await fetch(buildUrl('/api/game'));
        if (!res.ok) {
          setServerStatus('no-room');
          return;
        }
        const games = await res.json();
        if (!Array.isArray(games) || games.length === 0) {
          setServerStatus('no-room');
          return;
        }
        const waiting = games.some((g: any) => !g?.started && g?.status !== 'finished');
        const inProgress = games.some((g: any) => (g?.started || g?.status === 'in-game') && g?.status !== 'finished');
        if (waiting) setServerStatus('waiting');
        else if (inProgress) setServerStatus('in-progress');
        else setServerStatus('no-room');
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
      const ids = lobbyPlayers.map((p) => String(p.id));
      const teams = balanceTeams(ids);
      onStartGame(gameMode, teams);
    } else {
      onStartGame(gameMode, null);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start bg-gradient-to-br from-[#1a1a2e] via-[#0f0f1a] to-[#050510] font-sans p-6 relative overflow-y-auto">
      {/* Back button - top left corner */}
      <button
        onClick={() => onBack()}
        className="absolute top-6 left-6 bg-black/40 border border-yellow-200/30 rounded-lg text-yellow-100 text-sm font-semibold px-4 py-2 flex items-center gap-2 transition hover:bg-yellow-200/25 z-10"
      >
        ← Back
      </button>
      <h1 className="text-yellow-400 text-2xl font-bold tracking-wide mb-1">⚔ Multiplayer Arena ⚔</h1>
      <p className="text-yellow-200 text-sm mb-6">
        Playing as <span className="text-yellow-300 font-semibold">{playerName}</span> ({CLASS_DEFS[selectedClass].name})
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
        <div className="flex flex-col gap-3 mb-6 items-center">
          {/* Status indicator */}
          <div className={
            `text-xs font-semibold rounded-md mb-2 px-4 py-1 border ` +
            (serverStatus === 'in-progress' ? 'text-red-400 bg-red-900/30 border-red-400/30' :
             serverStatus === 'waiting' ? 'text-yellow-400 bg-yellow-900/30 border-yellow-400/30' :
             'text-green-400 bg-green-900/30 border-green-400/30')
          }>
            {serverStatus === 'no-room' && '🟢 No active game — create or join'}
            {serverStatus === 'waiting' && '🟡 A room is waiting for players — join now'}
            {serverStatus === 'in-progress' && '🔴 A game is in progress — spectate only'}
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            <LobbyButton
              label="🏰 Create Room"
              disabled={serverStatus !== 'no-room'}
              onClick={() => {
                if (serverStatus !== 'no-room') return;
                onCreateRoom('ffa');
                setMode('create');
              }}
            />
            <LobbyButton
              label="⚔️ Join Room"
              disabled={serverStatus !== 'waiting'}
              onClick={() => {
                if (serverStatus !== 'waiting') return;
                setMode('join');
                onJoinRoom();
              }}
            />
            {serverStatus === 'in-progress' && (
              <LobbyButton
                label="👁 Spectator"
                onClick={() => {
                  setMode('spectate');
                  onSpectate();
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Host view: mode picker + status — all in one panel */}
      {mode === 'create' && (
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl px-8 py-6 min-w-[340px] text-center">
          <div className="text-xs text-yellow-400 font-bold mb-3 tracking-wide">Game Mode</div>
          <div className="flex gap-2 justify-center mb-4">
            <ModeButton
              label="🗡️ Free for All"
              sub="Everyone for themselves"
              active={gameMode === 'ffa'}
              color="#FFD700"
              activeBg="#B8860B"
              onClick={() => handleGameModeChange('ffa')}
            />
            <ModeButton
              label="⚔️ Teams"
              sub="Random balanced teams"
              active={gameMode === 'teams'}
              color="#5a7ac4"
              activeBg="#a3c4e8"
              onClick={() => handleGameModeChange('teams')}
            />
          </div>
          {gameId ? (
            <div className="text-xs text-yellow-200 animate-pulse">{status === 'connecting' ? 'Creating room...' : 'Waiting for players to join...'}</div>
          ) : (
            <div className="text-sm text-yellow-200">{status === 'connecting' ? 'Creating room...' : 'Setting up...'}</div>
          )}
        </div>
      )}
      {/* Join room — auto-joined, show status + server game mode */}
      {mode === 'join' && (
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl px-8 py-6 min-w-[320px] text-center">
          {serverGameMode ? (
            <div className="flex justify-center gap-2 mb-3">
              <span className={
                `text-xs px-3 py-1 rounded-md font-semibold ` +
                (serverGameMode === 'ffa' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-400/30' : 'bg-blue-900/30 text-blue-400 border border-blue-400/30')
              }>
                {serverGameMode === 'ffa' ? '🗡️ Free for All' : '⚔️ Teams'}
              </span>
            </div>
          ) : (
            <div className="text-xs text-yellow-200 mb-2 italic">Host is choosing game mode...</div>
          )}
          <div className="text-xs text-yellow-200">{status === 'connecting' ? 'Joining room...' : status === 'joined' ? 'Joined! Waiting for host to start...' : 'Connecting...'}</div>
        </div>
      )}
      {/* Spectator mode */}
      {mode === 'spectate' && (
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl px-8 py-6 min-w-[320px] text-center">
          <div className="text-base text-yellow-400 font-bold mb-2">👁 Spectator Mode</div>
          <div className="text-xs text-yellow-200">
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
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl px-6 py-4 min-w-[320px] mt-4">
          <div className="text-[10px] font-bold text-yellow-200 uppercase tracking-wide mb-2">Players ({lobbyPlayers.length})</div>
          {lobbyPlayers.map((p, i) => {
            const cls = CLASS_DEFS[p.classType as CharacterClass];
            const teamColor = p.team === 'red' ? 'text-red-400' : p.team === 'blue' ? 'text-blue-400' : '';
            const isPlayerHost = hostPlayerId != null && String(p.id) === String(hostPlayerId);
            return (
              <div key={String(p.id ?? i)} className={`flex items-center gap-2 px-2 py-1 rounded-md mb-1 ${isPlayerHost ? 'bg-yellow-900/10 border border-yellow-400/30' : 'bg-white/5 border border-transparent'}`}>
                <div className={`w-3 h-3 rounded-full ${teamColor || 'bg-yellow-200/30'}`}></div>
                <span className={`flex-1 text-xs ${isPlayerHost ? 'text-yellow-400 font-bold' : 'text-yellow-100'}`}>{p.name}</span>
                {isPlayerHost && (
                  <span className="text-[9px] text-yellow-400 font-bold uppercase tracking-wide">HOST</span>
                )}
                {teamColor && (
                  <span className={`text-[9px] font-bold ${teamColor}`}>{p.team?.toUpperCase()}</span>
                )}
                <span className={`text-[10px] ${cls?.color ? '' : 'text-yellow-200'}`}>{cls?.name ?? p.classType}</span>
              </div>
            );
          })}
          {/* Start button — only host can start when 2+ players are in */}
          {mode !== 'spectate' && canStart && (
            <div className="mt-3 text-center">
              <LobbyButton
                label="Start Game"
                onClick={handleStartGame}
                accent
              />
              {gameMode === 'teams' && lobbyPlayers.length >= 2 && (
                <div className="text-[10px] text-yellow-200 mt-2 italic">Teams will be randomly balanced at start</div>
              )}
            </div>
          )}
          {mode !== 'spectate' && !canStart && lobbyPlayers.length >= 2 && !isHost && (
            <div className="mt-3 text-center text-[11px] text-yellow-200 italic">Waiting for host to start the game...</div>
          )}
          {mode !== 'spectate' && !canStart && lobbyPlayers.length < 2 && lobbyPlayers.length > 0 && (
            <div className="mt-3 text-center text-[11px] text-yellow-200 italic">Waiting for more players to join...</div>
          )}
        </div>
      )}
      {/* Spectators list */}
      {(mode === 'create' || mode === 'join' || mode === 'spectate') && spectators.length > 0 && (
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl px-6 py-4 min-w-[320px] mt-3">
          <div className="text-[10px] font-bold text-yellow-200 uppercase tracking-wide mb-2">👁 Spectators ({spectators.length})</div>
          {spectators.map((s) => {
            const cls = CLASS_DEFS[s.classType as CharacterClass];
            return (
              <div key={s.id} className="flex items-center gap-2 px-2 py-1 rounded-md mb-1 bg-white/5">
                <span className="text-xs opacity-60">👁</span>
                <span className="flex-1 text-xs text-yellow-200">{s.name}</span>
                <span className={`text-[10px] ${cls?.color ? '' : 'text-yellow-200'}`}>{cls?.name ?? s.classType}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Lobby Chat — visible as soon as we're in any lobby sub-mode */}
      {mode !== 'choose' && (
        <div className="bg-black/80 border border-yellow-900 rounded-xl shadow-xl mt-4 min-w-[340px] max-w-[440px] w-full overflow-hidden">
          <div className="text-[10px] font-bold text-yellow-200 uppercase tracking-wide px-3 py-2 border-b border-yellow-900">💬 Lobby Game Chat</div>
          <GameChatPanel
            playerName={playerName}
            messages={chatMessages}
            onSendMessage={onSendChatMessage}
          />
        </div>
      )}
    </div>
  );
}

/**
 * PhaseScreens.tsx — Pre-game phase UI screens.
 *
 * Contains:
 *   • PlayerNameForm  — "Enter your name" screen.
 *   • ModeSelectScreen — Choose between Local (vs AI) and Online (multiplayer).
 */

import { useState, useEffect } from 'react';
import { THEME } from './types';
import { LobbyButton, ModeButton } from './LobbyButtons';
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] font-sans">
      <form
        onSubmit={handleSubmit}
        className="bg-black/80 border border-yellow-900 rounded-2xl shadow-xl flex flex-col items-center gap-4 px-12 py-10"
      >
        <h1 className="text-yellow-400 text-2xl font-bold tracking-wide m-0">⚔ Arena of Legends</h1>
        <p className="text-yellow-200 text-sm m-0">Enter your name, hero.</p>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your name..."
          autoFocus
          className="px-4 py-2 text-lg rounded-lg border border-yellow-900 bg-black/30 text-yellow-100 w-60 outline-none text-center"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className={`px-8 py-2 rounded-lg text-base font-bold transition ${value.trim() ? 'bg-gradient-to-r from-yellow-400 to-yellow-200 text-black cursor-pointer' : 'bg-gray-700 text-gray-400 cursor-not-allowed'}`}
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center  font-sans gap-8 p-6 pt-16 relative">
      {/* Back button */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 bg-black/40 border border-yellow-200/30 rounded-lg text-yellow-100 text-sm font-semibold px-4 py-2 flex items-center gap-2 transition hover:bg-yellow-200/25 z-10"
      >
        ← Back
      </button>
      <div className="bg-black/80 border border-yellow-900 rounded-2xl shadow-xl flex flex-col items-center gap-5 px-12 py-10">
        <h1 className="text-yellow-400 text-2xl font-bold tracking-wide m-0">⚔ Choose Mode</h1>
        <p className="text-yellow-200 text-sm m-0">
          Welcome, <span className="text-yellow-300 font-semibold">{playerName}</span>
        </p>
        <div className="flex gap-6 mt-2">
             <ModeButton
               label="Play Local"
               sub="vs AI opponents"
               active={false}
               color="#FFD700"
               activeBg="#B8860B"
               onClick={() => onSelectMode('local')}
             />
             <ModeButton
               label="Play Online"
               sub="multiplayer battle"
               active={false}
               color="#1E90FF"
               activeBg="#4682B4"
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
        const data = await res.json();
        const roomList = Array.isArray(data) ? data : (Array.isArray(data.rooms) ? data.rooms : []);
        setRooms(roomList);
        const waiting = roomList.some((r: RoomInfo) => !r.started && r.status !== 'finished');
        const inProgress = roomList.some((r: RoomInfo) => r.started && r.status !== 'finished');
        if (waiting) setServerStatus('waiting');
        else if (inProgress) setServerStatus('in-progress');
        else setServerStatus('no-room');
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setServerStatus('no-room');
        setRooms([]);
      } finally {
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center font-sans gap-8 relative p-0">
      {/* Back button */}
      <button
        onClick={onBack}
        className="absolute top-6 left-6 bg-black/40 border border-yellow-200/30 rounded-lg text-yellow-100 text-sm font-semibold px-4 py-2 flex items-center gap-2 transition hover:bg-yellow-200/25 z-10"
      >
        ← Back
      </button>
      <h1 className="text-yellow-400 text-2xl font-bold tracking-wide mb-1">⚔ Multiplayer Arena ⚔</h1>
      <p className="text-yellow-200 text-sm mb-2">Welcome, <span className="text-yellow-300 font-semibold">{playerName}</span></p>
      {/* Loading */}
      {serverStatus === 'loading' && (
        <div className="text-yellow-200 text-sm mb-4">Loading rooms...</div>
      )}
      {/* Main content */}
      {serverStatus !== 'loading' && (
        <div className="flex flex-col gap-4 items-center w-full max-w-xl">
          {/* Create Room Button */}
          <div className="flex gap-3 mb-2">
            <LobbyButton
              label="🏰 Create New Room"
              disabled={false}
              onClick={() => onSelectJoinType('create', undefined, 'ffa')}
            />
          </div>
          {/* Waiting Rooms Section */}
          {waitingRooms.length > 0 && (
            <div className="w-full bg-black/70 border border-yellow-900 rounded-xl p-4">
              <div className="text-xs text-yellow-400 font-bold mb-3 tracking-wide flex items-center gap-2">
                🟡 Waiting for Players ({waitingRooms.length})
              </div>
              {waitingRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                  onJoin={(gameId) => onSelectJoinType('join', gameId)}
                  onSpectate={(gameId) => onSelectJoinType('spectate', gameId)}
                />
              ))}
            </div>
          )}
          {/* In-Progress Games Section — spectate only */}
          {inProgressRooms.length > 0 && (
            <div className="w-full bg-black/70 border border-red-900 rounded-xl p-4">
              <div className="text-xs text-red-400 font-bold mb-3 tracking-wide flex items-center gap-2">
                🔴 In Progress ({inProgressRooms.length})
              </div>
              {inProgressRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                  onSpectate={(gameId) => onSelectJoinType('spectate', gameId)}
                />
              ))}
            </div>
          )}
          {/* Finished Games Section — read-only, no spectate */}
          {finishedRooms.length > 0 && (
            <div className="w-full bg-black/60 border border-gray-700 rounded-xl p-4 opacity-80">
              <div className="text-xs text-gray-400 font-bold mb-3 tracking-wide flex items-center gap-2">
                ⚪ Finished ({finishedRooms.length})
              </div>
              {finishedRooms.map(room => (
                <RoomCard
                  key={room.gameId}
                  room={room}
                />
              ))}
            </div>
          )}
          {/* No rooms */}
          {rooms.length === 0 && (
            <div className="p-6 bg-green-900/10 border border-green-400/30 rounded-xl text-center">
              <div className="text-base text-green-400 font-semibold mb-2">🟢 No Active Games</div>
              <div className="text-sm text-yellow-200">Create a room to start playing!</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Room card component for the room browser */
function RoomCard({ room, onJoin, onSpectate }: { room: RoomInfo; onJoin?: (gameId: string) => void; onSpectate?: (gameId: string) => void }) {
    const canJoin = !room.started && room.status !== 'finished' && room.playerCount < room.maxPlayers;
    const canSpectate = room.spectatorCount < room.maxSpectators;
    return (
      <div className="bg-black/60 border border-yellow-900 rounded-xl shadow-lg p-4 mb-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-yellow-300 font-bold text-lg">Room {room.gameId.slice(0, 6)}</span>
            <span className="text-yellow-200 text-xs">({room.playerCount}/{room.maxPlayers} players)</span>
            {room.gameMode === 'teams' && <span className="text-blue-300 text-xs font-semibold">Teams</span>}
          </div>
          <div className="flex gap-2">
            {onJoin && canJoin && (
              <LobbyButton
                label="⚔️ Join"
                onClick={() => onJoin(room.gameId)}
              />
            )}
            {onSpectate && canSpectate && (
              <LobbyButton
                label="👁 Spectate"
                onClick={() => onSpectate(room.gameId)}
                accent
              />
            )}
          </div>
        </div>
        {room.players && room.players.length > 0 && (
          <div className="flex gap-2 mt-1">
            {room.players.map((p) => (
              <span key={p.id} className="text-xs bg-yellow-900/40 text-yellow-200 px-2 py-0.5 rounded">
                {p.name} ({p.classType})
              </span>
            ))}
          </div>
        )}
      </div>
    );
}

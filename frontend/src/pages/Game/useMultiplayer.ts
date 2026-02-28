/**
 * useMultiplayer.ts — Custom hook for multiplayer REST-based game sessions.
 *
 * Connects to the backend game service via the gateway.
 * Uses REST polling to sync game state between players.
 * 
 * Flow:
 *   1. Host creates a game → gets gameId
 *   2. Players join with gameId + name + class
 *   3. All players poll game state at regular intervals
 *   4. Active player sends actions via POST
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { buildUrl } from '../../lib/api';
import type { CharacterClass } from './types';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

export interface MultiplayerState {
  /** Connection status */
  status: 'idle' | 'connecting' | 'joined' | 'playing' | 'error' | 'disconnected';
  /** The game/room ID */
  gameId: string | null;
  /** This player's server-assigned numeric ID */
  playerId: number | null;
  /** Spectator-only ID (non-null when spectating) */
  spectatorId: number | null;
  /** Latest game state from server */
  serverState: any | null;
  /** Error message if any */
  error: string | null;
  /** List of players currently in the lobby */
  lobbyPlayers: Array<{ id: number; name: string; classType: string; team?: string }>;
}

export interface MultiplayerActions {
  /** Create a new game room and auto-join */
  createGame: (name: string, classType: CharacterClass, gameMode?: 'ffa' | 'teams') => Promise<string | null>;
  /** Join an existing game */
  joinGame: (gameId: string, name: string, classType: CharacterClass) => Promise<boolean>;
  /** Start the game (host only) — returns raw response data or null */
  startGame: () => Promise<any>;
  /** Send a game action */
  sendAction: (action: { type: string; [key: string]: any }) => Promise<any>;
  /** Set game mode (host only) */
  setGameMode: (mode: 'ffa' | 'teams') => Promise<void>;
  /** Update this player's class before the game starts */
  updatePlayerClass: (classType: string) => Promise<boolean>;
  /** Join as spectator */
  joinSpectator: (name: string, classType: CharacterClass) => Promise<boolean>;
  /** Poll the game state */
  pollState: () => Promise<any>;
  /** Start polling at regular intervals */
  startPolling: () => void;
  /** Stop polling */
  stopPolling: () => void;
  /** Disconnect from the game */
  disconnect: () => void;
}

const POLL_INTERVAL_MS = 200;

/**
 * TEMP(no-auth): Generate a stable anonymous user ID per browser tab.
 * This is sent as X-User-Id header until the real auth system is integrated.
 * TODO(auth): Remove this and use the real auth token/userId instead.
 */
const TEMP_USER_ID = `anon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useMultiplayer(): [MultiplayerState, MultiplayerActions] {
  const [state, setState] = useState<MultiplayerState>({
    status: 'idle',
    gameId: null,
    playerId: null,
    spectatorId: null,
    serverState: null,
    error: null,
    lobbyPlayers: [],
  });

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  /* Monotonic version counter — incremented by sendAction/startGame.
   * Polling skips updates if an action response arrived since the poll was sent. */
  const stateVersionRef = useRef(0);

  /* Internal helper: start polling (defined early, used by create/join) */
  const doStartPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      const versionAtSend = stateVersionRef.current;
      fetch(buildUrl('/api/game/state'))
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          /* Skip if a fresher action response arrived while we were fetching */
          if (stateVersionRef.current !== versionAtSend) return;
          setState((s) => ({
            ...s,
            serverState: data,
            /* Promote to 'playing' once the server reports the game has started */
            status: data.started && s.status === 'joined' ? 'playing' : s.status,
            lobbyPlayers: data.players?.map((p: any) => ({
              id: p.id,
              name: p.name,
              classType: p.classType ?? p.class ?? 'fighter',
              team: p.teamId || undefined,
            })) ?? s.lobbyPlayers,
          }));
        })
        .catch(() => {});
    }, POLL_INTERVAL_MS);
  }, []);

  /* ── Cleanup on unmount ── */
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  /* ── Leave/abandon game when the user closes/navigates away from the page ── */
  useEffect(() => {
    const handleBeforeUnload = () => {
      const cur = stateRef.current;
      if (cur.spectatorId != null) {
        const url = buildUrl('/api/game/spectate/leave');
        const body = JSON.stringify({ spectatorId: cur.spectatorId });
        navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      } else if (cur.playerId != null) {
        /* Use /leave for lobby (clean removal) or /abandon for active game */
        const isPlaying = cur.status === 'playing';
        const url = buildUrl(isPlaying ? '/api/game/abandon' : '/api/game/leave');
        const body = JSON.stringify({ playerId: cur.playerId });
        navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  /* ── Create game and auto-join ── */
  const createGame = useCallback(async (name: string, classType: CharacterClass, gameMode?: 'ffa' | 'teams'): Promise<string | null> => {
    setState((s) => ({ ...s, status: 'connecting', error: null }));
    try {
      const res = await fetch(buildUrl('/api/game/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mapSize: 20, gameMode: gameMode ?? 'ffa' }),
      });
      if (!res.ok) throw new Error(`Create game failed: ${res.status}`);
      const data = await res.json();
      const gameId = data.gameId ?? data.id ?? 'default';
      setState((s) => ({ ...s, gameId, status: 'idle' }));

      /* Auto-join the room we just created */
      const joined = await joinGame(gameId, name, classType);
      if (!joined) throw new Error('Auto-join after create failed');

      /* Start polling so we see new players join */
      doStartPolling();

      return gameId;
    } catch (err: any) {
      setState((s) => ({ ...s, status: 'error', error: err.message }));
      return null;
    }
  }, []);

  /* ── Join game ── */
  const joinGame = useCallback(async (
    gameId: string,
    name: string,
    classType: CharacterClass,
  ): Promise<boolean> => {
    setState((s) => ({ ...s, status: 'connecting', error: null, gameId }));
    try {
      const res = await fetch(buildUrl('/api/game/join'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': TEMP_USER_ID, // TEMP(no-auth): Remove when auth is integrated
        },
        body: JSON.stringify({ name, classType }),
      });
      if (!res.ok) throw new Error(`Join failed: ${res.status}`);
      const data = await res.json();
      const playerId = data.playerId ?? data.player?.id ?? null;
      setState((s) => ({
        ...s,
        status: 'joined',
        playerId: typeof playerId === 'number' ? playerId : Number(playerId),
        serverState: data.gameState ?? null,
        lobbyPlayers: data.gameState?.players?.map((p: any) => ({
          id: p.id,
          name: p.name,
          classType: p.classType ?? p.class ?? 'fighter',
          team: p.teamId || undefined,
        })) ?? [],
      }));

      /* Start polling so lobby stays updated */
      doStartPolling();

      return true;
    } catch (err: any) {
      setState((s) => ({ ...s, status: 'error', error: err.message }));
      return false;
    }
  }, []);

  /* ── Start game — returns the full server response so host can read initiativeRolls ── */
  const startGame = useCallback(async (): Promise<any> => {
    try {
      const res = await fetch(buildUrl('/api/game/start'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error(`Start failed: ${res.status}`);
      const data = await res.json();
      if (data.success && data.gameState) {
        stateVersionRef.current++;
        setState((s) => ({ ...s, serverState: data.gameState, status: 'playing' }));
      }
      return data.success ? data : null;
    } catch (err: any) {
      setState((s) => ({ ...s, error: err.message }));
      return null;
    }
  }, []);

  /* ── Send action ── */
  const sendAction = useCallback(async (action: { type: string; [key: string]: any }) => {
    const cur = stateRef.current;
    if (cur.playerId == null) return null;
    try {
      const res = await fetch(buildUrl('/api/game/action'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': TEMP_USER_ID, // TEMP(no-auth): Remove when auth is integrated
        },
        body: JSON.stringify({ playerId: cur.playerId, action }),
      });
      if (!res.ok) throw new Error(`Action failed: ${res.status}`);
      const data = await res.json();
      if (data.gameState) {
        stateVersionRef.current++;
        setState((s) => ({ ...s, serverState: data.gameState, status: 'playing' }));
      }
      return data;
    } catch (err: any) {
      setState((s) => ({ ...s, error: err.message }));
      return null;
    }
  }, []);

  /* ── Poll state ── */
  const pollState = useCallback(async () => {
    try {
      const res = await fetch(buildUrl('/api/game/state'));
      if (!res.ok) throw new Error(`Poll failed: ${res.status}`);
      const data = await res.json();
      setState((s) => ({
        ...s,
        serverState: data,
        status: s.status === 'joined' || s.status === 'playing' ? 'playing' : s.status,
        lobbyPlayers: data.players?.map((p: any) => ({
          id: p.id,
          name: p.name,
          classType: p.classType ?? p.class ?? 'fighter',
          team: p.teamId || undefined,
        })) ?? s.lobbyPlayers,
      }));
      return data;
    } catch (err: any) {
      /* Don't spam errors during polling */
      return null;
    }
  }, []);

  /* ── Polling control ── */
  const startPolling = useCallback(() => {
    doStartPolling();
  }, [doStartPolling]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  /* ── Join as spectator ── */
  const joinSpectator = useCallback(async (name: string, classType: CharacterClass): Promise<boolean> => {
    try {
      const res = await fetch(buildUrl('/api/game/spectate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, classType }),
      });
      if (!res.ok) throw new Error(`Spectate failed: ${res.status}`);
      const data = await res.json();
      setState((s) => ({
        ...s,
        spectatorId: data.spectatorId,
        serverState: data.gameState ?? s.serverState,
        status: 'joined',
        lobbyPlayers: data.gameState?.players?.map((p: any) => ({
          id: p.id,
          name: p.name,
          classType: p.classType ?? p.class ?? 'fighter',
          team: p.teamId || undefined,
        })) ?? s.lobbyPlayers,
      }));
      doStartPolling();
      return true;
    } catch {
      return false;
    }
  }, [doStartPolling]);

  /* ── Disconnect ── */
  const disconnect = useCallback(() => {
    const cur = stateRef.current;
    if (cur.spectatorId != null) {
      fetch(buildUrl('/api/game/spectate/leave'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spectatorId: cur.spectatorId }),
      }).catch(() => {});
    } else if (cur.playerId != null) {
      /* Use /leave for lobby (clean removal) or /abandon for active game */
      const isPlaying = cur.status === 'playing';
      const endpoint = isPlaying ? '/api/game/abandon' : '/api/game/leave';
      fetch(buildUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: cur.playerId }),
      }).catch(() => {});
    }
    stopPolling();
    setState({
      status: 'disconnected',
      gameId: null,
      playerId: null,
      spectatorId: null,
      serverState: null,
      error: null,
      lobbyPlayers: [],
    });
  }, [stopPolling]);

  /* ── Set game mode (host only) ── */
  const setGameMode = useCallback(async (mode: 'ffa' | 'teams') => {
    try {
      await fetch(buildUrl('/api/game/setMode'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameMode: mode }),
      });
    } catch { /* ignore */ }
  }, []);

  /* ── Update player class (before game starts) ── */
  const updatePlayerClass = useCallback(async (classType: string): Promise<boolean> => {
    const cur = stateRef.current;
    if (cur.playerId == null) return false;
    try {
      const res = await fetch(buildUrl('/api/game/updateClass'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: cur.playerId, classType }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.gameState) {
        setState((s) => ({
          ...s,
          serverState: data.gameState,
          lobbyPlayers: data.gameState.players?.map((p: any) => ({
            id: p.id, name: p.name,
            classType: p.classType ?? p.class ?? 'fighter',
          })) ?? s.lobbyPlayers,
        }));
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  return [state, { createGame, joinGame, startGame, sendAction, setGameMode, updatePlayerClass, joinSpectator, pollState, startPolling, stopPolling, disconnect }];
}

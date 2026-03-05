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
  /** This player's server-assigned string ID (e.g. 'anon-1234-abcd') */
  playerId: string | null;
  /** Spectator-only ID (non-null when spectating) */
  spectatorId: string | null;
  /** Latest game state from server */
  serverState: any | null;
  /** Error message if any */
  error: string | null;
  /** List of players currently in the lobby */
  lobbyPlayers: Array<{ id: string; name: string; classType: string; team?: string }>;
}

export interface MultiplayerActions {
  /** Create a new game room and auto-join */
  createGame: (name: string, classType: CharacterClass, gameMode?: 'ffa' | 'teams', characterId?: string) => Promise<string | null>;
  /** Create a local (single-player) game with AI enemies via backend */
  createLocalGame: (name: string, classType: CharacterClass, enemyCount?: number, characterId?: string) => Promise<{ gameId: string; state: any; initiative: any[] } | null>;
  /** Join an existing game */
  joinGame: (gameId: string, name: string, classType: CharacterClass, characterId?: string) => Promise<boolean>;
  /** Start the game (host only) — returns raw response data or null */
  startGame: () => Promise<any>;
  /** Send a game action */
  sendAction: (action: { type: string; [key: string]: any }) => Promise<any>;
  /** Set game mode (host only) */
  setGameMode: (mode: 'ffa' | 'teams') => Promise<void>;
  /** Update this player's class before the game starts */
  updatePlayerClass: (classType: string, characterId?: string) => Promise<boolean>;
  /** Join as spectator */
  joinSpectator: (gameId: string, name: string, classType: CharacterClass) => Promise<boolean>;
  /** Poll the game state */
  pollState: () => Promise<any>;
  /** Start polling at regular intervals */
  startPolling: () => void;
  /** Stop polling */
  stopPolling: () => void;
  /** Disconnect from the game */
  disconnect: () => void;
}

const POLL_INTERVAL_MS = 500;

/**
 * Fallback anonymous user ID per browser tab.
 * Used only when no authenticated userId is provided.
 */
const FALLBACK_USER_ID = `anon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useMultiplayer(authenticatedUserId?: string): [MultiplayerState, MultiplayerActions] {
  const userIdRef = useRef(authenticatedUserId || FALLBACK_USER_ID);
  userIdRef.current = authenticatedUserId || FALLBACK_USER_ID;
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

  const getGamePath = useCallback((suffix: string, explicitGameId?: string | null): string | null => {
    const gameId = explicitGameId ?? stateRef.current.gameId;
    if (!gameId) return null;
    return `/api/game/${encodeURIComponent(gameId)}${suffix}`;
  }, []);

  /* Internal helper: start polling (defined early, used by create/join) */
  const doStartPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      const statePath = getGamePath('/state');
      if (!statePath) return;
      const versionAtSend = stateVersionRef.current;
      fetch(buildUrl(statePath))
        .then((r) => {
          if (r.ok) return r.json();
          /* Game was deleted / not found — stop polling to avoid 404 spam */
          if (r.status === 404) {
            if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
            setState((s) => ({ ...s, status: 'disconnected' }));
          }
          return null;
        })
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
  }, [getGamePath]);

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
      const encodedGameId = cur.gameId ? encodeURIComponent(cur.gameId) : null;
      if (cur.spectatorId != null) {
        if (!encodedGameId) return;
        const url = buildUrl(`/api/game/${encodedGameId}/spectate/leave`);
        fetch(url, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', 'X-User-Id': userIdRef.current },
          body: JSON.stringify({ spectatorId: cur.spectatorId }),
        }).catch(() => {});
      } else if (cur.playerId != null) {
        if (!encodedGameId) return;
        /* Use /leave for lobby (clean removal) or /abandon for active game */
        const isPlaying = cur.status === 'playing';
        const endpoint = isPlaying ? 'abandon' : 'leave';
        const url = buildUrl(`/api/game/${encodedGameId}/${endpoint}`);
        fetch(url, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', 'X-User-Id': userIdRef.current },
          body: JSON.stringify({ playerId: cur.playerId }),
        }).catch(() => {});
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  /* ── Create game and auto-join ── */
  const createGame = useCallback(async (name: string, classType: CharacterClass, gameMode?: 'ffa' | 'teams', characterId?: string): Promise<string | null> => {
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
      const joined = await joinGame(gameId, name, classType, characterId);
      if (!joined) throw new Error('Auto-join after create failed');

      /* Start polling so we see new players join */
      doStartPolling();

      return gameId;
    } catch (err: any) {
      setState((s) => ({ ...s, status: 'error', error: err.message }));
      return null;
    }
  }, [doStartPolling]);

  /* ── Create local game (single-player with AI via backend) ── */
  const createLocalGame = useCallback(async (
    name: string,
    classType: CharacterClass,
    enemyCount: number = 3,
    characterId?: string,
  ): Promise<{ gameId: string; state: any; initiative: any[] } | null> => {
    setState((s) => ({ ...s, status: 'connecting', error: null }));
    try {
      const res = await fetch(buildUrl('/api/game/create-local'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userIdRef.current,
        },
        body: JSON.stringify({ name, classType, characterId, enemyCount }),
      });
      if (!res.ok) throw new Error(`Create local game failed: ${res.status}`);
      const data = await res.json();
      if (data.success === false) throw new Error(data.message ?? 'Create local game failed');
      const gameId = data.gameId ?? 'default';
      const payloadState = data.state ?? null;
      setState((s) => ({
        ...s,
        gameId,
        playerId: userIdRef.current,
        status: 'playing',
        serverState: payloadState,
        lobbyPlayers: [],
      }));

      /* Start polling */
      doStartPolling();

      return { gameId, state: payloadState, initiative: data.initiative ?? [] };
    } catch (err: any) {
      setState((s) => ({ ...s, status: 'error', error: err.message }));
      return null;
    }
  }, [doStartPolling]);

  /* ── Join game ── */
  const joinGame = useCallback(async (
    gameId: string,
    name: string,
    classType: CharacterClass,
    characterId?: string,
  ): Promise<boolean> => {
    setState((s) => ({ ...s, status: 'connecting', error: null, gameId }));
    try {
      const joinPath = getGamePath('/join', gameId);
      if (!joinPath) throw new Error('Missing game ID');
      const res = await fetch(buildUrl(joinPath), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userIdRef.current,
        },
        body: JSON.stringify({ name, classType, characterId }),
      });
      if (!res.ok) throw new Error(`Join failed: ${res.status}`);
      const data = await res.json();
      if (data.success === false) throw new Error(data.message ?? 'Join failed');
      const payloadState = data.gameState ?? data.state ?? null;
      const playerId = data.playerId ?? data.player?.id ?? null;
      setState((s) => ({
        ...s,
        status: 'joined',
        playerId: playerId != null ? String(playerId) : null,
        serverState: payloadState,
        lobbyPlayers: payloadState?.players?.map((p: any) => ({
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
  }, [doStartPolling, getGamePath]);

  /* ── Start game — returns the full server response so host can read initiativeRolls ── */
  const startGame = useCallback(async (): Promise<any> => {
    try {
      const startPath = getGamePath('/start');
      if (!startPath) throw new Error('Missing game ID');
      const res = await fetch(buildUrl(startPath), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error(`Start failed: ${res.status}`);
      const data = await res.json();
      if (data.success === false) throw new Error(data.message ?? 'Start failed');
      const payloadState = data.gameState ?? data.state ?? null;
      if (data.success && payloadState) {
        stateVersionRef.current++;
        setState((s) => ({ ...s, serverState: payloadState, status: 'playing' }));
      }
      return data.success ? data : null;
    } catch (err: any) {
      setState((s) => ({ ...s, error: err.message }));
      return null;
    }
  }, [getGamePath]);

  /* ── Send action ── */
  const sendAction = useCallback(async (action: { type: string; [key: string]: any }) => {
    const cur = stateRef.current;
    if (cur.playerId == null) return null;
    try {
      const actionPath = getGamePath('/action');
      if (!actionPath) throw new Error('Missing game ID');
      const res = await fetch(buildUrl(actionPath), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userIdRef.current,
        },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error(`Action failed: ${res.status}`);
      const data = await res.json();
      const payloadState = data.gameState ?? data.state ?? null;
      if (payloadState) {
        stateVersionRef.current++;
        setState((s) => ({ ...s, serverState: payloadState, status: 'playing' }));
      }
      return data;
    } catch (err: any) {
      setState((s) => ({ ...s, error: err.message }));
      return null;
    }
  }, [getGamePath]);

  /* ── Poll state ── */
  const pollState = useCallback(async () => {
    try {
      const statePath = getGamePath('/state');
      if (!statePath) return null;
      const res = await fetch(buildUrl(statePath));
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
  }, [getGamePath]);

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
  const joinSpectator = useCallback(async (gameId: string, name: string, classType: CharacterClass): Promise<boolean> => {
    try {
      const spectatePath = getGamePath('/spectate', gameId);
      if (!spectatePath) return false;
      const res = await fetch(buildUrl(spectatePath), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userIdRef.current,
        },
        body: JSON.stringify({ name, classType }),
      });
      if (!res.ok) throw new Error(`Spectate failed: ${res.status}`);
      const data = await res.json();
      if (data.success === false) throw new Error(data.message ?? 'Spectate failed');
      const payloadState = data.gameState ?? data.state ?? null;
      setState((s) => ({
        ...s,
        gameId, // IMPORTANT: Store the gameId so polling works
        spectatorId: data.spectatorId != null ? String(data.spectatorId) : null,
        serverState: payloadState ?? s.serverState,
        status: 'joined',
        lobbyPlayers: payloadState?.players?.map((p: any) => ({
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
  }, [doStartPolling, getGamePath]);

  /* ── Disconnect ── */
  const disconnect = useCallback(() => {
    const cur = stateRef.current;
    /* Skip server calls if the game is already gone (404 received during polling).
     * This prevents console 404 noise when the client disconnects after the game
     * was deleted server-side. */
    const gameGone = cur.status === 'disconnected' || !cur.gameId;
    if (!gameGone) {
      if (cur.spectatorId != null) {
        const leaveSpectatorPath = getGamePath('/spectate/leave');
        if (leaveSpectatorPath) {
          fetch(buildUrl(leaveSpectatorPath), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-User-Id': userIdRef.current,
            },
          }).catch(() => {});
        }
      } else if (cur.playerId != null) {
        /* Use /leave for lobby (clean removal) or /abandon for active game */
        const isPlaying = cur.status === 'playing';
        const endpoint = isPlaying ? '/abandon' : '/leave';
        const leavePath = getGamePath(endpoint);
        if (leavePath) {
          fetch(buildUrl(leavePath), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-User-Id': userIdRef.current,
            },
          }).catch(() => {});
        }
      }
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
  }, [stopPolling, getGamePath]);

  /* ── Set game mode (host only) ── */
  const setGameMode = useCallback(async (mode: 'ffa' | 'teams') => {
    try {
      const setModePath = getGamePath('/setMode');
      if (!setModePath) return;
      await fetch(buildUrl(setModePath), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameMode: mode }),
      });
    } catch { /* ignore */ }
  }, [getGamePath]);

  /* ── Update player class (before game starts) ── */
  const updatePlayerClass = useCallback(async (classType: string, characterId?: string): Promise<boolean> => {
    const cur = stateRef.current;
    if (cur.playerId == null) return false;
    try {
      const updateClassPath = getGamePath('/updateClass');
      if (!updateClassPath) return false;
      const res = await fetch(buildUrl(updateClassPath), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userIdRef.current,
        },
        body: JSON.stringify({ classType, characterId }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      const payloadState = data.gameState ?? data.state ?? null;
      if (payloadState) {
        setState((s) => ({
          ...s,
          serverState: payloadState,
          lobbyPlayers: payloadState.players?.map((p: any) => ({
            id: p.id, name: p.name,
            classType: p.classType ?? p.class ?? 'fighter',
          })) ?? s.lobbyPlayers,
        }));
      }
      return true;
    } catch {
      return false;
    }
  }, [getGamePath]);

  return [state, { createGame, createLocalGame, joinGame, startGame, sendAction, setGameMode, updatePlayerClass, joinSpectator, pollState, startPolling, stopPolling, disconnect }];
}

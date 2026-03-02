/**
 * useGameChat.ts — Independent game chat hook that polls the game_chat micro-service.
 *
 * Lifecycle:
 *   active=true  → start polling /api/game_chat/messages every 1 s
 *   active=false → stop polling, clear local messages, reset cursor
 *
 * The hook is used by Game.tsx and shared across Lobby + Playing phases.
 * Now supports per-room chat via the `roomId` parameter.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { buildUrl } from '../../lib/api';

export interface GameChatMessage {
  id: number;
  sender: string;
  text: string;
  timestamp: number;
}

const POLL_MS = 1000;

export function useGameChat(active: boolean, playerName: string, roomId?: string | null) {
  const [messages, setMessages] = useState<GameChatMessage[]>([]);
  const lastIdRef = useRef(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const roomParam = roomId ? `&room=${encodeURIComponent(roomId)}` : '';
  const roomQuery = roomId ? `?room=${encodeURIComponent(roomId)}` : '';

  /* ── Polling ── */
  const startPolling = useCallback(() => {
    if (pollRef.current) return;

    /* Immediate first fetch (all messages) */
    (async () => {
      try {
        const res = await fetch(buildUrl(`/api/game_chat/messages${roomQuery}`));
        if (!res.ok) return;
        const data = await res.json();
        const msgs: GameChatMessage[] = data.messages ?? [];
        if (msgs.length > 0) {
          setMessages(msgs);
          lastIdRef.current = msgs[msgs.length - 1].id;
        }
      } catch { /* ignore */ }
    })();

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(buildUrl(`/api/game_chat/messages?since=${lastIdRef.current}${roomParam}`));
        if (!res.ok) return;
        const data = await res.json();
        const newMsgs: GameChatMessage[] = data.messages ?? [];
        if (newMsgs.length > 0) {
          setMessages((prev) => [...prev, ...newMsgs]);
          lastIdRef.current = newMsgs[newMsgs.length - 1].id;
        }
      } catch { /* ignore */ }
    }, POLL_MS);
  }, [roomQuery, roomParam]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  /* ── Send ── */
  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      fetch(buildUrl('/api/game_chat/messages'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: playerName, text: text.trim(), room: roomId || undefined }),
      }).catch(() => {});
    },
    [playerName, roomId],
  );

  /* ── Toggle on active flag ── */
  useEffect(() => {
    if (active) {
      startPolling();
    } else {
      stopPolling();
      setMessages([]);
      lastIdRef.current = 0;
    }
    return stopPolling;
  }, [active, startPolling, stopPolling]);

  return { messages, sendMessage };
}

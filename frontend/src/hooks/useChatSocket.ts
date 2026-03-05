// frontend/src/hooks/useChatSocket.ts
//
// Custom hook for the Chat WebSocket connection.
// Connects to the /chat namespace on the chat service.
// Handles real-time message delivery, read receipts, and typing indicators.

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import type { ChatMessage } from "../lib/chatApi";

const CHAT_SOCKET_URL = (() => {
  const envUrl = (import.meta as any).env?.VITE_CHAT_SOCKET_URL as string;
  if (envUrl) return envUrl;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
})();

export interface ChatSocketEvents {
  onMessage?: (message: ChatMessage) => void;
  onRead?: (data: { readBy: string; count: number }) => void;
  onTyping?: (data: { userId: string }) => void;
  onStopTyping?: (data: { userId: string }) => void;
  onError?: (data: { message: string }) => void;
}

export function useChatSocket(userId: string | null, events?: ChatSocketEvents) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  // Store events in ref to avoid re-subscribing on every render
  const eventsRef = useRef(events);
  eventsRef.current = events;

  useEffect(() => {
    if (!userId || !CHAT_SOCKET_URL) return;

    // Delay with setTimeout(0) so React StrictMode's immediate cleanup can
    // cancel this before the socket is created, avoiding a phantom
    // connect→disconnect that produces "connection interrupted" errors in
    // the browser console during development.
    let cancelled = false;

    const timer = setTimeout(() => {
      if (cancelled) return;

      const socket = io(`${CHAT_SOCKET_URL}/chat`, {
        path: "/chat/socket.io/",
        transports: ["websocket"],
        autoConnect: true,
      });

      socketRef.current = socket;

      socket.on("connect", () => {
        setConnected(true);
        socket.emit("chat:join", { userId });
      });

      socket.on("disconnect", () => {
        setConnected(false);
      });

      socket.on("chat:message", (msg: ChatMessage) => {
        eventsRef.current?.onMessage?.(msg);
      });

      socket.on("chat:read", (data: { readBy: string; count: number }) => {
        eventsRef.current?.onRead?.(data);
      });

      socket.on("chat:typing", (data: { userId: string }) => {
        eventsRef.current?.onTyping?.(data);
      });

      socket.on("chat:stopTyping", (data: { userId: string }) => {
        eventsRef.current?.onStopTyping?.(data);
      });

      socket.on("chat:error", (data: { message: string }) => {
        console.error("[chat:error]", data.message);
        eventsRef.current?.onError?.(data);
      });
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
    };
  }, [userId]);

  const sendMessage = useCallback(
    (receiverId: string, content: string) => {
      socketRef.current?.emit("chat:send", { receiverId, content });
    },
    [],
  );

  const markRead = useCallback(
    (otherUserId: string) => {
      socketRef.current?.emit("chat:markRead", { otherUserId });
    },
    [],
  );

  const sendTyping = useCallback(
    (receiverId: string) => {
      socketRef.current?.emit("chat:typing", { receiverId });
    },
    [],
  );

  const stopTyping = useCallback(
    (receiverId: string) => {
      socketRef.current?.emit("chat:stopTyping", { receiverId });
    },
    [],
  );

  return {
    connected,
    sendMessage,
    markRead,
    sendTyping,
    stopTyping,
  };
}

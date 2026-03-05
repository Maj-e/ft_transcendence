// frontend/src/components/Chat/ChatWidget.tsx
//
// Floating chat widget — toggle button + panel with conversation list / messages.
// Completely independent from the game chat.
// 100% Tailwind — no external CSS file.

import { useState, useEffect, useRef, useCallback } from "react";
import { useChatSocket } from "../../hooks/useChatSocket";
import {
  getConversations,
  getMessages,
  getUnreadCount,
  markAsRead,
  sendMessage as apiSendMessage,
  type ChatMessage,
  type ConversationPreview,
} from "../../lib/chatApi";
import { apiFetch } from "../../lib/api";

// ── Helpers ────────────────────────────────────────────────────────────────

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return d.toLocaleDateString();
}

function formatMsgTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitial(name: string): string {
  return (name || "?").charAt(0).toUpperCase();
}

// ── Icons ──────────────────────────────────────────────────────────────────

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white">
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z" />
    <path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const SendIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

const EmptyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-3 h-12 w-12 opacity-50">
    <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

// ── Props ──────────────────────────────────────────────────────────────────

interface ChatWidgetProps {
  currentUserId: string | null;
  /** Optional map of userId → display name */
  userNames?: Record<string, string>;
}

// ── Component ──────────────────────────────────────────────────────────────

export default function ChatWidget({ currentUserId, userNames = {} }: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"list" | "conversation">("list");
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);
  const [activeConv, setActiveConv] = useState<string | null>(null); // otherUserId
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [totalUnread, setTotalUnread] = useState(0);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Username resolution cache ──────────────────────────────────────────
  const [resolvedNames, setResolvedNames] = useState<Record<string, string>>({});

  const getName = (uid: string) => {
    if (userNames[uid]) return userNames[uid];
    if (resolvedNames[uid]) return resolvedNames[uid];
    return uid.slice(0, 8);
  };

  // Resolve a single user's display name from the users service
  const resolveUserName = useCallback(async (uid: string) => {
    if (userNames[uid] || resolvedNames[uid]) return;
    try {
      const res = await apiFetch(`/api/users/${uid}/public-profile`);
      if (res.ok) {
        const data = await res.json();
        const name = data.login || data.profileData?.displayName || uid.slice(0, 8);
        setResolvedNames((prev) => ({ ...prev, [uid]: name }));
      }
    } catch {
      // ignore — will keep showing truncated ID
    }
  }, [userNames, resolvedNames]);

  // ── WebSocket ────────────────────────────────────────────────────────────

  const { connected, sendMessage: wsSend, markRead, sendTyping, stopTyping } =
    useChatSocket(currentUserId, {
      onMessage: useCallback(
        (msg: ChatMessage) => {
          // If we're viewing this conversation, add the message
          if (
            activeConv &&
            (msg.senderId === activeConv ||
              (msg.senderId === currentUserId && activeConv))
          ) {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, msg];
            });
          }

          // Update conversations list
          refreshConversations();

          // Update unread count
          if (msg.senderId !== currentUserId) {
            if (!activeConv || msg.senderId !== activeConv) {
              setTotalUnread((prev) => prev + 1);
            }
          }
        },
        [activeConv, currentUserId],
      ),
      onRead: useCallback(() => {
        // Refresh to update read status
        refreshConversations();
      }, []),
      onTyping: useCallback((data: { userId: string }) => {
        setTypingUsers((prev) => new Set(prev).add(data.userId));
        // Auto-clear after 3s
        setTimeout(() => {
          setTypingUsers((prev) => {
            const next = new Set(prev);
            next.delete(data.userId);
            return next;
          });
        }, 3000);
      }, []),
      onStopTyping: useCallback((data: { userId: string }) => {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(data.userId);
          return next;
        });
      }, []),
    });

  // ── Data fetching ────────────────────────────────────────────────────────

  const refreshConversations = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const convs = await getConversations(currentUserId);
      setConversations(convs);
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
    }
  }, [currentUserId]);

  const refreshUnread = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const count = await getUnreadCount(currentUserId);
      setTotalUnread(count);
    } catch {
      // ignore
    }
  }, [currentUserId]);

  // Initial load & periodic refresh
  useEffect(() => {
    if (!currentUserId) return;
    refreshConversations();
    refreshUnread();
    const interval = setInterval(() => {
      refreshUnread();
    }, 30000); // refresh unread every 30s
    return () => clearInterval(interval);
  }, [currentUserId, refreshConversations, refreshUnread]);

  // Resolve usernames for all conversation partners
  useEffect(() => {
    for (const conv of conversations) {
      resolveUserName(conv.otherUserId);
    }
  }, [conversations, resolveUserName]);

  // Refresh conversations when panel opens
  useEffect(() => {
    if (open && currentUserId) {
      refreshConversations();
    }
  }, [open, currentUserId, refreshConversations]);

  // ── Open conversation ────────────────────────────────────────────────────

  const openConversation = useCallback(
    async (otherUserId: string) => {
      if (!currentUserId) return;
      setActiveConv(otherUserId);
      setView("conversation");
      setMessages([]);

      // Resolve display name for this user
      resolveUserName(otherUserId);

      try {
        const data = await getMessages(currentUserId, otherUserId, 50, 0);
        setMessages(data.messages);

        // Mark as read
        await markAsRead(currentUserId, otherUserId);
        markRead(otherUserId);
        refreshUnread();
        refreshConversations();
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    },
    [currentUserId, markRead, refreshUnread, refreshConversations, resolveUserName],
  );

  // ── External trigger: listen for chat:open events ─────────────────────
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as { userId: string; userName?: string };
      if (!detail?.userId || detail.userId === currentUserId) return;
      setOpen(true);
      openConversation(detail.userId);
    };
    window.addEventListener("chat:open", handler);
    return () => window.removeEventListener("chat:open", handler);
  }, [currentUserId, openConversation]);

  // ── Send message ─────────────────────────────────────────────────────────

  const handleSend = useCallback(async () => {
    if (!input.trim() || !activeConv || !currentUserId) return;
    const content = input.trim();
    setInput("");
    if (activeConv) stopTyping(activeConv);

    if (connected) {
      // WebSocket is connected — gateway saves to DB and emits chat:message
      // back to both sender and receiver. The onMessage callback handles display.
      wsSend(activeConv, content);
    } else {
      // Fallback: send via REST when WebSocket is not connected
      try {
        const result = await apiSendMessage(currentUserId, activeConv, content);
        if (result?.message) {
          setMessages((prev) => {
            if (prev.some((m: ChatMessage) => m.id === result.message.id)) return prev;
            return [...prev, result.message];
          });
        }
        refreshConversations();
      } catch (err) {
        console.error("Failed to send message:", err);
      }
    }
  }, [input, activeConv, currentUserId, connected, wsSend, stopTyping, refreshConversations]);

  // ── Typing indicator ─────────────────────────────────────────────────────

  const handleInputChange = (value: string) => {
    setInput(value);
    if (activeConv && value.trim()) {
      sendTyping(activeConv);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        if (activeConv) stopTyping(activeConv);
      }, 2000);
    }
  };

  // ── Auto-scroll ──────────────────────────────────────────────────────────

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Don't render if not logged in ────────────────────────────────────────

  if (!currentUserId) return null;

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="fixed bottom-5 right-5 z-[10000] font-sans">
      {/* Toggle Button */}
      <button
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 shadow-[0_4px_20px_rgba(99,102,241,0.4)] transition-transform hover:scale-[1.08] hover:shadow-[0_6px_25px_rgba(99,102,241,0.5)]"
        onClick={() => setOpen(!open)}
      >
        {open ? <CloseIcon /> : <ChatIcon />}
        {!open && totalUnread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(239,68,68,0.4)]">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="fixed bottom-[90px] right-5 flex h-[520px] w-[380px] flex-col overflow-hidden rounded-2xl border border-indigo-500/20 bg-[rgba(15,15,25,0.95)] shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl max-[480px]:right-2.5 max-[480px]:bottom-20 max-[480px]:h-[calc(100vh-120px)] max-[480px]:w-[calc(100vw-20px)]">
          {/* Header */}
          <div className="flex min-h-[52px] items-center gap-2.5 border-b border-indigo-500/15 bg-indigo-500/10 px-4 py-3.5">
            {view === "conversation" && (
              <button
                className="flex items-center rounded-md border-none bg-transparent p-1 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200"
                onClick={() => {
                  setView("list");
                  setActiveConv(null);
                }}
              >
                <BackIcon />
              </button>
            )}
            <h3 className="m-0 flex-1 text-[15px] font-semibold text-slate-200">
              {view === "list" ? "Messages" : getName(activeConv || "")}
            </h3>
            <div
              className={`h-2 w-2 flex-shrink-0 rounded-full ${
                connected
                  ? "bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]"
                  : "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.5)]"
              }`}
              title={connected ? "Connected" : "Disconnected"}
            />
            <button
              className="flex items-center rounded-md border-none bg-transparent p-1 text-slate-400 transition-colors hover:text-slate-200"
              onClick={() => setOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>

          {/* Content */}
          {view === "list" ? (
            <div className="flex-1 overflow-y-auto p-2">
              {conversations.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center p-5 text-center text-slate-500">
                  <EmptyIcon />
                  <p className="m-0 text-sm">No conversations yet</p>
                  <p className="m-0 mt-1 text-xs text-slate-600">
                    Visit a friend&apos;s profile to start chatting
                  </p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 transition-colors hover:bg-indigo-500/[0.08]"
                    onClick={() => openConversation(conv.otherUserId)}
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-base font-semibold text-white">
                      {getInitial(getName(conv.otherUserId))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-200">
                        {getName(conv.otherUserId)}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {conv.lastMessage
                          ? conv.lastMessage.content
                          : "No messages yet"}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      {conv.lastMessage && (
                        <div className="text-[11px] text-slate-500">
                          {formatTime(conv.lastMessage.createdAt)}
                        </div>
                      )}
                      {conv.unreadCount > 0 && (
                        <div className="mt-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] bg-indigo-500 px-1 text-[11px] font-semibold text-white">
                          {conv.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`max-w-[80%] break-words rounded-xl px-3 py-2 text-[13px] leading-[1.4] ${
                      msg.senderId === currentUserId
                        ? "self-end rounded-br-sm bg-gradient-to-br from-indigo-500 to-violet-600 text-white"
                        : "self-start rounded-bl-sm bg-white/[0.06] text-slate-200"
                    }`}
                  >
                    {msg.content}
                    <div
                      className={`mt-1 text-[10px] ${
                        msg.senderId === currentUserId
                          ? "text-white/40"
                          : "text-slate-500"
                      }`}
                    >
                      {formatMsgTime(msg.createdAt)}
                    </div>
                  </div>
                ))}
                {activeConv && typingUsers.has(activeConv) && (
                  <div className="py-1 text-xs italic text-slate-400">
                    {getName(activeConv)} is typing...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-2 border-t border-indigo-500/15 p-3">
                <input
                  className="flex-1 rounded-full border border-indigo-500/20 bg-white/5 px-4 py-2 text-[13px] text-slate-200 outline-none transition-colors placeholder:text-slate-600 focus:border-indigo-500/50"
                  type="text"
                  placeholder="Type a message..."
                  value={input}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  maxLength={2000}
                />
                <button
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 transition-transform hover:scale-[1.08] disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={handleSend}
                  disabled={!input.trim()}
                >
                  <SendIcon />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

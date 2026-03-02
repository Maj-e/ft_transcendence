// frontend/src/components/Chat/ChatWidget.tsx
//
// Floating chat widget — toggle button + panel with conversation list / messages.
// Completely independent from the game chat.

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
import "./Chat.css";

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
  <svg viewBox="0 0 24 24">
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
  <svg viewBox="0 0 24 24">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

const EmptyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] chat-widget">
      {/* Toggle Button */}
      <button className="chat-toggle-btn" onClick={() => setOpen(!open)}>
        {open ? <CloseIcon /> : <ChatIcon />}
        {!open && totalUnread > 0 && (
          <span className="chat-unread-badge">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="chat-panel">
          {/* Header */}
          <div className="chat-panel-header">
            {view === "conversation" && (
              <button
                className="chat-back-btn"
                onClick={() => {
                  setView("list");
                  setActiveConv(null);
                }}
              >
                <BackIcon />
              </button>
            )}
            <h3>
              {view === "list"
                ? "Messages"
                : getName(activeConv || "")}
            </h3>
            <div
              className={`chat-connection-dot ${connected ? "connected" : "disconnected"}`}
              title={connected ? "Connected" : "Disconnected"}
            />
            <button className="chat-close-btn" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>

          {/* Content */}
          {view === "list" ? (
            <div className="chat-conversations">
              {conversations.length === 0 ? (
                <div className="chat-empty">
                  <EmptyIcon />
                  <p>No conversations yet</p>
                  <p style={{ fontSize: 12, marginTop: 4, color: "#475569" }}>
                    Visit a friend's profile to start chatting
                  </p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="chat-conv-item"
                    onClick={() => openConversation(conv.otherUserId)}
                  >
                    <div className="chat-conv-avatar">
                      {getInitial(getName(conv.otherUserId))}
                    </div>
                    <div className="chat-conv-info">
                      <div className="chat-conv-name">
                        {getName(conv.otherUserId)}
                      </div>
                      <div className="chat-conv-preview">
                        {conv.lastMessage
                          ? conv.lastMessage.content
                          : "No messages yet"}
                      </div>
                    </div>
                    <div className="chat-conv-meta">
                      {conv.lastMessage && (
                        <div className="chat-conv-time">
                          {formatTime(conv.lastMessage.createdAt)}
                        </div>
                      )}
                      {conv.unreadCount > 0 && (
                        <div className="chat-conv-unread">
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
              <div className="chat-messages">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`chat-msg ${msg.senderId === currentUserId ? "sent" : "received"}`}
                  >
                    {msg.content}
                    <div className="chat-msg-time">
                      {formatMsgTime(msg.createdAt)}
                    </div>
                  </div>
                ))}
                {activeConv && typingUsers.has(activeConv) && (
                  <div className="chat-typing-indicator">
                    {getName(activeConv)} is typing...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="chat-input-area">
                <input
                  className="chat-input"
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
                  className="chat-send-btn"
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

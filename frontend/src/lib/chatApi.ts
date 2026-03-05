// frontend/src/lib/chatApi.ts
//
// API helpers for the Chat service.
// All calls go through the API gateway → chat microservice.

import { apiFetch } from "./api";

// ── Types ────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface ConversationPreview {
  id: string;
  otherUserId: string;
  lastMessage: {
    id: string;
    senderId: string;
    content: string;
    createdAt: string;
    isRead: boolean;
  } | null;
  unreadCount: number;
  updatedAt: string;
}

// ── API Calls ────────────────────────────────────────────────────────────

/**
 * Get all conversations for the current user.
 */
export async function getConversations(
  userId: string,
): Promise<ConversationPreview[]> {
  const res = await apiFetch(`/api/chat/conversations/${userId}`);
  if (!res.ok) throw new Error("Failed to fetch conversations");
  const data = await res.json();
  return data.conversations ?? [];
}

/**
 * Get messages between two users with pagination.
 */
export async function getMessages(
  userId: string,
  otherUserId: string,
  limit = 50,
  offset = 0,
): Promise<{ messages: ChatMessage[]; total: number }> {
  const res = await apiFetch(
    `/api/chat/messages/${userId}/${otherUserId}?limit=${limit}&offset=${offset}`,
  );
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}

/**
 * Send a message to another user.
 */
export async function sendMessage(
  senderId: string,
  receiverId: string,
  content: string,
): Promise<{ success: boolean; message: ChatMessage }> {
  const res = await apiFetch("/api/chat/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ senderId, receiverId, content }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? "Failed to send message");
  }
  return res.json();
}

/**
 * Mark messages from otherUser as read.
 */
export async function markAsRead(
  userId: string,
  otherUserId: string,
): Promise<{ success: boolean; markedAsRead: number }> {
  const res = await apiFetch(
    `/api/chat/messages/${userId}/${otherUserId}/read`,
    { method: "PATCH" },
  );
  if (!res.ok) throw new Error("Failed to mark messages as read");
  return res.json();
}

/**
 * Get total unread message count.
 */
export async function getUnreadCount(userId: string): Promise<number> {
  const res = await apiFetch(`/api/chat/unread/${userId}`);
  if (!res.ok) return 0;
  const data = await res.json();
  return data.unreadCount ?? 0;
}

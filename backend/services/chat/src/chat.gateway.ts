// backend/services/chat/src/chat.gateway.ts
//
// CHAT WEBSOCKET GATEWAY — Real-time messaging via Socket.IO
//
// Events emitted to client:
//   - "chat:message"       → New message received
//   - "chat:read"          → Messages marked as read
//   - "chat:error"         → Error notification
//
// Events received from client:
//   - "chat:join"          → Join user's room (userId)
//   - "chat:send"          → Send a message { receiverId, content }
//   - "chat:markRead"      → Mark messages as read { otherUserId }
//   - "chat:typing"        → Typing indicator { receiverId }
//   - "chat:stopTyping"    → Stop typing indicator { receiverId }

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, Socket } from "socket.io";
import { ChatService } from "./chat.service";

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? "https://localhost:8443",
    credentials: true,
  },
  namespace: "/chat",
})
export class ChatGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  // Map socket.id → userId for quick lookups
  private readonly socketToUser = new Map<string, string>();
  // Map userId → Set<socket.id> (user can have multiple tabs)
  private readonly userToSockets = new Map<string, Set<string>>();

  constructor(private readonly chatService: ChatService) {}

  // ── Connection lifecycle ────────────────────────────────────────────────

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    const userId = this.socketToUser.get(client.id);
    if (userId) {
      this.socketToUser.delete(client.id);
      const sockets = this.userToSockets.get(userId);
      if (sockets) {
        sockets.delete(client.id);
        if (sockets.size === 0) {
          this.userToSockets.delete(userId);
        }
      }
      client.leave(`user:${userId}`);
      this.logger.log(`Client disconnected: ${client.id} (user: ${userId})`);
    } else {
      this.logger.log(`Client disconnected: ${client.id} (unauthenticated)`);
    }
  }

  // ── Join (authenticate) ─────────────────────────────────────────────────

  @SubscribeMessage("chat:join")
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    if (!data?.userId) {
      client.emit("chat:error", { message: "userId is required" });
      return;
    }

    // Register the socket for this user
    this.socketToUser.set(client.id, data.userId);
    if (!this.userToSockets.has(data.userId)) {
      this.userToSockets.set(data.userId, new Set());
    }
    this.userToSockets.get(data.userId)!.add(client.id);

    // Join a room named after the userId for targeted messaging
    client.join(`user:${data.userId}`);

    this.logger.log(`User ${data.userId} joined chat (socket: ${client.id})`);
    client.emit("chat:joined", { userId: data.userId });
  }

  // ── Send message ────────────────────────────────────────────────────────

  @SubscribeMessage("chat:send")
  async handleSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string; content: string },
  ) {
    const senderId = this.socketToUser.get(client.id);
    if (!senderId) {
      client.emit("chat:error", { message: "Not authenticated. Call chat:join first." });
      return;
    }

    if (!data?.receiverId || !data?.content?.trim()) {
      client.emit("chat:error", { message: "receiverId and content are required" });
      return;
    }

    try {
      const message = await this.chatService.sendMessage(
        senderId,
        data.receiverId,
        data.content,
      );

      const payload = {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        content: message.content,
        createdAt: message.createdAt,
        isRead: message.isRead,
      };

      // Send to receiver (all their sockets/tabs)
      this.server.to(`user:${data.receiverId}`).emit("chat:message", payload);

      // Also send back to sender (confirmation + other tabs)
      this.server.to(`user:${senderId}`).emit("chat:message", payload);
    } catch (error: any) {
      this.logger.error(`Send failed: ${error.message}`);
      client.emit("chat:error", {
        message: error.message ?? "Failed to send message",
      });
    }
  }

  // ── Mark as read ────────────────────────────────────────────────────────

  @SubscribeMessage("chat:markRead")
  async handleMarkRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { otherUserId: string },
  ) {
    const userId = this.socketToUser.get(client.id);
    if (!userId) {
      client.emit("chat:error", { message: "Not authenticated" });
      return;
    }

    if (!data?.otherUserId) {
      client.emit("chat:error", { message: "otherUserId is required" });
      return;
    }

    try {
      const count = await this.chatService.markAsRead(
        userId,
        data.otherUserId,
      );

      // Notify the other user that their messages have been read
      this.server.to(`user:${data.otherUserId}`).emit("chat:read", {
        readBy: userId,
        count,
      });

      // Confirm to the reader
      client.emit("chat:readConfirm", {
        otherUserId: data.otherUserId,
        count,
      });
    } catch (error: any) {
      client.emit("chat:error", { message: error.message });
    }
  }

  // ── Typing indicators ──────────────────────────────────────────────────

  @SubscribeMessage("chat:typing")
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string },
  ) {
    const senderId = this.socketToUser.get(client.id);
    if (!senderId || !data?.receiverId) return;

    this.server.to(`user:${data.receiverId}`).emit("chat:typing", {
      userId: senderId,
    });
  }

  @SubscribeMessage("chat:stopTyping")
  handleStopTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string },
  ) {
    const senderId = this.socketToUser.get(client.id);
    if (!senderId || !data?.receiverId) return;

    this.server.to(`user:${data.receiverId}`).emit("chat:stopTyping", {
      userId: senderId,
    });
  }
}

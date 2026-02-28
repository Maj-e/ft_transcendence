// backend/services/chat/src/chat.controller.ts
//
// CHAT CONTROLLER — REST API for direct messaging between users.
// All endpoints are protected by ServiceAuthGuard (inter-service auth).
// The gateway proxies user requests here after JWT validation.

import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Logger,
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ServiceAuthGuard } from "./guards/service-auth.guard";

@Controller()
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(private readonly chatService: ChatService) {
    this.logger.log("Controller initialized");
  }

  // ── Health ────────────────────────────────────────────────────────────────

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "chat",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CONVERSATIONS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /conversations/:userId
   * Get all conversations for a user with last message preview.
   */
  @Get("conversations/:userId")
  @UseGuards(ServiceAuthGuard)
  async getConversations(
    @Param("userId", ParseUUIDPipe) userId: string,
  ) {
    const conversations = await this.chatService.getUserConversations(userId);
    return { conversations };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MESSAGES
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /messages
   * Send a message to another user.
   * Body: { senderId, receiverId, content }
   */
  @Post("messages")
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(ServiceAuthGuard)
  async sendMessage(
    @Body() body: { senderId: string; receiverId: string; content: string },
  ) {
    const message = await this.chatService.sendMessage(
      body.senderId,
      body.receiverId,
      body.content,
    );
    return { success: true, message };
  }

  /**
   * GET /messages/:userId/:otherUserId
   * Get messages between two users with pagination.
   * Query params: ?limit=50&offset=0
   */
  @Get("messages/:userId/:otherUserId")
  @UseGuards(ServiceAuthGuard)
  async getMessages(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Param("otherUserId", ParseUUIDPipe) otherUserId: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    const l = limit ? Math.min(parseInt(limit, 10), 100) : 50;
    const o = offset ? parseInt(offset, 10) : 0;
    return this.chatService.getMessages(userId, otherUserId, l, o);
  }

  /**
   * PATCH /messages/:userId/:otherUserId/read
   * Mark all messages from otherUser as read.
   */
  @Patch("messages/:userId/:otherUserId/read")
  @UseGuards(ServiceAuthGuard)
  async markAsRead(
    @Param("userId", ParseUUIDPipe) userId: string,
    @Param("otherUserId", ParseUUIDPipe) otherUserId: string,
  ) {
    const count = await this.chatService.markAsRead(userId, otherUserId);
    return { success: true, markedAsRead: count };
  }

  /**
   * GET /unread/:userId
   * Get total unread message count for a user.
   */
  @Get("unread/:userId")
  @UseGuards(ServiceAuthGuard)
  async getUnreadCount(
    @Param("userId", ParseUUIDPipe) userId: string,
  ) {
    const count = await this.chatService.getUnreadCount(userId);
    return { unreadCount: count };
  }
}

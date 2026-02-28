// backend/services/chat/src/chat.service.ts
//
// CHAT SERVICE — Manages direct messages between users.
// - Creates/finds conversations (1-to-1)
// - Sends and retrieves messages with pagination
// - Validates friendship before allowing messages (via Friends service)
// - Marks messages as read

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConversationEntity } from "./entities/conversation.entity";
import { MessageEntity } from "./entities/message.entity";

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly friendsServiceUrl: string;
  private readonly serviceSecret: string;

  constructor(
    @InjectRepository(ConversationEntity)
    private readonly conversationRepo: Repository<ConversationEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepo: Repository<MessageEntity>,
  ) {
    this.friendsServiceUrl =
      process.env.FRIENDS_SERVICE_URL ?? "http://friends:3000";
    this.serviceSecret = process.env.INTERNAL_SERVICE_SECRET ?? "";
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CONVERSATIONS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Find or create a conversation between two users.
   * Always stores user1Id < user2Id to guarantee unique pair.
   */
  async findOrCreateConversation(
    userAId: string,
    userBId: string,
  ): Promise<ConversationEntity> {
    if (userAId === userBId) {
      throw new BadRequestException("Cannot start a conversation with yourself");
    }

    const [user1Id, user2Id] =
      userAId < userBId ? [userAId, userBId] : [userBId, userAId];

    let conversation = await this.conversationRepo.findOne({
      where: { user1Id, user2Id },
    });

    if (!conversation) {
      conversation = this.conversationRepo.create({ user1Id, user2Id });
      conversation = await this.conversationRepo.save(conversation);
      this.logger.log(
        `Conversation created: ${user1Id} ↔ ${user2Id} (${conversation.id})`,
      );
    }

    return conversation;
  }

  /**
   * Get all conversations for a user, with the last message preview.
   */
  async getUserConversations(userId: string): Promise<any[]> {
    const conversations = await this.conversationRepo
      .createQueryBuilder("conv")
      .where("conv.user1Id = :userId OR conv.user2Id = :userId", { userId })
      .orderBy("conv.updatedAt", "DESC")
      .getMany();

    // For each conversation, get the last message and unread count
    const results = await Promise.all(
      conversations.map(async (conv) => {
        const lastMessage = await this.messageRepo.findOne({
          where: { conversationId: conv.id },
          order: { createdAt: "DESC" },
        });

        const unreadCount = await this.messageRepo.count({
          where: {
            conversationId: conv.id,
            isRead: false,
            senderId: conv.user1Id === userId ? conv.user2Id : conv.user1Id,
          },
        });

        const otherUserId =
          conv.user1Id === userId ? conv.user2Id : conv.user1Id;

        return {
          id: conv.id,
          otherUserId,
          lastMessage: lastMessage
            ? {
                id: lastMessage.id,
                senderId: lastMessage.senderId,
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                isRead: lastMessage.isRead,
              }
            : null,
          unreadCount,
          updatedAt: conv.updatedAt,
        };
      }),
    );

    return results;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MESSAGES
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Send a message from one user to another.
   * Validates that they are friends before allowing the message.
   */
  async sendMessage(
    senderId: string,
    receiverId: string,
    content: string,
  ): Promise<MessageEntity> {
    if (senderId === receiverId) {
      throw new BadRequestException("Cannot send a message to yourself");
    }

    // Validate friendship
    await this.validateFriendship(senderId, receiverId);

    // Find or create conversation
    const conversation = await this.findOrCreateConversation(
      senderId,
      receiverId,
    );

    // Create and save message
    const message = this.messageRepo.create({
      conversationId: conversation.id,
      senderId,
      content: content.trim().slice(0, 2000),
    });

    const saved = await this.messageRepo.save(message);

    // Update conversation timestamp
    conversation.updatedAt = new Date();
    await this.conversationRepo.save(conversation);

    this.logger.log(
      `Message sent: ${senderId} → ${receiverId} (conv: ${conversation.id})`,
    );

    return saved;
  }

  /**
   * Get messages in a conversation with pagination.
   */
  async getMessages(
    userId: string,
    otherUserId: string,
    limit = 50,
    offset = 0,
  ): Promise<{ messages: MessageEntity[]; total: number }> {
    const conversation = await this.findConversation(userId, otherUserId);

    if (!conversation) {
      return { messages: [], total: 0 };
    }

    // Verify the requesting user belongs to this conversation
    if (
      conversation.user1Id !== userId &&
      conversation.user2Id !== userId
    ) {
      throw new ForbiddenException("You are not part of this conversation");
    }

    const [messages, total] = await this.messageRepo.findAndCount({
      where: { conversationId: conversation.id },
      order: { createdAt: "DESC" },
      take: limit,
      skip: offset,
    });

    return { messages: messages.reverse(), total };
  }

  /**
   * Mark all messages from the other user as read in a conversation.
   */
  async markAsRead(userId: string, otherUserId: string): Promise<number> {
    const conversation = await this.findConversation(userId, otherUserId);

    if (!conversation) {
      return 0;
    }

    const result = await this.messageRepo
      .createQueryBuilder()
      .update(MessageEntity)
      .set({ isRead: true })
      .where("conversationId = :convId", { convId: conversation.id })
      .andWhere("senderId = :otherUserId", { otherUserId })
      .andWhere("isRead = false")
      .execute();

    const affected = result.affected ?? 0;

    if (affected > 0) {
      this.logger.log(
        `Marked ${affected} messages as read in conv ${conversation.id}`,
      );
    }

    return affected;
  }

  /**
   * Get total unread message count for a user across all conversations.
   */
  async getUnreadCount(userId: string): Promise<number> {
    const conversations = await this.conversationRepo
      .createQueryBuilder("conv")
      .where("conv.user1Id = :userId OR conv.user2Id = :userId", { userId })
      .getMany();

    if (conversations.length === 0) return 0;

    const convIds = conversations.map((c) => c.id);

    const count = await this.messageRepo
      .createQueryBuilder("msg")
      .where("msg.conversationId IN (:...convIds)", { convIds })
      .andWhere("msg.senderId != :userId", { userId })
      .andWhere("msg.isRead = false")
      .getCount();

    return count;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ══════════════════════════════════════════════════════════════════════════

  private async findConversation(
    userAId: string,
    userBId: string,
  ): Promise<ConversationEntity | null> {
    const [user1Id, user2Id] =
      userAId < userBId ? [userAId, userBId] : [userBId, userAId];

    return this.conversationRepo.findOne({
      where: { user1Id, user2Id },
    });
  }

  /**
   * Validate that two users are friends by calling the Friends service.
   * Throws ForbiddenException if they are not friends.
   */
  private async validateFriendship(
    userId: string,
    otherUserId: string,
  ): Promise<void> {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (this.serviceSecret) {
        headers["x-service-secret"] = this.serviceSecret;
      }

      const response = await fetch(
        `${this.friendsServiceUrl}/status/${userId}/${otherUserId}`,
        { headers },
      );

      if (!response.ok) {
        this.logger.warn(
          `Friends service returned ${response.status} for ${userId} ↔ ${otherUserId}`,
        );
        throw new ForbiddenException(
          "Unable to verify friendship status. Please try again later.",
        );
      }

      const data = await response.json();

      if (data.status !== "accepted") {
        throw new ForbiddenException(
          "You can only send messages to friends. Send a friend request first.",
        );
      }
    } catch (error) {
      if (error instanceof ForbiddenException) throw error;

      this.logger.error(
        `Failed to reach Friends service: ${(error as Error).message}`,
      );
      throw new ForbiddenException(
        "Unable to verify friendship status. Please try again later.",
      );
    }
  }
}

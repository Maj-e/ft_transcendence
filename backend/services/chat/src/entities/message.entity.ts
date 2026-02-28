// backend/services/chat/src/entities/message.entity.ts
//
// Represents a single chat message in a conversation.

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { ConversationEntity } from "./conversation.entity";

@Entity("messages")
export class MessageEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ type: "uuid" })
  conversationId!: string;

  @Column({ type: "uuid" })
  senderId!: string;

  @Column({ type: "text" })
  content!: string;

  @Column({ type: "boolean", default: false })
  isRead!: boolean;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @ManyToOne(() => ConversationEntity, (conv) => conv.messages, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "conversationId" })
  conversation!: ConversationEntity;
}

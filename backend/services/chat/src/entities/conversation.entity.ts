// backend/services/chat/src/entities/conversation.entity.ts
//
// Represents a 1-to-1 conversation between two users.
// The pair (user1Id, user2Id) is always stored with
// user1Id < user2Id to ensure uniqueness.

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
  OneToMany,
} from "typeorm";
import { MessageEntity } from "./message.entity";

@Entity("conversations")
@Unique("UQ_conversation_pair", ["user1Id", "user2Id"])
export class ConversationEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ type: "uuid" })
  user1Id!: string;

  @Index()
  @Column({ type: "uuid" })
  user2Id!: string;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;

  @OneToMany(() => MessageEntity, (msg) => msg.conversation)
  messages!: MessageEntity[];
}

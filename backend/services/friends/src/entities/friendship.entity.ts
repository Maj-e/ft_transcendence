// backend/services/friends/src/entities/friendship.entity.ts
//
// Entidad que representa una relación de amistad entre dos usuarios.
// El requesterId envía la solicitud, el addresseeId la recibe.

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from "typeorm";

export enum FriendshipStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  BLOCKED = "blocked",
}

@Entity("friendships")
@Unique("UQ_friendship_pair", ["requesterId", "addresseeId"])
@Index("IDX_friendship_addressee_status", ["addresseeId", "status"])
export class FriendshipEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ type: "uuid" })
  requesterId!: string;

  @Index()
  @Column({ type: "uuid" })
  addresseeId!: string;

  @Column({
    type: "enum",
    enum: FriendshipStatus,
    default: FriendshipStatus.PENDING,
  })
  status!: FriendshipStatus;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;
}

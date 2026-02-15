// backend/services/users/src/entities/user.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

// ─── Interfaces embebidas como JSON ────────────────────────────────────────
// Se almacenan en columnas jsonb para flexibilidad.
// Coinciden con las interfaces de shared/types.ts

export interface RpgStatsJson {
  strength: number;
  intelligence: number;
  charisma: number;
  luck: number;
  experience: number;
  level: number;
}

export interface FtUserDataJson {
  id: number;
  login: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  imageUrl: string | null;
  poolYear: string | null;
  poolMonth: string | null;
  wallet: number;
  correctionPoints: number;
  cursusLevel: number;
  isStaff: boolean;
}

// ─── Enum de roles ─────────────────────────────────────────────────────────

export enum UserRoleEnum {
  ADMIN = "ADMIN",
  PLAYER = "PLAYER",
  GUEST = "GUEST",
}

// ─── Entidad User ──────────────────────────────────────────────────────────

@Entity("users")
export class UserEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index({ unique: true })
  @Column({ type: "int", unique: true })
  ftId!: number;

  @Index({ unique: true })
  @Column({ type: "varchar", length: 50, unique: true })
  login!: string;

  @Column({ type: "varchar", length: 255 })
  email!: string;

  @Column({ type: "varchar", length: 100 })
  displayName!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  imageUrl!: string | null;

  @Column({
    type: "enum",
    enum: UserRoleEnum,
    default: UserRoleEnum.PLAYER,
  })
  role!: UserRoleEnum;

  // ── RPG Stats (jsonb para flexibilidad al añadir nuevos stats) ──

  @Column({ type: "jsonb", default: {} })
  rpgStats!: RpgStatsJson;

  // ── Snapshot de datos de 42 (se actualiza en cada login) ──

  @Column({ type: "jsonb", default: {} })
  ftData!: FtUserDataJson;

  // ── Timestamps ──

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;

  @Column({ type: "timestamptz", nullable: true })
  lastLoginAt!: Date | null;
}

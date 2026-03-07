// backend/services/users/src/entities/user-account.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";
import { Exclude } from "class-transformer";

// ─── Profile Data (JSONB) ──────────────────────────────────────────────────
// Datos variables de la API de 42.
// Se almacenan en jsonb para extensibilidad sin migraciones.

export interface ProfileDataJson {
  firstName: string;
  lastName: string;
  displayName: string;
  poolYear: string | null;
  poolMonth: string | null;
  wallet: number;
  correctionPoints: number;
  cursusLevel: number;
  isStaff: boolean;
  coalition: string | null;
  coalitionColor: string | null;
  approvedProjects: ApprovedProject[];
  projectScores: Record<string, number>;
}

export interface ApprovedProject {
  id: number;
  name: string;
  slug: string;
  finalMark: number | null;
  markedAt: string | null;
}

// ─── Privacy Settings ──────────────────────────────────────────────────────
// Controls what non-friend users can see on the public profile.
// All default to true (public). User can restrict to friends-only.

export interface PrivacySettingsJson {
  showLevel: boolean;      // Cursus level & progress
  showProjects: boolean;   // Approved projects list
  showStats: boolean;      // Wallet & evaluation points
  showFriends: boolean;    // Friends list
  showStatus: boolean;     // Status message
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettingsJson = {
  showLevel: true,
  showProjects: true,
  showStats: true,
  showFriends: true,
  showStatus: true,
};

// ─── Entidad UserAccount ───────────────────────────────────────────────────

@Entity("user_accounts")
export class UserAccountEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index({ unique: true })
  @Column({ type: "int" })
  ftId!: number;

  @Index({ unique: true })
  @Column({ type: "varchar", length: 50 })
  login!: string;

  @Index({ unique: true })
  @Column({ type: "varchar", length: 255 })
  email!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  imageUrl!: string | null;

  @Column({ type: "jsonb", default: {} })
  profileData!: ProfileDataJson;

  // ── Local Auth (Email/Password) ──────────────────────────────────────────
  // Se asigna cuando el usuario completa el registro tras el primer OAuth2.
  // NULL = registro incompleto (pendiente de set-password).

  @Exclude()
  @Column({ type: "varchar", length: 255, nullable: true, select: false })
  password!: string | null;

  @Column({ type: "boolean", default: false })
  registrationComplete!: boolean;

  // ── Account Lockout ──────────────────────────────────────────────────────
  // Protección contra ataques de fuerza bruta en login local.
  // select: false → nunca se incluyen en queries normales (no se filtran a API responses).
  // Se cargan explícitamente solo en validateLocalLogin vía addSelect.

  @Exclude()
  @Column({ type: "int", default: 0, select: false })
  failedLoginAttempts!: number;

  @Exclude()
  @Column({ type: "timestamptz", nullable: true, select: false })
  lockedUntil!: Date | null;

  @Column({ type: "int", default: 0 })
  customizationPoints!: number;

  // ─── User Management: Profile & Avatar ────────────────────────────────

  @Column({ type: "varchar", length: 280, nullable: true })
  statusMessage!: string | null;

  @Column({ type: "text", nullable: true })
  customAvatar!: string | null;

  @Column({
    type: "jsonb",
    default: () =>
      `'${JSON.stringify({ showLevel: true, showProjects: true, showStats: true, showFriends: true, showStatus: true })}'`,
  })
  privacySettings!: PrivacySettingsJson;

  @Index()
  @Column({ type: "timestamptz", nullable: true })
  lastSeenAt!: Date | null;

  // ─── Timestamps ───────────────────────────────────────────────────────

  // ── Terms of Service acceptance ─────────────────────────────────────────
  // Set when the user accepts the Terms & Privacy Policy during registration.

  @Column({ type: "timestamptz", nullable: true })
  acceptedTermsAt!: Date | null;

  // ─── Timestamps ───────────────────────────────────────────────────────

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;

  @Column({ type: "timestamptz", nullable: true })
  lastLoginAt!: Date | null;
}

// ══════════════════════════════════════════════════════════════════════════════
// SHARED TYPES (Accounts + Player microservices architecture)
// ══════════════════════════════════════════════════════════════════════════════

// ── Roles ───────────────────────────────────────────────────────────────────

/**
 * Stats del RPG derivados de los datos de 42
 * Se calculan al crear/actualizar usuario
 */
export interface RpgStats {
  strength: number;      // Basado en correction_points
  intelligence: number;  // Basado en cursus_level
  charisma: number;      // Basado en wallet
  luck: number;          // Aleatorio inicial + modificadores
  experience: number;    // XP acumulado en el juego
  level: number;         // Nivel en el RPG (no el de 42)
}

/**
 * Usuario completo en nuestra base de datos
 */
export interface User {
  id: string;                    // UUID interno
  ftId: number;                  // ID de 42 (para vincular)
  login: string;                 // Login de 42
  email: string;
  displayName: string;
  imageUrl: string | null;
  role: UserRole;
  rpgStats: RpgStats;
  ftData: FtUserData;            // Snapshot de datos de 42
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date;
  customizationPoints: number;    // Customization points for in-game purchases
}

/**
 * Roles de usuario en el sistema
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  PLAYER = 'PLAYER',
  GUEST = 'GUEST',
}

// ── Account (Accounts Service) ──────────────────────────────────────────────

export interface ProfileData {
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
  approvedProjects: Array<{
    id: number;
    name: string;
    slug: string;
    finalMark: number | null;
  }>;
  projectScores: Record<string, number>;
}

export interface AccountUser {
  id: string;
  ftId: number;
  login: string;
  email: string;
  imageUrl: string | null;
  statusMessage: string | null;
  customAvatar: string | null;
  lastSeenAt: string | null;
  profileData: ProfileData;
  registrationComplete: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

// ── Character (Player Service) ──────────────────────────────────────────────

export enum CharacterClass {
  FIGHTER = 'fighter',
  MAGE = 'mage',
  ROGUE = 'rogue',
  RANGER = 'ranger',
  BARBARIAN = 'barbarian',
}

export interface Character {
  id: string;
  userId: string;
  name: string;
  className: CharacterClass;
  level: number;
  experience: number;
  str: number;
  dex: number;
  int: number;
  con: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  currentHP: number;
  magicPoints: number;
  talents: unknown[];
  inventory: unknown[];
  spells: unknown[];
  createdAt: string;
  updatedAt: string;
}

// ── JWT ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: string;
  login: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// ── API Responses ───────────────────────────────────────────────────────────

export interface UserPublic {
  id: string;
  login: string;
  email: string;
  imageUrl: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: UserPublic;
}

export interface SessionStatus {
  authenticated: boolean;
  user: UserPublic | null;
}

// ── Errors ──────────────────────────────────────────────────────────────────

export interface AuthError {
  code: AuthErrorCode;
  message: string;
}

export enum AuthErrorCode {
  INVALID_CODE = 'INVALID_CODE',
  TOKEN_EXCHANGE_FAILED = 'TOKEN_EXCHANGE_FAILED',
  USER_DATA_FETCH_FAILED = 'USER_DATA_FETCH_FAILED',
  INVALID_TOKEN = 'INVALID_TOKEN',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  UNAUTHORIZED = 'UNAUTHORIZED',
}

// ── Friendship (Friends Service) ────────────────────────────────────────────

export enum FriendshipStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  BLOCKED = 'blocked',
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: FriendshipStatus;
  createdAt: string;
  updatedAt: string;
}

// ── User Management: Public Profile ─────────────────────────────────────────

export interface PublicProfile {
  id: string;
  login: string;
  displayName: string;
  avatar: string | null;
  imageUrl: string | null;
  customAvatar: string | null;
  statusMessage: string | null;
  online: boolean;
  lastSeenAt: string | null;
  profileData: ProfileData;
  customizationPoints: number;
  createdAt: string;
}
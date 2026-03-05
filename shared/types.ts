// ══════════════════════════════════════════════════════════════════════════════
// SHARED TYPES (Accounts + Player + Friends microservices architecture)
// ══════════════════════════════════════════════════════════════════════════════

// ── Roles ───────────────────────────────────────────────────────────────────

/**
 * Roles de usuario en el sistema.
 * Derived from isStaff flag in 42 profile data (not stored as a column).
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  PLAYER = 'PLAYER',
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
  coalitionColor: string | null;
  approvedProjects: Array<{
    id: number;
    name: string;
    slug: string;
    finalMark: number | null;
    markedAt: string | null;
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
  talents: string[];
  inventory: string[];
  spells: string[];
  createdAt: string;
  updatedAt: string;
}

// ── JWT ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: string;
  login: string;
  role: UserRole;
  registrationComplete: boolean;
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

// ── Privacy Settings ────────────────────────────────────────────────────────

export interface PrivacySettings {
  showLevel: boolean;
  showProjects: boolean;
  showStats: boolean;
  showFriends: boolean;
  showStatus: boolean;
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
  privacySettings: PrivacySettings;
}
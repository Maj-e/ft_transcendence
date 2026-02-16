// ══════════════════════════════════════════════════════════════════════════════
// SHARED TYPES (Accounts + Player microservices architecture)
// ══════════════════════════════════════════════════════════════════════════════

// ── Roles ───────────────────────────────────────────────────────────────────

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
  profileData: ProfileData;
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
// ══════════════════════════════════════════════════════════════════════════════
// AUTH / ACCOUNTS TYPES (refactored for Accounts + Player microservices)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Roles de usuario en el sistema
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  PLAYER = 'PLAYER',
  GUEST = 'GUEST',
}

// ── Account (Accounts Service) ──────────────────────────────────────────────

/**
 * Datos de perfil extraídos de la API de 42 (almacenados como jsonb)
 */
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

/**
 * Entidad de cuenta tal como la devuelve el Accounts Service
 */
export interface AccountUser {
  id: string;
  ftId: number;
  login: string;
  email: string;
  imageUrl: string | null;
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
  maxCustomizationPoints: number;
  currentCustomizationPoints: number;
  talents: unknown[];
  inventory: unknown[];
  spells: unknown[];
  equippedTalents: unknown[];
  equippedSpells: unknown[];
  equippedWeapons: unknown[];
  equippedItems: unknown[];
  equippedPotion: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── JWT ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: string;       // Account ID (UUID)
  login: string;     // Login de 42
  role: UserRole;
  iat?: number;
  exp?: number;
}

// ── API Responses ───────────────────────────────────────────────────────────

/**
 * Datos públicos del usuario (respuesta de /auth/me y /auth/callback)
 */
export interface UserPublic {
  id: string;
  login: string;
  email: string;
  imageUrl: string | null;
}

/**
 * Respuesta del endpoint /auth/callback
 */
export interface AuthResponse {
  accessToken: string;
  user: UserPublic;
}

/**
 * Estado de la sesión actual
 */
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
  REGISTRATION_INCOMPLETE = 'REGISTRATION_INCOMPLETE',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
}

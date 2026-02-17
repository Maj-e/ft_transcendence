// ══════════════════════════════════════════════════════════════════════════════
// AUTH TYPES
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Datos del usuario de 42 relevantes para el RPG
 * Extraídos de /v2/me de la API de 42
 */
export interface FtUserData {
  id: number;                    // ID único en la Intra
  login: string;                 // Login de 42 (ej: "jdoe")
  email: string;                 // Email de 42
  firstName: string;             // Nombre
  lastName: string;              // Apellido
  displayName: string;           // Nombre mostrado (usual_full_name)
  imageUrl: string | null;       // URL del avatar
  poolYear: string | null;       // Año de piscina (ej: "2023")
  poolMonth: string | null;      // Mes de piscina (ej: "july")
  wallet: number;                // Wallet de la Intra
  correctionPoints: number;      // Puntos de corrección
  cursusLevel: number;           // Nivel del cursus principal
  isStaff: boolean;              // Si es staff de 42
}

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

/**
 * Payload del JWT interno
 */
export interface JwtPayload {
  sub: string;          // ID del usuario (UUID interno)
  login: string;        // Login de 42
  role: UserRole;
  iat?: number;         // Issued at (automático)
  exp?: number;         // Expiration (automático)
}

/**
 * Respuesta del endpoint /auth/callback
 */
export interface AuthResponse {
  accessToken: string;
  user: UserPublic;
}

/**
 * Datos públicos del usuario (sin info sensible)
 */
export interface UserPublic {
  id: string;
  login: string;
  displayName: string;
  imageUrl: string | null;
  role: UserRole;
  rpgStats: RpgStats;
  ftData: FtUserData;
}

/**
 * Estado de la sesión actual
 */
export interface SessionStatus {
  authenticated: boolean;
  user: UserPublic | null;
}

/**
 * Error de autenticación
 */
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
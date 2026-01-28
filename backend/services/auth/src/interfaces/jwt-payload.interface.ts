import { UserRole } from "../../../../../shared/types";

export interface JwtPayload {
  sub: string;      // User ID (UUID interno)
  login: string;    // Login de 42
  role: UserRole;
  iat?: number;     // Issued at
  exp?: number;     // Expiration
}
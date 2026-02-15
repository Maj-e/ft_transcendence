import { UserRole } from "../../shared/types";

/**
 * JWT payload ligero.
 * Solo contiene identificación y rol — los datos completos
 * se obtienen del Users Service cuando es necesario.
 */
export interface JwtPayload {
  sub: string;      // User ID (UUID interno)
  login: string;    // Login de 42
  role: UserRole;
  iat?: number;     // Issued at (automático)
  exp?: number;     // Expiration (automático)
}
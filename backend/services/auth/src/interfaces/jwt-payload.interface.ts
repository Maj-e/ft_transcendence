import { UserRole, RpgStats, FtUserData } from "../../shared/types";

export interface JwtPayload {
  sub: string;      // User ID (UUID interno)
  login: string;    // Login de 42
  role: UserRole;
  displayName: string;
  imageUrl: string | null;
  rpgStats: RpgStats;
  ftData: FtUserData;
  iat?: number;     // Issued at
  exp?: number;     // Expiration
}
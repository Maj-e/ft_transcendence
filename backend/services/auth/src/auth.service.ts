import { Injectable, UnauthorizedException, InternalServerErrorException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { authConfig } from "./config/auth.config";
import type { FtApiUserResponse, FtTokenResponse } from "./interfaces/ft-user.interface";
import type { JwtPayload } from "./interfaces/jwt-payload.interface";
import { 
  FtUserData, 
  User, 
  UserRole, 
  RpgStats, 
  UserPublic,
  AuthErrorCode 
} from "../shared/types";

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  // ══════════════════════════════════════════════════════════════════════════
  // OAUTH2 FLOW
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Genera la URL de autorización de 42
   * El frontend debe redirigir al usuario aquí
   */
  getAuthorizationUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: authConfig.ft.clientId,
      redirect_uri: authConfig.ft.redirectUri,
      response_type: "code",
      scope: "public",
    });

    if (state) {
      params.set("state", state);
    }

    return `${authConfig.ft.authorizeUrl}?${params.toString()}`;
  }

  /**
   * Intercambia el código de autorización por tokens de 42
   */
  async exchangeCodeForToken(code: string): Promise<FtTokenResponse> {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: authConfig.ft.clientId,
      client_secret: authConfig.ft.clientSecret,
      code,
      redirect_uri: authConfig.ft.redirectUri,
    });

    const response = await fetch(authConfig.ft.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("[auth] Token exchange failed:", error);
      throw new UnauthorizedException({
        code: AuthErrorCode.TOKEN_EXCHANGE_FAILED,
        message: "Failed to exchange authorization code for token",
      });
    }

    return response.json() as Promise<FtTokenResponse>;
  }

  /**
   * Obtiene los datos del usuario desde la API de 42
   */
  async fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse> {
    const response = await fetch(authConfig.ft.userInfoUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("[auth] Failed to fetch user data:", error);
      throw new InternalServerErrorException({
        code: AuthErrorCode.USER_DATA_FETCH_FAILED,
        message: "Failed to fetch user data from 42 API",
      });
    }

    return response.json() as Promise<FtApiUserResponse>;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // USER PROCESSING
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Transforma los datos crudos de 42 a nuestro formato FtUserData
   */
  transformFtUser(raw: FtApiUserResponse): FtUserData {
    // Encontrar el cursus principal (42cursus, id: 21)
    const mainCursus = raw.cursus_users.find((c) => c.cursus_id === 21);
    const cursusLevel = mainCursus?.level ?? 0;

    return {
      id: raw.id,
      login: raw.login,
      email: raw.email,
      firstName: raw.first_name,
      lastName: raw.last_name,
      displayName: raw.usual_full_name ?? raw.displayname,
      imageUrl: raw.image?.versions?.medium ?? raw.image?.link ?? null,
      poolYear: raw.pool_year,
      poolMonth: raw.pool_month,
      wallet: raw.wallet,
      correctionPoints: raw.correction_point,
      cursusLevel,
      isStaff: raw["staff?"],
    };
  }

  /**
   * Calcula los stats iniciales del RPG basándose en los datos de 42
   */
  calculateInitialRpgStats(ftData: FtUserData): RpgStats {
    // Fórmulas para derivar stats del RPG a partir de datos de 42
    // Estos valores son ejemplos, ajustar según el diseño del juego
    
    const baseStrength = Math.min(20, Math.floor(ftData.correctionPoints / 5) + 5);
    const baseIntelligence = Math.min(20, Math.floor(ftData.cursusLevel * 1.5) + 5);
    const baseCharisma = Math.min(20, Math.floor(ftData.wallet / 100) + 5);
    const baseLuck = Math.floor(Math.random() * 10) + 5; // 5-14 aleatorio

    return {
      strength: baseStrength,
      intelligence: baseIntelligence,
      charisma: baseCharisma,
      luck: baseLuck,
      experience: 0,
      level: 1,
    };
  }

  /**
   * Crea o actualiza un usuario en la base de datos
   * NOTA: Esta función debe comunicarse con el Users Service
   */
  async findOrCreateUser(ftData: FtUserData): Promise<User> {
    // TODO: Implementar comunicación con Users Service
    // Por ahora, creamos un usuario temporal en memoria
    
    const now = new Date();
    const rpgStats = this.calculateInitialRpgStats(ftData);
    
    const user: User = {
      id: crypto.randomUUID(),
      ftId: ftData.id,
      login: ftData.login,
      email: ftData.email,
      displayName: ftData.displayName,
      imageUrl: ftData.imageUrl,
      role: ftData.isStaff ? UserRole.ADMIN : UserRole.PLAYER,
      rpgStats,
      ftData,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    // Cuando el Users Service esté listo, esto será:
    // const existingUser = await this.usersClient.findByFtId(ftData.id);
    // if (existingUser) {
    //   return this.usersClient.updateLastLogin(existingUser.id, ftData);
    // }
    // return this.usersClient.create(user);

    console.log(`[auth] User authenticated: ${user.login} (${user.id})`);
    return user;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // JWT OPERATIONS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Genera un JWT interno para el usuario
   * NOTA: Incluimos todos los datos del usuario en el JWT temporalmente
   * mientras no hay base de datos. En producción, solo el ID y se busca en BD.
   */
  generateJwt(user: User): string {
    const payload: JwtPayload = {
      sub: user.id,
      login: user.login,
      role: user.role,
      displayName: user.displayName,
      imageUrl: user.imageUrl,
      rpgStats: user.rpgStats,
      ftData: user.ftData,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * Verifica y decodifica un JWT
   */
  verifyJwt(token: string): JwtPayload {
    try {
      return this.jwtService.verify<JwtPayload>(token);
    } catch (error) {
      throw new UnauthorizedException({
        code: AuthErrorCode.INVALID_TOKEN,
        message: "Invalid or expired token",
      });
    }
  }

  /**
   * Extrae el token del header Authorization
   */
  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) return null;
    
    const [type, token] = authHeader.split(" ");
    return type === "Bearer" ? token : null;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Convierte un User a UserPublic (sin datos sensibles)
   */
  toPublicUser(user: User): UserPublic {
    return {
      id: user.id,
      login: user.login,
      displayName: user.displayName,
      imageUrl: user.imageUrl,
      role: user.role,
      rpgStats: user.rpgStats,
      ftData: user.ftData,
    };
  }
}
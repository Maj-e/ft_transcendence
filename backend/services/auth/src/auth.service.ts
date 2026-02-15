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
   * Busca o crea un usuario delegando al Users Service.
   * Envía los datos de 42 + rpgStats iniciales vía HTTP POST.
   * El Users Service decide si crear o actualizar.
   */
  async findOrCreateUser(ftData: FtUserData): Promise<User> {
    const rpgStats = this.calculateInitialRpgStats(ftData);

    const payload = {
      ftId: ftData.id,
      login: ftData.login,
      email: ftData.email,
      displayName: ftData.displayName,
      imageUrl: ftData.imageUrl,
      role: ftData.isStaff ? UserRole.ADMIN : UserRole.PLAYER,
      rpgStats,
      ftData,
    };

    const url = `${authConfig.usersServiceUrl}/find-or-create`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`[auth] Users Service error (${response.status}):`, errorBody);
        throw new InternalServerErrorException({
          code: AuthErrorCode.USER_DATA_FETCH_FAILED,
          message: "Failed to persist user via Users Service",
        });
      }

      const user = (await response.json()) as User;
      console.log(`[auth] User authenticated via Users Service: ${user.login} (${user.id})`);
      return user;
    } catch (error: any) {
      if (error?.status) throw error; // Re-throw NestJS exceptions
      console.error("[auth] Users Service unreachable:", error.message);
      throw new InternalServerErrorException({
        code: AuthErrorCode.USER_DATA_FETCH_FAILED,
        message: "Users Service is unavailable",
      });
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // JWT OPERATIONS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Genera un JWT interno para el usuario.
   * El payload es ligero — los datos completos se obtienen del Users Service.
   */
  generateJwt(user: User): string {
    const payload: JwtPayload = {
      sub: user.id,
      login: user.login,
      role: user.role,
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
import { Injectable, UnauthorizedException, InternalServerErrorException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { authConfig } from "./config/auth.config";
import type { FtApiUserResponse, FtTokenResponse } from "./interfaces/ft-user.interface";
import type { JwtPayload } from "./interfaces/jwt-payload.interface";
import { AuthErrorCode } from "../shared/types";

// ─── Tipos locales (ya no dependen de shared/types para User) ──────────────

/** Respuesta del Accounts Service POST /find-or-create */
interface AccountResult {
  account: {
    id: string;
    ftId: number;
    login: string;
    email: string;
    imageUrl: string | null;
    profileData: Record<string, unknown>;
    registrationComplete: boolean;
    createdAt: string;
    updatedAt: string;
    lastLoginAt: string | null;
  };
  isNew: boolean;
}

/** Datos transformados de 42 para enviar al Accounts Service */
interface FtProfileData {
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
  approvedProjects: Array<{ id: number; name: string; slug: string; finalMark: number | null }>;
  projectScores: Record<string, number>;
}

/** Lo que el Auth emite tras el login completo */
export interface AuthenticatedUser {
  accountId: string;
  login: string;
  email: string;
  imageUrl: string | null;
  isStaff: boolean;
  isNew: boolean;
  registrationComplete: boolean;
}

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  // ══════════════════════════════════════════════════════════════════════════
  // OAUTH2 FLOW
  // ══════════════════════════════════════════════════════════════════════════

  getAuthorizationUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: authConfig.ft.clientId,
      redirect_uri: authConfig.ft.redirectUri,
      response_type: "code",
      scope: "public",
    });
    if (state) params.set("state", state);
    return `${authConfig.ft.authorizeUrl}?${params.toString()}`;
  }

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
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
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

  async fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse> {
    const response = await fetch(authConfig.ft.userInfoUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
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

  /**
   * Obtiene la coalición del usuario desde /v2/users/:id/coalitions
   * (endpoint separado — no viene en /v2/me)
   */
  async fetchUserCoalition(ftUserId: number, accessToken: string): Promise<string | null> {
    const url = `https://api.intra.42.fr/v2/users/${ftUserId}/coalitions`;
    console.log(`[auth] Fetching coalition from: ${url}`);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`[auth] Coalition fetch failed (${response.status}):`, errorBody);
        return null;
      }

      const data = await response.json() as Array<{ id: number; name: string; slug: string; color: string }>;
      console.log(`[auth] Coalition raw response:`, JSON.stringify(data));

      if (Array.isArray(data) && data.length > 0) {
        console.log(`[auth] Coalition found: ${data[0].name}`);
        return data[0].name;
      }

      console.warn(`[auth] No coalitions returned for user ${ftUserId}`);
      return null;
    } catch (error: any) {
      console.error("[auth] Coalition fetch error:", error.name, error.message);
      return null;
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // DATA TRANSFORMATION (42 API → Accounts Service payload)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Extrae y transforma los datos de 42 al formato del Accounts Service.
   */
  transformFtUser(raw: FtApiUserResponse): {
    ftId: number;
    login: string;
    email: string;
    imageUrl: string | null;
    profileData: FtProfileData;
  } {
    const mainCursus = raw.cursus_users.find((c) => c.cursus_id === 21);
    const cursusLevel = mainCursus?.level ?? 0;

    // Extraer proyectos aprobados
    const approvedProjects = raw.projects_users
      .filter((p) => p["validated?"] === true)
      .map((p) => ({
        id: p.project.id,
        name: p.project.name,
        slug: p.project.slug,
        finalMark: p.final_mark,
      }));

    // Mapa de scores por proyecto
    const projectScores: Record<string, number> = {};
    for (const p of raw.projects_users) {
      if (p.final_mark != null) {
        projectScores[p.project.slug] = p.final_mark;
      }
    }

    return {
      ftId: raw.id,
      login: raw.login,
      email: raw.email,
      imageUrl: raw.image?.versions?.medium ?? raw.image?.link ?? null,
      profileData: {
        firstName: raw.first_name,
        lastName: raw.last_name,
        displayName: raw.usual_full_name ?? raw.displayname,
        poolYear: raw.pool_year,
        poolMonth: raw.pool_month,
        wallet: raw.wallet,
        correctionPoints: raw.correction_point,
        cursusLevel,
        isStaff: raw["staff?"],
        coalition: null, // se rellena después con fetchUserCoalition
        approvedProjects,
        projectScores,
      },
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ORCHESTRATION: Accounts + Player
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Flujo completo de login:
   * 1. POST Accounts /find-or-create → obtiene { account, isNew }
   * 2. Si isNew → POST Player /characters → crea el primer character (fighter por defecto)
   *    El usuario puede crear más characters de otras clases después desde el frontend.
   * 3. Retorna datos para generar JWT
   */
  async findOrCreateUser(ftRaw: FtApiUserResponse, ftAccessToken?: string): Promise<AuthenticatedUser> {
    const accountPayload = this.transformFtUser(ftRaw);

    // Enriquecer con coalición (endpoint separado de 42 API)
    if (ftAccessToken) {
      accountPayload.profileData.coalition =
        await this.fetchUserCoalition(ftRaw.id, ftAccessToken);
    }

    // ── Paso 1: Accounts Service ──
    const { account, isNew } = await this.callAccountsService(accountPayload);

    // ── Paso 2: Player Service (solo si es nuevo) ──
    if (isNew) {
      await this.callPlayerService({
        userId: account.id,
        name: account.login,
        // className se puede pasar desde el frontend después; default: fighter
      });
    }

    // ── Paso 3: Comprobar estado de registro ──
    // Si el usuario es nuevo o no ha completado el registro,
    // devolvemos registrationComplete: false para que el frontend
    // muestre el formulario de "Set Password".
    const registrationComplete = account.registrationComplete ?? false;

    console.log(
      `[auth] ${isNew ? "New" : "Returning"} user: ${account.login} (${account.id}) | Registration: ${registrationComplete ? "complete" : "PENDING"}`,
    );

    return {
      accountId: account.id,
      login: account.login,
      email: account.email,
      imageUrl: account.imageUrl,
      isStaff: accountPayload.profileData.isStaff,
      isNew,
      registrationComplete,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // LOCAL LOGIN (Email/Password) — Solo para estudiantes de 42 registrados
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Delega la validación de credenciales locales al Accounts Service.
   * Retorna un AuthenticatedUser si las credenciales son válidas.
   */
  async loginWithLocalCredentials(email: string, password: string): Promise<AuthenticatedUser> {
    const url = `${authConfig.accountsServiceUrl}/login-local`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authConfig.serviceAuth.secret ? { [authConfig.serviceAuth.headerName]: authConfig.serviceAuth.secret } : {}),
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const status = response.status;

        if (status === 401) {
          throw new UnauthorizedException(
            errorBody.message || "Invalid email or password",
          );
        }
        if (status === 403) {
          throw new UnauthorizedException(
            errorBody.message || "Registration incomplete",
          );
        }

        throw new InternalServerErrorException(
          "Failed to validate local credentials",
        );
      }

      const account = await response.json() as AccountResult["account"];

      return {
        accountId: account.id,
        login: account.login,
        email: account.email,
        imageUrl: account.imageUrl,
        isStaff: (account.profileData as any)?.isStaff ?? false,
        isNew: false,
        registrationComplete: true,
      };
    } catch (error: any) {
      if (error?.status) throw error;
      console.error("[auth] Login-local error:", error.message);
      throw new InternalServerErrorException(
        "Accounts Service is unavailable",
      );
    }
  }

  // ── HTTP helpers para comunicación inter-servicio ──

  private async callAccountsService(payload: {
    ftId: number;
    login: string;
    email: string;
    imageUrl: string | null;
    profileData: FtProfileData;
  }): Promise<AccountResult> {
    const url = `${authConfig.accountsServiceUrl}/find-or-create`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authConfig.serviceAuth.secret ? { [authConfig.serviceAuth.headerName]: authConfig.serviceAuth.secret } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`[auth] Accounts Service error (${response.status}):`, errorBody);
        throw new InternalServerErrorException({
          code: AuthErrorCode.USER_DATA_FETCH_FAILED,
          message: "Failed to persist account via Accounts Service",
        });
      }

      return (await response.json()) as AccountResult;
    } catch (error: any) {
      if (error?.status) throw error;
      console.error("[auth] Accounts Service unreachable:", error.message);
      throw new InternalServerErrorException({
        code: AuthErrorCode.USER_DATA_FETCH_FAILED,
        message: "Accounts Service is unavailable",
      });
    }
  }

  private async callPlayerService(payload: {
    userId: string;
    name: string;
    className?: string;
  }): Promise<void> {
    const url = `${authConfig.playerServiceUrl}/characters`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authConfig.serviceAuth.secret ? { [authConfig.serviceAuth.headerName]: authConfig.serviceAuth.secret } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.text();
        // No lanzar excepción crítica — el account ya se creó.
        // El character se puede crear después manualmente.
        console.error(
          `[auth] Player Service error (${response.status}):`,
          errorBody,
        );
        return;
      }

      const character = await response.json();
      console.log(
        `[auth] Character created: ${character.name} (${character.className}) for user ${payload.userId}`,
      );
    } catch (error: any) {
      // Player Service no disponible — no es fatal, se puede reintentar.
      console.error("[auth] Player Service unreachable:", error.message);
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // JWT OPERATIONS
  // ══════════════════════════════════════════════════════════════════════════

  generateJwt(user: AuthenticatedUser): string {
    const payload: JwtPayload = {
      sub: user.accountId,
      login: user.login,
      role: user.isStaff ? "ADMIN" : "PLAYER",
      registrationComplete: user.registrationComplete,
    };
    return this.jwtService.sign(payload);
  }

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

  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) return null;
    const [type, token] = authHeader.split(" ");
    return type === "Bearer" ? token : null;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ══════════════════════════════════════════════════════════════════════════

  toPublicUser(user: AuthenticatedUser) {
    return {
      id: user.accountId,
      login: user.login,
      email: user.email,
      imageUrl: user.imageUrl,
    };
  }

  /**
   * Proxies a password-change request to the Accounts Service.
   */
  async changePasswordViaAccountsService(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const url = `${authConfig.accountsServiceUrl}/change-password`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(authConfig.serviceAuth.secret
            ? { [authConfig.serviceAuth.headerName]: authConfig.serviceAuth.secret }
            : {}),
        },
        body: JSON.stringify({ userId, currentPassword, newPassword }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const status = response.status;

        if (status === 401 || status === 400) {
          throw new UnauthorizedException(
            errorBody.message || "Password change failed",
          );
        }

        throw new InternalServerErrorException(
          "Failed to change password via Accounts Service",
        );
      }

      return await response.json();
    } catch (error: any) {
      if (error?.status) throw error;
      console.error("[auth] Change-password error:", error.message);
      throw new InternalServerErrorException(
        "Accounts Service is unavailable",
      );
    }
  }
}
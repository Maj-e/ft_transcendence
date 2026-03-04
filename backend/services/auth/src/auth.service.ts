import { Injectable, Logger, UnauthorizedException, InternalServerErrorException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { authConfig } from "./config/auth.config";
import type { FtApiUserResponse, FtTokenResponse } from "./interfaces/ft-user.interface";
import type { JwtPayload } from "./interfaces/jwt-payload.interface";
import { AuthErrorCode, UserRole } from "../shared/types";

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
    customizationPoints: number;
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
  coalitionColor: string | null;
  approvedProjects: Array<{ id: number; name: string; slug: string; finalMark: number | null; markedAt: string | null }>;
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
  private readonly logger = new Logger(AuthService.name);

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

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(authConfig.ft.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const error = await response.text();
        this.logger.error(`Token exchange failed: ${error}`);
        throw new UnauthorizedException({
          code: AuthErrorCode.TOKEN_EXCHANGE_FAILED,
          message: "Failed to exchange authorization code for token",
        });
      }

      return response.json() as Promise<FtTokenResponse>;
    } catch (error: any) {
      clearTimeout(timeout);
      if (error instanceof UnauthorizedException) throw error;
      this.logger.error(`Token exchange error: ${error.message}`);
      throw new InternalServerErrorException(
        "42 API is unavailable for token exchange",
      );
    }
  }

  async fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(authConfig.ft.userInfoUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const error = await response.text();
        this.logger.error(`Failed to fetch user data: ${error}`);
        throw new InternalServerErrorException({
          code: AuthErrorCode.USER_DATA_FETCH_FAILED,
          message: "Failed to fetch user data from 42 API",
        });
      }

      return response.json() as Promise<FtApiUserResponse>;
    } catch (error: any) {
      clearTimeout(timeout);
      if (error instanceof InternalServerErrorException) throw error;
      this.logger.error(`42 API fetch error: ${error.message}`);
      throw new InternalServerErrorException(
        "42 API is unavailable for user data fetch",
      );
    }
  }

  /**
   * Obtiene la coalición del usuario desde /v2/users/:id/coalitions
   * (endpoint separado — no viene en /v2/me)
   */
  async fetchUserCoalition(ftUserId: number, accessToken: string): Promise<{ name: string; color: string } | null> {
    const url = `https://api.intra.42.fr/v2/users/${ftUserId}/coalitions`;
    this.logger.log(`Fetching coalition from: ${url}`);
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
        this.logger.error(`Coalition fetch failed (${response.status}): ${errorBody}`);
        return null;
      }

      const data = await response.json() as Array<{ id: number; name: string; slug: string; color: string }>;
      this.logger.debug(`Coalition raw response: ${JSON.stringify(data)}`);

      if (Array.isArray(data) && data.length > 0) {
        this.logger.log(`Coalition found: ${data[0].name} (${data[0].color})`);
        return { name: data[0].name, color: data[0].color };
      }

      this.logger.warn(`No coalitions returned for user ${ftUserId}`);
      return null;
    } catch (error: any) {
      this.logger.error(`Coalition fetch error: ${error.name} ${error.message}`);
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
        markedAt: p.marked_at ?? null,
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
        coalitionColor: null, // se rellena después con fetchUserCoalition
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
      const coalitionData = await this.fetchUserCoalition(ftRaw.id, ftAccessToken);
      accountPayload.profileData.coalition = coalitionData?.name ?? null;
      accountPayload.profileData.coalitionColor = coalitionData?.color ?? null;
    }

    // ── Paso 1: Accounts Service ──
    const { account, isNew } = await this.callAccountsService(accountPayload);

    // ── Paso 2: Player Service ──
    const maxCustomizationPoints = account.customizationPoints ?? 20;

    if (isNew) {
      await this.callPlayerService({
        userId: account.id,
        name: account.login,
        // className se puede pasar desde el frontend después; default: fighter
        maxCustomizationPoints,
      });
    }

    // Siempre sincroniza puntos de personajes existentes con el latest login de 42
    await this.callPlayerCustomizationSync({
      userId: account.id,
      maxCustomizationPoints,
    });

    // ── Paso 3: Comprobar estado de registro ──
    // Si el usuario es nuevo o no ha completado el registro,
    // devolvemos registrationComplete: false para que el frontend
    // muestre el formulario de "Set Password".
    const registrationComplete = account.registrationComplete ?? false;

    this.logger.log(
      `${isNew ? "New" : "Returning"} user: ${account.login} (${account.id}) | Registration: ${registrationComplete ? "complete" : "PENDING"}`,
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
   *
   * After a successful login, fires a background (non-blocking) sync of
   * the user's 42 intra data so that profileData stays fresh even when
   * logging in with email/password instead of OAuth2.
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

      // ── Fire-and-forget: sync 42 intra data in background ──
      if (account.ftId) {
        this.syncFtDataInBackground(account.ftId).catch(() => {});
      }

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
      this.logger.error(`Login-local error: ${error.message}`);
      throw new InternalServerErrorException(
        "Accounts Service is unavailable",
      );
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 42 INTRA AUTO-SYNC (best-effort, non-blocking)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Obtains an application-level token from the 42 API using the
   * client_credentials grant.  This token can call public endpoints
   * like /v2/users/:id without a user-specific OAuth2 token.
   *
   * @returns The access_token string, or null on failure.
   */
  private async getAppToken(): Promise<string | null> {
    if (!authConfig.ft.clientId || !authConfig.ft.clientSecret) {
      this.logger.warn("42 OAuth credentials not set — skipping app token request");
      return null;
    }

    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: authConfig.ft.clientId,
      client_secret: authConfig.ft.clientSecret,
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
      const response = await fetch(authConfig.ft.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        this.logger.error(`App token request failed (${response.status}): ${errorText}`);
        return null;
      }

      const data = (await response.json()) as { access_token: string };
      return data.access_token;
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.error(`App token request error: ${error.message}`);
      return null;
    }
  }

  /**
   * Fetches a user's public profile from /v2/users/:ftId using an
   * application token (client_credentials).  The response shape is
   * identical to /v2/me so we reuse FtApiUserResponse.
   *
   * @returns The raw 42 user object, or null on failure.
   */
  private async fetchUserByFtId(ftId: number, appToken: string): Promise<FtApiUserResponse | null> {
    const url = `https://api.intra.42.fr/v2/users/${ftId}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${appToken}` },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        this.logger.error(`Fetch user ${ftId} failed (${response.status}): ${errorText}`);
        return null;
      }

      return (await response.json()) as FtApiUserResponse;
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.error(`Fetch user ${ftId} error: ${error.message}`);
      return null;
    }
  }

  /**
   * Best-effort background sync of a user's 42 intra data.
   *
   * Flow:
   *   1. Obtain an app-level token (client_credentials grant)
   *   2. GET /v2/users/:ftId → raw user data
   *   3. GET /v2/users/:ftId/coalitions → coalition info
   *   4. POST Accounts /find-or-create → upsert the fresh data
   *
   * This method NEVER throws — all errors are logged and swallowed so
   * the local login flow is never interrupted.
   */
  private async syncFtDataInBackground(ftId: number): Promise<void> {
    try {
      this.logger.log(`[sync-42] Starting background sync for ftId=${ftId}`);

      // 1. App token
      const appToken = await this.getAppToken();
      if (!appToken) {
        this.logger.warn("[sync-42] Could not obtain app token — aborting sync");
        return;
      }

      // 2. Fetch user data
      const ftUser = await this.fetchUserByFtId(ftId, appToken);
      if (!ftUser) {
        this.logger.warn(`[sync-42] Could not fetch user ${ftId} — aborting sync`);
        return;
      }

      // 3. Transform + enrich with coalition
      const accountPayload = this.transformFtUser(ftUser);
      const coalitionData = await this.fetchUserCoalition(ftId, appToken);
      accountPayload.profileData.coalition = coalitionData?.name ?? null;
      accountPayload.profileData.coalitionColor = coalitionData?.color ?? null;

      // 4. Upsert via Accounts Service (same endpoint used by OAuth2 callback)
      await this.callAccountsService(accountPayload);

      this.logger.log(`[sync-42] Background sync complete for ${ftUser.login} (ftId=${ftId})`);
    } catch (error: any) {
      // Never propagate — this is a best-effort background job
      this.logger.error(`[sync-42] Background sync failed for ftId=${ftId}: ${error.message}`);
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
        this.logger.error(`Accounts Service error (${response.status}): ${errorBody}`);
        throw new InternalServerErrorException({
          code: AuthErrorCode.USER_DATA_FETCH_FAILED,
          message: "Failed to persist account via Accounts Service",
        });
      }

      return (await response.json()) as AccountResult;
    } catch (error: any) {
      if (error?.status) throw error;
      this.logger.error(`Accounts Service unreachable: ${error.message}`);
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
    maxCustomizationPoints?: number;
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
        this.logger.error(
          `Player Service error (${response.status}): ${errorBody}`,
        );
        return;
      }

      const character = await response.json();
      this.logger.log(
        `Character created: ${character.name} (${character.className}) for user ${payload.userId}`,
      );
    } catch (error: any) {
      // Player Service no disponible — no es fatal, se puede reintentar.
      this.logger.error(`Player Service unreachable: ${error.message}`);
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // JWT OPERATIONS
  // ══════════════════════════════════════════════════════════════════════════

  generateJwt(user: AuthenticatedUser): string {
    const payload: JwtPayload = {
      sub: user.accountId,
      login: user.login,
      role: user.isStaff ? UserRole.ADMIN : UserRole.PLAYER,
      registrationComplete: user.registrationComplete,
    };
    return this.jwtService.sign(payload);
  }

  /**
   * W2: Genera un refresh token de larga duración.
   * Contiene solo sub + tipo — no datos del perfil.
   */
  generateRefreshJwt(user: AuthenticatedUser): string {
    return this.jwtService.sign(
      { sub: user.accountId, type: "refresh" },
      { expiresIn: authConfig.jwt.refreshExpiresIn },
    );
  }

  /**
   * Verifica un refresh token. Lanza si es inválido/expirado o no es un refresh.
   */
  verifyRefreshJwt(token: string): { sub: string } {
    try {
      const payload = this.jwtService.verify<{ sub: string; type?: string }>(token);
      if (payload.type !== "refresh") {
        throw new Error("Not a refresh token");
      }
      return payload;
    } catch {
      throw new UnauthorizedException({
        code: AuthErrorCode.INVALID_TOKEN,
        message: "Invalid or expired refresh token",
      });
    }
  }

  /**
   * Fetches a user account by ID from the Accounts Service.
   * Used during refresh to get fresh user data.
   */
  async fetchAccountById(userId: string): Promise<any> {
    const url = `${authConfig.accountsServiceUrl}/${userId}`;
    const headers: Record<string, string> = {};
    if (authConfig.serviceAuth.secret) {
      headers[authConfig.serviceAuth.headerName] = authConfig.serviceAuth.secret;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new UnauthorizedException("User not found or inactive");
      }
      return response.json();
    } catch (error: any) {
      clearTimeout(timeout);
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException("Unable to verify user account");
    }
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

  private async callPlayerCustomizationSync(payload: {
    userId: string;
    maxCustomizationPoints: number;
  }): Promise<void> {
    const url = `${authConfig.playerServiceUrl}/characters/by-user/${payload.userId}/customization-points`;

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
        body: JSON.stringify({
          maxCustomizationPoints: payload.maxCustomizationPoints,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const errorBody = await response.text();
        this.logger.error(
          `Player customization sync error (${response.status}): ${errorBody}`,
        );
        return;
      }

      this.logger.log(
        `Customization points synced for user ${payload.userId} -> ${payload.maxCustomizationPoints}`,
      );
    } catch (error: any) {
      this.logger.error(`Player customization sync unreachable: ${error.message}`);
    }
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
      this.logger.error(`Change-password error: ${error.message}`);
      throw new InternalServerErrorException(
        "Accounts Service is unavailable",
      );
    }
  }
}
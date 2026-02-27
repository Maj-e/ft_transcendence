import { 
  Controller, 
  Get, 
  Logger,
  Post,
  Patch,
  Query,
  Body,
  Res, 
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from "@nestjs/common";
import { ThrottlerGuard, Throttle } from "@nestjs/throttler";
import { Response, Request } from "express";
import { AuthService } from "./auth.service";
import { AuthCallbackDto } from "./dto/auth-callback.dto";
import { LoginLocalDto } from "./dto/login-local.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { RegistrationCompleteGuard } from "./guards/registration-complete.guard";
import { CsrfGuard } from "./guards/csrf.guard";
import { authConfig } from "./config/auth.config";
import { generateCsrfToken } from "./utils/csrf";
import { randomBytes } from "crypto";
import type { AuthResponse, SessionStatus } from "../shared/types";

@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {
    this.logger.log(`Controller initialized, authService: ${!!this.authService}`);
  }

  // ── Helper: set JWT as HttpOnly cookie ──

  private setAuthCookie(res: Response, token: string): void {
    res.cookie(authConfig.cookie.name, token, {
      httpOnly: authConfig.cookie.httpOnly,
      secure: authConfig.cookie.secure,
      sameSite: authConfig.cookie.sameSite,
      maxAge: authConfig.cookie.maxAge,
      path: authConfig.cookie.path,
    });
  }

  private setRefreshCookie(res: Response, token: string): void {
    res.cookie(authConfig.refreshCookie.name, token, {
      httpOnly: authConfig.refreshCookie.httpOnly,
      secure: authConfig.refreshCookie.secure,
      sameSite: authConfig.refreshCookie.sameSite,
      maxAge: authConfig.refreshCookie.maxAge,
      path: authConfig.refreshCookie.path,
    });
  }

  private clearAuthCookie(res: Response): void {
    res.clearCookie(authConfig.cookie.name, {
      httpOnly: authConfig.cookie.httpOnly,
      secure: authConfig.cookie.secure,
      sameSite: authConfig.cookie.sameSite,
      path: authConfig.cookie.path,
    });
    res.clearCookie(authConfig.refreshCookie.name, {
      httpOnly: authConfig.refreshCookie.httpOnly,
      secure: authConfig.refreshCookie.secure,
      sameSite: authConfig.refreshCookie.sameSite,
      path: authConfig.refreshCookie.path,
    });
  }

  private setCsrfCookie(res: Response, csrfToken: string): void {
    // CSRF cookie is NOT httpOnly — frontend JS must read it
    res.cookie(authConfig.csrf.cookieName, csrfToken, {
      httpOnly: false,
      secure: authConfig.cookie.secure,
      sameSite: authConfig.cookie.sameSite,
      maxAge: authConfig.cookie.maxAge,
      path: "/",
    });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HEALTH CHECK
  // ══════════════════════════════════════════════════════════════════════════

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "auth",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // OAUTH2 ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /api/auth/login
   * 
   * Inicia el flujo OAuth2 redirigiendo a 42
   * El frontend debe redirigir aquí cuando el usuario hace clic en "Login with 42"
   */
  @Get("login")
  login(@Res() res: Response) {
    // Generate cryptographic state for OAuth CSRF protection
    const state = randomBytes(32).toString('hex');

    // Store state in short-lived HttpOnly cookie (5 min TTL)
    res.cookie('oauth_state', state, {
      httpOnly: true,
      secure: authConfig.cookie.secure,
      sameSite: 'lax',          // lax needed: 42 redirects back via GET
      maxAge: 5 * 60 * 1000,    // 5 minutes
      path: '/api/auth',
    });

    const authUrl = this.authService.getAuthorizationUrl(state);
    res.redirect(authUrl);
  }

  /**
   * GET /api/auth/callback
   * 
   * Callback de OAuth2. 42 redirige aquí después de la autorización.
   * Intercambia el código por tokens y genera el JWT interno.
   * 
   * FLUJO DE REGISTRO SEGURO:
   * - Si el usuario es NUEVO o NO ha completado el registro (sin password),
   *   se genera un JWT temporal con registrationComplete=false y se redirige
   *   a /auth/set-password para que el frontend muestre el formulario.
   * - Si el usuario ya tiene password (registrationComplete=true),
   *   se genera un JWT normal y se redirige a /auth/success.
   */
  @Get("callback")
  async callback(
    @Query() query: AuthCallbackDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      // 0. Validate OAuth state to prevent CSRF
      const storedState = (req as any).cookies?.oauth_state;
      if (!storedState || !query.state || storedState !== query.state) {
        this.logger.warn('OAuth state mismatch — possible CSRF attempt');
        res.clearCookie('oauth_state', { path: '/api/auth' });
        const errorUrl = new URL('/auth/error', authConfig.frontendUrl);
        errorUrl.searchParams.set('error', 'state_mismatch');
        return res.redirect(errorUrl.toString());
      }
      // Clear the one-time state cookie
      res.clearCookie('oauth_state', { path: '/api/auth' });

      // 1. Intercambiar código por token de 42
      const tokenData = await this.authService.exchangeCodeForToken(query.code);

      // 2. Obtener datos del usuario de 42
      const ftUserRaw = await this.authService.fetchUserFromFt(tokenData.access_token);

      // 3. Orchestrate: Accounts findOrCreate + Player createCharacter (si nuevo)
      const user = await this.authService.findOrCreateUser(ftUserRaw, tokenData.access_token);

      // 4. Generar JWT interno
      const accessToken = this.authService.generateJwt(user);

      // 5. Set HttpOnly cookies (access + refresh) + CSRF token
      this.setAuthCookie(res, accessToken);
      const refreshToken = this.authService.generateRefreshJwt(user);
      this.setRefreshCookie(res, refreshToken);
      const csrfToken = generateCsrfToken();
      this.setCsrfCookie(res, csrfToken);

      // 6. Redirigir según estado de registro
      if (!user.registrationComplete) {
        this.logger.log(`Incomplete registration, redirecting to set-password for: ${user.login}`);
        const redirectUrl = new URL("/auth/set-password", authConfig.frontendUrl);
        res.redirect(redirectUrl.toString());
      } else {
        // ── Registro completo: login normal ──
        const redirectUrl = new URL("/auth/success", authConfig.frontendUrl);
        res.redirect(redirectUrl.toString());
      }

    } catch (error) {
      this.logger.error(`Callback error: ${error}`);
      
      // Redirigir al frontend con error
      const errorUrl = new URL("/auth/error", authConfig.frontendUrl);
      errorUrl.searchParams.set("error", "authentication_failed");
      res.redirect(errorUrl.toString());
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // LOCAL LOGIN (Email/Password)
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /api/auth/login-local
   * 
   * Login por Email/Password para estudiantes de 42 que completaron
   * el registro (validados por OAuth2 + password asignado).
   * No se puede usar si el usuario no fue previamente validado por 42.
   */
  @Post("login-local")
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard, CsrfGuard)
  @Throttle({ login: { ttl: 60_000, limit: 5 } })
  async loginLocal(
    @Body() dto: LoginLocalDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const user = await this.authService.loginWithLocalCredentials(
      dto.email,
      dto.password,
    );

    const accessToken = this.authService.generateJwt(user);
    const refreshToken = this.authService.generateRefreshJwt(user);

    // Set HttpOnly cookies (access + refresh) + CSRF
    this.setAuthCookie(res, accessToken);
    this.setRefreshCookie(res, refreshToken);
    const csrfToken = generateCsrfToken();
    this.setCsrfCookie(res, csrfToken);

    return {
      accessToken,
      user: this.authService.toPublicUser(user),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PROTECTED ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /api/auth/me
   * 
   * Obtiene el usuario actual basándose en el JWT
   * Requiere autenticación completa (registrationComplete=true)
   */
  @Get("me")
  @UseGuards(JwtAuthGuard, RegistrationCompleteGuard)
  async getMe(@Req() req: Request): Promise<SessionStatus> {
    const user = (req as any).user;
    
    if (!user) {
      return {
        authenticated: false,
        user: null,
      };
    }

    return {
      authenticated: true,
      user: {
        id: user.id,
        login: user.login,
        email: user.email ?? null,
        imageUrl: user.imageUrl ?? null,
      },
    };
  }

  /**
   * GET /api/auth/session
   * 
   * Lightweight session check — only requires a valid JWT, does NOT require
   * registrationComplete. Used by the SetPassword page so new users who
   * haven't set a password yet can still read their own info.
   */
  @Get("session")
  @UseGuards(JwtAuthGuard)
  getSession(@Req() req: Request): SessionStatus {
    const user = (req as any).user;
    if (!user) {
      return { authenticated: false, user: null };
    }
    return {
      authenticated: true,
      user: {
        id: user.id,
        login: user.login,
        email: user.email ?? null,
        imageUrl: user.imageUrl ?? null,
      },
    };
  }

  /**
   * POST /api/auth/logout
   * 
   * Cierra la sesión del usuario — borra las cookies HttpOnly
   */
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @UseGuards(CsrfGuard)
  logout(@Res({ passthrough: true }) res: Response) {
    this.clearAuthCookie(res);
    res.clearCookie(authConfig.csrf.cookieName, { path: "/" });
    return { message: "Logged out successfully" };
  }

  /**
   * POST /api/auth/refresh
   * 
   * Refresca el token JWT (si aún no ha expirado)
   * Útil para extender la sesión sin re-autenticar
   */
  @Post("refresh")
  @UseGuards(CsrfGuard)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    // W2: Validate refresh token (not access token) for token rotation
    const refreshToken = req.cookies?.[authConfig.refreshCookie.name];
    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token missing");
    }

    const payload = this.authService.verifyRefreshJwt(refreshToken);

    // Fetch fresh user data from Accounts Service
    const user = await this.authService.fetchAccountById(payload.sub);
    const authUser = {
      accountId: user.id,
      login: user.login,
      email: user.email ?? null,
      imageUrl: user.imageUrl ?? null,
      isStaff: user.profileData?.isStaff ?? false,
      isNew: false,
      registrationComplete: user.registrationComplete ?? false,
    };

    // Rotate: issue new access + refresh tokens
    const newAccessToken = this.authService.generateJwt(authUser);
    const newRefreshToken = this.authService.generateRefreshJwt(authUser);

    this.setAuthCookie(res, newAccessToken);
    this.setRefreshCookie(res, newRefreshToken);
    const csrfToken = generateCsrfToken();
    this.setCsrfCookie(res, csrfToken);

    return {
      accessToken: newAccessToken,
      user: this.authService.toPublicUser(authUser),
    };
  }

  /**
   * POST /api/auth/refresh-registration
   * 
   * Like refresh but only requires JwtAuthGuard (no RegistrationCompleteGuard).
   * Used right after completing registration so the frontend gets a fresh JWT
   * with registrationComplete=true.
   */
  @Post("refresh-registration")
  @UseGuards(JwtAuthGuard, CsrfGuard)
  async refreshRegistration(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const user = (req as any).user;
    const authUser = {
      accountId: user.id,
      login: user.login,
      email: user.email ?? null,
      imageUrl: user.imageUrl ?? null,
      isStaff: user.profileData?.isStaff ?? false,
      isNew: false,
      registrationComplete: user.registrationComplete ?? false,
    };
    const newAccessToken = this.authService.generateJwt(authUser);
    const newRefreshToken = this.authService.generateRefreshJwt(authUser);

    this.setAuthCookie(res, newAccessToken);
    this.setRefreshCookie(res, newRefreshToken);
    const csrfToken = generateCsrfToken();
    this.setCsrfCookie(res, csrfToken);

    return {
      accessToken: newAccessToken,
      user: this.authService.toPublicUser(authUser),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PASSWORD MANAGEMENT
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * PATCH /api/auth/change-password
   * 
   * Allows an authenticated user to change their password.
   * Requires CSRF protection and rate limiting.
   */
  @Patch("change-password")
  @UseGuards(ThrottlerGuard, JwtAuthGuard, RegistrationCompleteGuard, CsrfGuard)
  @Throttle({ login: { ttl: 60_000, limit: 3 } })
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Req() req: Request,
    @Body() dto: ChangePasswordDto,
  ) {
    const user = (req as any).user;
    const result = await this.authService.changePasswordViaAccountsService(
      user.id,
      dto.currentPassword,
      dto.newPassword,
    );
    return result;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // UTILITY ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * GET /api/auth/csrf-token
   * 
   * Returns a fresh CSRF token and sets the CSRF cookie.
   * Frontend should call this before making mutating requests.
   */
  @Get("csrf-token")
  @UseGuards(JwtAuthGuard)
  getCsrfToken(@Res({ passthrough: true }) res: Response) {
    const csrfToken = generateCsrfToken();
    this.setCsrfCookie(res, csrfToken);
    return { csrfToken };
  }

  /**
   * GET /api/auth/verify
   * 
   * Verifica si un token es válido (para otros servicios)
   */
  @Get("verify")
  @UseGuards(JwtAuthGuard, RegistrationCompleteGuard)
  verify(@Req() req: Request) {
    const user = (req as any).user;
    return {
      valid: true,
      payload: {
        sub: user.id,
        login: user.login,
        isStaff: user.profileData?.isStaff ?? false,
      },
    };
  }
}
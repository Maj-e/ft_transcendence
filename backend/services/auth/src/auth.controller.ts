import { 
  Controller, 
  Get, 
  Post,
  Query,
  Body,
  Res, 
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { Response, Request } from "express";
import { AuthService } from "./auth.service";
import { AuthCallbackDto } from "./dto/auth-callback.dto";
import { LoginLocalDto } from "./dto/login-local.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { RegistrationCompleteGuard } from "./guards/registration-complete.guard";
import { authConfig } from "./config/auth.config";
import type { AuthResponse, SessionStatus } from "../shared/types";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {
    console.log("[auth] Controller initialized, authService:", !!this.authService);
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
  login(@Res() res: Response, @Query("state") state?: string) {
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
    @Res() res: Response,
  ) {
    try {
      // 1. Intercambiar código por token de 42
      const tokenData = await this.authService.exchangeCodeForToken(query.code);

      // 2. Obtener datos del usuario de 42
      const ftUserRaw = await this.authService.fetchUserFromFt(tokenData.access_token);

      // 3. Orchestrate: Accounts findOrCreate + Player createCharacter (si nuevo)
      const user = await this.authService.findOrCreateUser(ftUserRaw, tokenData.access_token);

      // 4. Generar JWT interno
      const accessToken = this.authService.generateJwt(user);

      // 5. Redirigir según estado de registro
      if (!user.registrationComplete) {
        // ── Registro incompleto: redirigir a formulario de set-password ──
        // El JWT temporal permite al frontend llamar a PATCH /complete-registration
        // pero NO permite acceso a endpoints protegidos (verificado por guard).
        const redirectUrl = new URL("/auth/set-password", authConfig.frontendUrl);
        redirectUrl.searchParams.set("token", accessToken);
        console.log(`[auth] Incomplete registration, redirecting to set-password for: ${user.login}`);
        res.redirect(redirectUrl.toString());
      } else {
        // ── Registro completo: login normal ──
        const redirectUrl = new URL("/auth/success", authConfig.frontendUrl);
        redirectUrl.searchParams.set("token", accessToken);
        res.redirect(redirectUrl.toString());
      }

    } catch (error) {
      console.error("[auth] Callback error:", error);
      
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
  async loginLocal(
    @Body() dto: LoginLocalDto,
  ): Promise<AuthResponse> {
    const user = await this.authService.loginWithLocalCredentials(
      dto.email,
      dto.password,
    );

    const accessToken = this.authService.generateJwt(user);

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
   * Requiere autenticación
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
   * POST /api/auth/logout
   * 
   * Cierra la sesión del usuario
   * En una implementación con cookies, borra la cookie
   */
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  logout(@Res() res: Response) {
    // Si usamos cookies:
    // res.clearCookie("access_token");
    
    res.json({ message: "Logged out successfully" });
  }

  /**
   * POST /api/auth/refresh
   * 
   * Refresca el token JWT (si aún no ha expirado)
   * Útil para extender la sesión sin re-autenticar
   */
  @Post("refresh")
  @UseGuards(JwtAuthGuard, RegistrationCompleteGuard)
  async refresh(@Req() req: Request): Promise<AuthResponse> {
    const user = (req as any).user;
    // Reconstruct an AuthenticatedUser-like object from the Account data
    const authUser = {
      accountId: user.id,
      login: user.login,
      email: user.email ?? null,
      imageUrl: user.imageUrl ?? null,
      isStaff: user.profileData?.isStaff ?? false,
      isNew: false,
      registrationComplete: user.registrationComplete ?? false,
    };
    const newToken = this.authService.generateJwt(authUser);
    
    return {
      accessToken: newToken,
      user: this.authService.toPublicUser(authUser),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // UTILITY ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════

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
        role: user.role,
      },
    };
  }
}
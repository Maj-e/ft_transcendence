import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt";
import { authConfig } from "../config/auth.config";
import type { JwtPayload } from "../interfaces/jwt-payload.interface";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // 1. Try HttpOnly cookie first
        (req: any) => {
          if (req?.cookies?.access_token) {
            return req.cookies.access_token;
          }
          return null;
        },
        // 2. Fallback to Authorization header (for API clients / mobile)
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: authConfig.jwt.secret,
    });
  }

  /**
   * Passport llama a este método después de verificar el JWT.
   * Obtiene el usuario completo desde el Accounts Service.
   * Incluye registrationComplete para que los guards puedan verificarlo.
   *
   * SEGURIDAD: NO hay fallback al JWT payload. Si el Accounts Service no
   * responde, el usuario NO se autentica. Esto garantiza que:
   *  - Usuarios eliminados/baneados quedan invalidados inmediatamente.
   *  - No se confía ciegamente en datos del token si la fuente canónica falla.
   */
  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.login) {
      throw new UnauthorizedException("Invalid token payload");
    }

    try {
      const accountsUrl = authConfig.accountsServiceUrl;
      const headers: Record<string, string> = {};
      if (authConfig.serviceAuth.secret) {
        headers[authConfig.serviceAuth.headerName] = authConfig.serviceAuth.secret;
      }
      const response = await fetch(`${accountsUrl}/${payload.sub}`, { headers });

      if (!response.ok) {
        this.logger.error(`Account ${payload.sub} not found in Accounts Service (status: ${response.status})`);
        throw new UnauthorizedException("User not found or inactive");
      }

      const account = await response.json();
      // Asegurar que registrationComplete se propaga desde la cuenta (fuente canónica)
      // Fallback seguro: false (requiere verificación explícita)
      account.registrationComplete =
        account.registrationComplete ?? payload.registrationComplete ?? false;
      return account;
    } catch (error: any) {
      // Re-throw our own UnauthorizedException
      if (error instanceof UnauthorizedException) throw error;

      // Accounts Service unreachable — FAIL CLOSED, do NOT fall back to JWT payload.
      // A temporary service outage is preferable to allowing deleted/banned users access.
      this.logger.error(
        `Accounts Service unreachable for user ${payload.sub}: ${error.message}. ` +
        "Denying access (fail-closed policy).",
      );
      throw new UnauthorizedException(
        "Authentication service temporarily unavailable. Please try again.",
      );
    }
  }
}
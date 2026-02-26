import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt";
import { authConfig } from "../config/auth.config";
import { AuthService } from "../auth.service";
import type { JwtPayload } from "../interfaces/jwt-payload.interface";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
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
        console.error(`[auth] Account ${payload.sub} not found in Accounts Service`);
        throw new UnauthorizedException("User not found");
      }

      const account = await response.json();
      // Asegurar que registrationComplete se propaga desde la cuenta (fuente canónica)
      // Fallback seguro: false (requiere verificación explícita)
      account.registrationComplete =
        account.registrationComplete ?? payload.registrationComplete ?? false;
      return account;
    } catch (error: any) {
      if (error?.status === 401) throw error;
      // Fallback: si Accounts Service no responde, usar datos del JWT
      console.warn("[auth] Accounts Service unreachable, using JWT payload as fallback");
      return {
        id: payload.sub,
        login: payload.login,
        role: payload.role,
        registrationComplete: payload.registrationComplete ?? false,
      };
    }
  }
}
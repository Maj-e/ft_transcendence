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
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: authConfig.jwt.secret,
    });
  }

  /**
   * Passport llama a este método después de verificar el JWT.
   * Obtiene el usuario completo desde el Users Service.
   */
  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.login) {
      throw new UnauthorizedException("Invalid token payload");
    }

    // Buscar el usuario real en el Users Service
    try {
      const usersUrl = authConfig.usersServiceUrl;
      const response = await fetch(`${usersUrl}/${payload.sub}`);

      if (!response.ok) {
        console.error(`[auth] User ${payload.sub} not found in Users Service`);
        throw new UnauthorizedException("User not found");
      }

      return await response.json();
    } catch (error: any) {
      if (error?.status === 401) throw error;
      // Fallback: si Users Service no responde, usar datos del JWT
      console.warn("[auth] Users Service unreachable, using JWT payload as fallback");
      return {
        id: payload.sub,
        login: payload.login,
        role: payload.role,
      };
    }
  }
}
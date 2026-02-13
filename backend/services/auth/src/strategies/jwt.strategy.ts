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
   * Passport llama a este método después de verificar el JWT
   * El valor retornado se adjunta a req.user
   */
  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.login) {
      throw new UnauthorizedException("Invalid token payload");
    }

    // TODO: Cuando el Users Service esté listo, buscar el usuario real:
    // const user = await this.usersService.findById(payload.sub);
    // if (!user) throw new UnauthorizedException("User not found");
    // return user;

    // Por ahora, reconstruimos el usuario desde el payload del JWT
    return {
      id: payload.sub,
      login: payload.login,
      role: payload.role,
      displayName: payload.displayName,
      imageUrl: payload.imageUrl,
      rpgStats: payload.rpgStats,
      ftData: payload.ftData,
    };
  }
}
// backend/services/auth/src/guards/registration-complete.guard.ts
//
// Guard que bloquea el acceso a endpoints protegidos si el usuario
// no ha completado el registro (no ha asignado password local).
// Se usa DESPUÉS del JwtAuthGuard para verificar el estado de registro.

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";

@Injectable()
export class RegistrationCompleteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      // Si no hay user, el JwtAuthGuard debería haber rechazado antes.
      return false;
    }

    // Comprobar registrationComplete desde el JWT payload o desde los datos
    // del usuario obtenidos por el JwtStrategy.
    // Fallback seguro: false → bloquea acceso si no se puede determinar.
    const registrationComplete =
      user.registrationComplete ?? // desde el account (JwtStrategy.validate)
      request.jwtPayload?.registrationComplete ?? // desde el JWT payload
      false; // fallback seguro: denegar acceso

    if (!registrationComplete) {
      throw new ForbiddenException({
        code: "REGISTRATION_INCOMPLETE",
        message:
          "Registration is incomplete. Please set your password to complete the registration.",
        action: "SET_PASSWORD",
      });
    }

    return true;
  }
}

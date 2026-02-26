// backend/services/users/src/guards/service-auth.guard.ts
//
// Guard que verifica el header x-service-secret para autenticar
// llamadas inter-servicio (Auth → Accounts, etc.).
// Solo permite acceso si el secret coincide con INTERNAL_SERVICE_SECRET.

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";

const HEADER_NAME = "x-service-secret";

@Injectable()
export class ServiceAuthGuard implements CanActivate {
  private readonly secret: string;

  constructor() {
    this.secret = process.env.INTERNAL_SERVICE_SECRET ?? "";
  }

  canActivate(context: ExecutionContext): boolean {
    // If no secret is configured, allow all (dev mode)
    if (!this.secret) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const headerValue = request.headers[HEADER_NAME];

    if (!headerValue || headerValue !== this.secret) {
      throw new ForbiddenException(
        "Unauthorized inter-service call: invalid or missing service secret.",
      );
    }

    return true;
  }
}

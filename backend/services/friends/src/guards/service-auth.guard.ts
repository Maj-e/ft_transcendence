// backend/services/friends/src/guards/service-auth.guard.ts
//
// Guard que verifica el header x-service-secret para autenticar
// llamadas inter-servicio (Users → Friends, etc.).
// Solo permite acceso si el secret coincide con INTERNAL_SERVICE_SECRET.
//
// SEGURIDAD:
//  - Si INTERNAL_SERVICE_SECRET no está configurado → BLOQUEA todo.
//  - Usa crypto.timingSafeEqual para evitar timing attacks.

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from "@nestjs/common";
import { timingSafeEqual } from "crypto";

const HEADER_NAME = "x-service-secret";

@Injectable()
export class ServiceAuthGuard implements CanActivate {
  private readonly logger = new Logger(ServiceAuthGuard.name);
  private readonly secret: string;

  constructor() {
    this.secret = process.env.INTERNAL_SERVICE_SECRET ?? "";
    if (!this.secret) {
      this.logger.error(
        "CRITICAL: INTERNAL_SERVICE_SECRET is not set. " +
        "All inter-service calls will be REJECTED until it is configured.",
      );
    }
  }

  canActivate(context: ExecutionContext): boolean {
    // FAIL CLOSED: if no secret is configured, reject everything.
    if (!this.secret) {
      throw new ForbiddenException(
        "Inter-service authentication is not configured (INTERNAL_SERVICE_SECRET missing).",
      );
    }

    const request = context.switchToHttp().getRequest();
    const headerValue: string = request.headers[HEADER_NAME] ?? "";

    if (!headerValue || !this.safeCompare(this.secret, headerValue)) {
      throw new ForbiddenException(
        "Unauthorized inter-service call: invalid or missing service secret.",
      );
    }

    return true;
  }

  /** Constant-time string comparison to prevent timing attacks. */
  private safeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  }
}

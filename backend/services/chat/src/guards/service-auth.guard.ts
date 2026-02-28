// backend/services/chat/src/guards/service-auth.guard.ts
//
// Guard that verifies the x-service-secret header for
// inter-service authentication (Gateway → Chat, etc.).
// Only allows access if the secret matches INTERNAL_SERVICE_SECRET.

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

  private safeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    try {
      return timingSafeEqual(Buffer.from(a), Buffer.from(b));
    } catch {
      return false;
    }
  }
}

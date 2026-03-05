// backend/services/auth/src/guards/csrf.guard.ts
//
// Guard que verifica el CSRF token en peticiones que modifican estado.
// El token se lee del header "x-csrf-token" y se valida contra el CSRF secret.
// Solo se aplica a métodos POST, PATCH, PUT, DELETE.

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { authConfig } from "../config/auth.config";
import { validateCsrfToken } from "../utils/csrf";

@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = request.method?.toUpperCase();

    // Only validate CSRF for state-changing methods
    if (["GET", "HEAD", "OPTIONS"].includes(method)) {
      return true;
    }

    // Read CSRF token from header
    const headerToken = request.headers[authConfig.csrf.headerName];
    // Also check cookie for double-submit pattern
    const cookieToken = request.cookies?.[authConfig.csrf.cookieName];

    // Must have token in header
    if (!headerToken) {
      throw new ForbiddenException({
        code: "CSRF_TOKEN_MISSING",
        message: "CSRF token is missing. Include it in the x-csrf-token header.",
      });
    }

    // Validate the token's HMAC integrity
    if (!validateCsrfToken(headerToken)) {
      throw new ForbiddenException({
        code: "CSRF_TOKEN_INVALID",
        message: "CSRF token is invalid or tampered.",
      });
    }

    // Double-submit validation: header token must match cookie token
    if (cookieToken && headerToken !== cookieToken) {
      throw new ForbiddenException({
        code: "CSRF_TOKEN_MISMATCH",
        message: "CSRF token mismatch between header and cookie.",
      });
    }

    return true;
  }
}

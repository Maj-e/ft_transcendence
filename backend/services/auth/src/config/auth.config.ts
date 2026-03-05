import { Logger } from "@nestjs/common";

export const authConfig = {
  // 42 OAuth2
  ft: {
    clientId: process.env.FT_CLIENT_ID ?? "",
    clientSecret: process.env.FT_CLIENT_SECRET ?? "",
    redirectUri: process.env.FT_REDIRECT_URI ?? "https://localhost:8443/api/auth/callback",
    authorizeUrl: "https://api.intra.42.fr/oauth/authorize",
    tokenUrl: "https://api.intra.42.fr/oauth/token",
    userInfoUrl: "https://api.intra.42.fr/v2/me",
  },
  
  // JWT interno
  // W2: access token de corta duración + refresh token de larga duración
  // W9: No fallback — validateConfig() enforceé que JWT_SECRET exista.
  //     Si falta, la app crashea en arranque (fail-fast).
  jwt: {
    secret: process.env.JWT_SECRET ?? "",
    expiresIn: process.env.JWT_EXPIRATION ?? "1h",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRATION ?? "7d",
  },

  // Cookie configuration
  cookie: {
    name: "access_token",
    httpOnly: true,
    secure: (process.env.COOKIE_SECURE ?? "true") === "true",
    sameSite: (process.env.COOKIE_SAMESITE ?? "strict") as "strict" | "lax" | "none",
    maxAge: Number(process.env.COOKIE_MAX_AGE_MS) || 60 * 60 * 1000, // 1 hour default
    path: "/",
  },

  // Refresh token cookie (longer-lived, path-restricted to /api/auth/refresh)
  refreshCookie: {
    name: "refresh_token",
    httpOnly: true,
    secure: (process.env.COOKIE_SECURE ?? "true") === "true",
    sameSite: (process.env.COOKIE_SAMESITE ?? "strict") as "strict" | "lax" | "none",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/api/auth", // restrict to auth endpoints only
  },

  // CSRF protection
  csrf: {
    secret: process.env.CSRF_SECRET ?? process.env.JWT_SECRET ?? "",
    tokenLength: 32,
    headerName: "x-csrf-token",
    cookieName: "csrf_token",
  },

  // Inter-service authentication
  serviceAuth: {
    secret: process.env.INTERNAL_SERVICE_SECRET ?? "",
    headerName: "x-service-secret",
  },
  
  // URLs de microservicios
  frontendUrl: process.env.FRONTEND_URL ?? "https://localhost:8443",
  accountsServiceUrl: process.env.ACCOUNTS_SERVICE_URL ?? "http://users:3000",
  playerServiceUrl: process.env.PLAYER_SERVICE_URL ?? "http://player:3000",
};

// Validación en arranque
export function validateConfig(): void {
  // JWT_SECRET is required — without it neither local auth nor JWT validation works
  const required = ["JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `[auth] Missing required environment variables: ${missing.join(", ")}`
    );
  }

  // FT OAuth credentials are optional — warn if missing (42 OAuth login will be unavailable)
  const ftMissing = ["FT_CLIENT_ID", "FT_CLIENT_SECRET"].filter((key) => !process.env[key]);
  if (ftMissing.length > 0) {
    Logger.warn(
      `[auth] 42 OAuth credentials not set (${ftMissing.join(", ")}). 42 OAuth login will be unavailable. ` +
      "Set them from https://profile.intra.42.fr/oauth/applications to enable 42 login.",
      "AuthConfig"
    );
  }
  
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error("[auth] JWT_SECRET must be at least 32 characters long");
  }

  if (!process.env.INTERNAL_SERVICE_SECRET) {
    Logger.warn('INTERNAL_SERVICE_SECRET not set. Inter-service calls will be unauthenticated.', 'AuthConfig');
  }

  if (!process.env.CSRF_SECRET) {
    Logger.warn('CSRF_SECRET not set. Falling back to JWT_SECRET for CSRF — use a separate secret in production.', 'AuthConfig');
  }
}
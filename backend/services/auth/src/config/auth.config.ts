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
  jwt: {
    secret: process.env.JWT_SECRET ?? "CHANGE_ME_IN_PRODUCTION",
    expiresIn: process.env.JWT_EXPIRATION ?? "7d",
  },

  // Cookie configuration
  cookie: {
    name: "access_token",
    httpOnly: true,
    secure: (process.env.COOKIE_SECURE ?? "true") === "true",
    sameSite: (process.env.COOKIE_SAMESITE ?? "strict") as "strict" | "lax" | "none",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path: "/",
  },

  // CSRF protection
  csrf: {
    secret: process.env.CSRF_SECRET ?? process.env.JWT_SECRET ?? "CHANGE_ME_IN_PRODUCTION",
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
  const required = ["FT_CLIENT_ID", "FT_CLIENT_SECRET", "JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `[auth] Missing required environment variables: ${missing.join(", ")}`
    );
  }
  
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error("[auth] JWT_SECRET must be at least 32 characters long");
  }

  if (!process.env.INTERNAL_SERVICE_SECRET) {
    console.warn("[auth] WARNING: INTERNAL_SERVICE_SECRET not set. Inter-service calls will be unauthenticated.");
  }
}
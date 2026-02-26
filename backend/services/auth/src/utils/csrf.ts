// backend/services/auth/src/utils/csrf.ts
//
// CSRF token generation and validation.
// Uses HMAC-SHA256 to create a token tied to the JWT session.

import { createHmac, randomBytes } from "crypto";
import { authConfig } from "../config/auth.config";

/**
 * Generate a CSRF token.
 * The token is a random nonce + HMAC signature using the CSRF secret.
 */
export function generateCsrfToken(): string {
  const nonce = randomBytes(authConfig.csrf.tokenLength).toString("hex");
  const hmac = createHmac("sha256", authConfig.csrf.secret)
    .update(nonce)
    .digest("hex");
  return `${nonce}.${hmac}`;
}

/**
 * Validate a CSRF token.
 * Verifies that the HMAC matches the nonce.
 */
export function validateCsrfToken(token: string): boolean {
  if (!token || !token.includes(".")) return false;

  const [nonce, hmac] = token.split(".");
  if (!nonce || !hmac) return false;

  const expectedHmac = createHmac("sha256", authConfig.csrf.secret)
    .update(nonce)
    .digest("hex");

  // Constant-time comparison
  if (hmac.length !== expectedHmac.length) return false;
  let result = 0;
  for (let i = 0; i < hmac.length; i++) {
    result |= hmac.charCodeAt(i) ^ expectedHmac.charCodeAt(i);
  }
  return result === 0;
}

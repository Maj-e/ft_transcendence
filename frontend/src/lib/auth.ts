import { apiFetch } from "./api";

// ── Cookie-based auth helpers ──
// JWT is now stored in an HttpOnly cookie — no more localStorage.
// All auth checks go through the server via /api/auth/me.

/**
 * Check if the user has an active session (cookie-based).
 * Returns the user object or null.
 */
export async function getCurrentUser() {
  try {
    const res = await apiFetch("/api/auth/me");
    if (!res.ok) return null;
    const data = await res.json();
    return data.authenticated ? data.user : null;
  } catch {
    return null;
  }
}

/**
 * Logout — tells the server to clear the HttpOnly cookies
 * and redirects to landing.
 */
export async function logout(): Promise<void> {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Even if the request fails, we still want to redirect
  }
  // Clear any legacy localStorage tokens
  localStorage.removeItem("access_token");
}

// ── Legacy helpers (kept for backward compatibility) ──

export function getToken(): string | null {
  return localStorage.getItem("access_token");
}

export function isAuthenticated(): boolean {
  // This is now a quick-check hint; the real source of truth is getCurrentUser()
  return !!getToken();
}

export function getAuthHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Obtener datos del usuario actual
export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  const res = await fetch(buildUrl("/api/auth/me"), {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    if (res.status === 401) {
      removeToken(); // Invalid or expired token
    }
    return null;
  }

  const data = await res.json();
  return data.authenticated ? data.user : null;
}

// Logout
export async function logout(): Promise<void> {
  await fetch(buildUrl("/api/auth/logout"), {
    method: "POST",
    headers: getAuthHeaders(),
  });
  removeToken();
}
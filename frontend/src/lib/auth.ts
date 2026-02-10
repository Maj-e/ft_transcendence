import { buildUrl } from "./api";

const TOKEN_KEY = "access_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

// Headers con Authorization para peticiones autenticadas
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
      removeToken(); // Token inválido o expirado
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
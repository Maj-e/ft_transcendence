/*Configuración de la URL base de la API*/
// Tomamos la URL de la API desde las variables de entorno.
// If it does not exist, we use an empty string as the default value.

const API_BASE = ((import.meta as any).env?.VITE_API_URL as string) ?? "";

/*Función para construir URLs completas*/
export function buildUrl(path: string): string
{
	// Si tenemos una URL base definida
	if (API_BASE)
	{
    	// Construimos la URL completa combinando la base y el path
    	return new URL(path, API_BASE).toString();
  	}

  	// Si estamos en el navegador y no hay API_BASE
  	if (typeof window !== "undefined")
		{
    	// Usamos el origen del sitio web actual como base
    	return new URL(path, window.location.origin).toString();
  	}

  	// Si no hay ninguna base (por ejemplo en un entorno no navegador)
  	return path;
}

// ── Cookie-aware fetch helpers ──────────────────────────────────────────

/**
 * Read a cookie value by name (for CSRF double-submit pattern).
 */
export function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Fetch a fresh CSRF token from the server and return it.
 * Also sets the csrf_token cookie via the response.
 */
export async function fetchCsrfToken(): Promise<string> {
  const res = await fetch(buildUrl("/api/auth/csrf-token"), {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to fetch CSRF token");
  const data = await res.json();
  return data.csrfToken as string;
}

/**
 * Cookie-aware fetch wrapper. Automatically includes credentials
 * and attaches the CSRF token header for mutating requests.
 */
export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});

  // For mutating requests, attach the CSRF token if available.
  // If the token can't be fetched (e.g. user not authenticated), proceed
  // without it — the server only enforces CSRF on specific guarded endpoints.
  if (["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
    let csrf = getCookie("csrf_token");
    if (!csrf) {
      try {
        csrf = await fetchCsrfToken();
      } catch {
        // Not authenticated or server unreachable — skip CSRF
      }
    }
    if (csrf) {
      headers.set("x-csrf-token", csrf);
    }
  }

  return fetch(buildUrl(path), {
    ...options,
    headers,
    credentials: "include",
  });
}

/*Definir el tipo de respuesta de la API*/
// This only describes what information we expect to receive from the API
export type HealthResponse = { 
	status: string;           // "ok", "unreachable", etc.
	timestamp: string | number; // fecha y hora
};

/*Función para consultar el estado de la API*/
export async function getHealth(): Promise<HealthResponse>
{
  	try
  	{
    	// Llamamos a la API con fetch usando la URL construida
    	const res = await fetch(buildUrl("/api/health"));

    	// Si la respuesta no es correcta, lanzamos un error
    	if (!res.ok)
		{
      		throw new Error("Health check failed");
    	}

    	// Si todo va bien, devolvemos los datos como objeto
    	return res.json() as Promise<HealthResponse>;
  	}
  	catch (error)
  	{	
    	// Si algo falla, mostramos el error en la consola
    	console.error(error);

    	// Y devolvemos un objeto indicando que la API no se pudo alcanzar
    	return { 
      		status: "unreachable", 
      		timestamp: new Date().toISOString() 
    	};
  	}
}

/*Definir el tipo de entrada para crear eventos de monitor*/
export type StreamStatus = "connecting" | "open" | "error";

/*Definir tipos para los datos del monitor*/
export type MonitorEvent = {
	id: number;
	type: string;
	source: string;
	message: string;
	payload: unknown | null;
	createdAt: number;
};

/*Definir el tipo de entrada para crear eventos del monitor*/
export type MonitorEventInput = {
	type: string;
	source?: string;
	message: string;
	payload?: unknown;
};

/*Definir el tipo de estadísticas del monitor*/
export type MonitorStats = {
	total: number;
	byType: Array<{ type: string; count: number }>;
};


export async function getMonitorEvents(limit = 100): Promise<MonitorEvent[]>
{
	const res = await fetch(buildUrl(`/api/monitor/events?limit=${limit}`));
	if (!res.ok)
		throw new Error("Monitor events fetch failed");
	const data = (await res.json()) as { events: MonitorEvent[] };
	return data.events ?? [];
}

export async function getMonitorStats(): Promise<MonitorStats>
{
	const res = await fetch(buildUrl("/api/monitor/stats"));
	if (!res.ok)
		throw new Error("Monitor stats fetch failed");
	return (await res.json()) as MonitorStats;
}

/* Game API helpers — will connect to real game backend when available */
export type GameCreateResponse = { gameId: string; map: number[][] };
export async function createGame(size: number): Promise<GameCreateResponse> {
	const res = await fetch(buildUrl(`/api/game/create`), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ mapSize: size }),
	});
	if (!res.ok) throw new Error("Create game failed");
	return (await res.json()) as GameCreateResponse;
}

export type JoinGameResponse = { player: any; gameState?: any };
export async function joinGame(gameId: string, input: { name: string; class?: string }): Promise<JoinGameResponse> {
	const res = await fetch(buildUrl(`/api/game/${encodeURIComponent(gameId)}/join`), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	if (!res.ok) throw new Error("Join game failed");
	return (await res.json()) as JoinGameResponse;
}

export async function createMonitorEvent(input: MonitorEventInput): Promise<MonitorEvent>
{
	const res = await fetch(buildUrl("/api/monitor/events"), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	if (!res.ok)
		throw new Error("Monitor event create failed");
	const data = (await res.json()) as { event: MonitorEvent };
	return data.event;
}

export function createMonitorStream(): EventSource
{
	return new EventSource(buildUrl("/api/monitor/stream"));
}


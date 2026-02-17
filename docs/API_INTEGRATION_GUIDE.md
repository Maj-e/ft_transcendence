# 🔌 Guía de Integración API — Accounts & Player

> **Última actualización:** 17 de Febrero de 2026  
> **Audiencia:** Desarrolladores Frontend, Game Engine, y nuevos integrantes  
> **Prerequisito:** Leer [`ARCHITECTURE_AND_DB.md`](ARCHITECTURE_AND_DB.md)

---

## Índice

1. [Resumen de Endpoints](#1-resumen-de-endpoints)
2. [Autenticación (JWT)](#2-autenticación-jwt)
3. [Endpoints del Accounts Service](#3-endpoints-del-accounts-service)
4. [Endpoints del Player Service](#4-endpoints-del-player-service)
5. [Integración Frontend (TypeScript)](#5-integración-frontend-typescript)
   - 5.1 [Obtener perfil del usuario](#51-obtener-perfil-del-usuario)
   - 5.2 [Obtener stats del personaje](#52-obtener-stats-del-personaje)
   - 5.3 [Obtener datos combinados (Account + Character)](#53-obtener-datos-combinados-account--character)
6. [Integración Game Engine (Backend)](#6-integración-game-engine-backend)
   - 6.1 [Leer stats al inicio de partida](#61-leer-stats-al-inicio-de-partida)
   - 6.2 [Actualizar stats tras combate](#62-actualizar-stats-tras-combate)
   - 6.3 [Actualizar inventario](#63-actualizar-inventario)
   - 6.4 [Otorgar experiencia y subir de nivel](#64-otorgar-experiencia-y-subir-de-nivel)
   - 6.5 [Ejemplo completo: fin de partida](#65-ejemplo-completo-fin-de-partida)
7. [Manejo de Errores](#7-manejo-de-errores)
8. [FAQ y Troubleshooting](#8-faq-y-troubleshooting)

---

## 1. Resumen de Endpoints

Todas las rutas pasan por el **API Gateway** en `https://localhost:8443`.

### Accounts Service → `/api/users/*`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `POST` | `/api/users/find-or-create` | Internal | Crea o devuelve account (usado por Auth) |
| `GET` | `/api/users` | JWT | Lista todos los accounts |
| `GET` | `/api/users/:id` | JWT | Obtiene un account por UUID |
| `GET` | `/api/users/:id/points-info` | JWT | Coalition y scores del usuario |
| `GET` | `/api/users/by-ft-id/:ftId` | JWT | Busca por ID de 42 |
| `GET` | `/api/users/by-login/:login` | JWT | Busca por login de 42 |
| `PATCH` | `/api/users/:id` | JWT | Actualiza datos del account |
| `DELETE` | `/api/users/:id` | JWT | Elimina un account |
| `GET` | `/api/users/health` | — | Health check |

### Player Service → `/api/player/*`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `POST` | `/api/player/characters` | Internal/JWT | Crea character (Auth al primer login, o frontend para nuevas clases) |
| `GET` | `/api/player/characters` | JWT | Lista todos los characters |
| `GET` | `/api/player/characters/:id` | JWT | Obtiene character por UUID |
| `GET` | `/api/player/characters/by-user/:userId` | JWT | Obtiene **todos** los characters del usuario (array) |
| `GET` | `/api/player/characters/by-user/:userId/class/:className` | JWT | Obtiene character específico por clase |
| `PATCH` | `/api/player/characters/:id` | JWT | Actualiza stats/inventario |
| `DELETE` | `/api/player/characters/:id` | JWT | Elimina un character |
| `GET` | `/api/player/health` | — | Health check |

### Auth Service → `/api/auth/*`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/auth/login` | — | Redirige a OAuth de 42 |
| `GET` | `/api/auth/callback` | — | Callback de 42 (genera JWT) |
| `GET` | `/api/auth/me` | JWT | Devuelve datos del usuario actual |
| `POST` | `/api/auth/refresh` | JWT | Refresca el JWT |
| `GET` | `/api/auth/verify` | JWT | Verifica si el token es válido |
| `GET` | `/api/auth/health` | — | Health check |

---

## 2. Autenticación (JWT)

### Cómo funciona

1. El usuario hace login via `/api/auth/login` → redirige a 42.
2. 42 redirige de vuelta a `/api/auth/callback?code=ABC123`.
3. El Auth Service genera un JWT y redirige al frontend con el token.
4. El frontend almacena el token y lo envía en cada petición.

### Header de autorización

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Payload del JWT

```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "login": "jmondon",
  "role": "PLAYER",
  "iat": 1708084800,
  "exp": 1708689600
}
```

| Campo | Descripción |
|-------|-------------|
| `sub` | UUID del Account (usar para queries a Player) |
| `login` | Login de 42 |
| `role` | `"ADMIN"` o `"PLAYER"` |
| `exp` | Expira en 7 días (configurable via `JWT_EXPIRATION`) |

### Respuesta de `/api/auth/me`

```json
{
  "authenticated": true,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "login": "jmondon",
    "email": "jmondon@student.42.fr",
    "imageUrl": "https://cdn.intra.42.fr/users/medium_jmondon.jpg"
  }
}
```

---

## 3. Endpoints del Accounts Service

### `POST /api/users/find-or-create`

> ⚠️ **Uso interno** — Llamado por el Auth Service, no por el frontend directamente.

**Request Body:**
```json
{
  "ftId": 12345,
  "login": "jmondon",
  "email": "jmondon@student.42.fr",
  "imageUrl": "https://cdn.intra.42.fr/users/medium_jmondon.jpg",
  "profileData": {
    "firstName": "Juan",
    "lastName": "Mondon",
    "displayName": "Juan Mondon",
    "poolYear": "2023",
    "poolMonth": "july",
    "wallet": 1250,
    "correctionPoints": 14,
    "cursusLevel": 8.42,
    "isStaff": false,
    "coalition": null,
    "approvedProjects": [
      { "id": 1314, "name": "Libft", "slug": "42cursus-libft", "finalMark": 125 }
    ],
    "projectScores": { "42cursus-libft": 125 }
  }
}
```

**Response (200 OK):**
```json
{
  "account": {
    "id": "a1b2c3d4-...",
    "ftId": 12345,
    "login": "jmondon",
    "email": "jmondon@student.42.fr",
    "imageUrl": "https://...",
    "profileData": { ... },
    "createdAt": "2026-02-16T10:00:00.000Z",
    "updatedAt": "2026-02-16T10:00:00.000Z",
    "lastLoginAt": "2026-02-16T10:00:00.000Z"
  },
  "isNew": true
}
```

### `GET /api/users/:id`

**Response (200 OK):**
```json
{
  "id": "a1b2c3d4-...",
  "ftId": 12345,
  "login": "jmondon",
  "email": "jmondon@student.42.fr",
  "imageUrl": "https://...",
  "profileData": {
    "firstName": "Juan",
    "lastName": "Mondon",
    "displayName": "Juan Mondon",
    "cursusLevel": 8.42,
    "coalition": "The Order",
    "approvedProjects": [...],
    "projectScores": {...}
  },
  "createdAt": "2026-02-16T10:00:00.000Z",
  "updatedAt": "2026-02-16T10:00:00.000Z",
  "lastLoginAt": "2026-02-16T10:00:00.000Z"
}
```

### `GET /api/users/:id/points-info`

> Devuelve la coalición y los scores de proyectos del usuario.
> Útil para el sistema de puntos del juego (asignación de bonus basados en 42).

**Response (200 OK):**
```json
{
  "coalition": "The Order",
  "projectScores": {
    "42cursus-libft": 125,
    "42cursus-ft_printf": 100,
    "42cursus-get_next_line": 112
  }
}
```

> Si el usuario no tiene coalición asignada, `coalition` será `null`.

---

## 4. Endpoints del Player Service

### `POST /api/player/characters`

> Llamado por Auth al primer login (crea fighter por defecto).
> También puede ser llamado por el **frontend** para crear characters de otras clases.
> Un usuario puede tener **hasta 5 characters** (uno por clase).

**Request Body:**
```json
{
  "userId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "jmondon",
  "className": "fighter"
}
```

> `className` es **opcional** (default: `"fighter"`). Valores posibles: `fighter`, `mage`, `rogue`, `ranger`, `barbarian`.
> Si el usuario ya tiene un character de esa clase → **409 Conflict**.

**Response (201 Created):**
```json
{
  "id": "f7g8h9i0-...",
  "userId": "a1b2c3d4-...",
  "name": "jmondon",
  "className": "fighter",
  "str": 7, "dex": 5, "int": 4, "con": 7,
  "melee": 2, "ranged": 0, "magic": 0,
  "maxHP": 29, "currentHP": 29, "magicPoints": 10,
  "talents": [], "inventory": [], "spells": [],
  "createdAt": "2026-02-16T10:00:00.000Z",
  "updatedAt": "2026-02-16T10:00:00.000Z"
}
```

### `GET /api/player/characters/by-user/:userId` ⭐

> Este es el endpoint más importante para el **frontend** y el **game engine**.
> Retorna un **array** de characters (puede tener entre 0 y 5 elements).

**Response (200 OK):**
```json
[
  {
    "id": "f7g8h9i0-...",
    "userId": "a1b2c3d4-...",
    "name": "jmondon",
    "className": "fighter",
    "str": 7, "dex": 5, "int": 4, "con": 7,
    "melee": 2, "ranged": 0, "magic": 0,
    "maxHP": 29, "currentHP": 29, "magicPoints": 10,
    "talents": ["critical_strike"],
    "inventory": ["iron_sword", "leather_armor"],
    "spells": [],
    "createdAt": "2026-02-16T10:00:00.000Z",
    "updatedAt": "2026-02-16T14:30:00.000Z"
  },
  {
    "id": "x1y2z3w4-...",
    "userId": "a1b2c3d4-...",
    "name": "jmondon",
    "className": "mage",
    "str": 3, "dex": 4, "int": 8, "con": 4,
    "melee": 0, "ranged": 0, "magic": 3,
    "maxHP": 23, "currentHP": 23, "magicPoints": 10,
    "talents": [],
    "inventory": [],
    "spells": ["fireball"],
    "createdAt": "2026-02-17T09:00:00.000Z",
    "updatedAt": "2026-02-17T09:00:00.000Z"
  }
]
```

**Si el usuario no tiene characters → Response (200 OK):**
```json
[]
```

### `GET /api/player/characters/by-user/:userId/class/:className`

> Obtiene un character específico por clase. Útil para el game engine cuando
> el jugador elige con qué clase jugar.

**Response (200 OK):**
```json
{
  "id": "f7g8h9i0-...",
  "userId": "a1b2c3d4-...",
  "name": "jmondon",
  "className": "fighter",
  "str": 7, "dex": 5, "int": 4, "con": 7,
  "melee": 2, "ranged": 0, "magic": 0,
  "maxHP": 29, "currentHP": 29, "magicPoints": 10,
  "talents": [], "inventory": [], "spells": [],
  "createdAt": "2026-02-16T10:00:00.000Z",
  "updatedAt": "2026-02-16T10:00:00.000Z"
}
```

**Si no tiene character de esa clase → Response (200 OK):**
```json
null
```

### `PATCH /api/player/characters/:id` ⭐

> Usado por el **Game Engine** para actualizar stats después de combates.

Todos los campos son opcionales — solo envía lo que cambió:

```json
{
  "currentHP": 15,
  "str": 8,
  "inventory": ["iron_sword", "health_potion", "leather_armor"],
  "talents": ["critical_strike", "shield_wall"]
}
```

> **Nota:** Si envías `con`, el servicio recalcula `maxHP = 15 + (con × 2)` automáticamente.

---

## 5. Integración Frontend (TypeScript)

### Constantes compartidas

Crea un archivo de utilidades que reutilizarás en todos los ejemplos:

```typescript
// src/lib/api.ts

const API_BASE = "/api";  // El proxy de Vite redirige a https://localhost:8443

/**
 * Obtiene el token JWT del localStorage.
 */
function getToken(): string | null {
  return localStorage.getItem("access_token");
}

/**
 * Fetch autenticado — añade el header Authorization automáticamente.
 * Lanza error si la respuesta no es OK.
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token expirado o inválido → redirigir al login
    localStorage.removeItem("access_token");
    window.location.href = "/";
    throw new Error("Session expired");
  }

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API Error ${response.status}: ${errorBody}`);
  }

  // Manejar respuestas vacías (204 No Content)
  if (response.status === 204) return null as T;

  return response.json() as Promise<T>;
}
```

---

### 5.1 Obtener perfil del usuario

```typescript
// Ejemplo: Obtener datos del usuario logueado

interface UserPublic {
  id: string;
  login: string;
  email: string;
  imageUrl: string | null;
}

interface SessionStatus {
  authenticated: boolean;
  user: UserPublic | null;
}

/**
 * Obtiene los datos del usuario actual desde /api/auth/me.
 * Usa el JWT almacenado en localStorage.
 */
async function getCurrentUser(): Promise<UserPublic> {
  const session = await apiFetch<SessionStatus>("/auth/me");

  if (!session.authenticated || !session.user) {
    throw new Error("No hay sesión activa");
  }

  return session.user;
}

// Uso:
const user = await getCurrentUser();
console.log(`Bienvenido, ${user.login}!`);
// → "Bienvenido, jmondon!"
```

### 5.2 Obtener stats del personaje

```typescript
// Ejemplo: Obtener los Characters del usuario para mostrar stats

interface Character {
  id: string;
  userId: string;
  name: string;
  className: "fighter" | "mage" | "rogue" | "ranger" | "barbarian";
  str: number;
  dex: number;
  int: number;
  con: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  currentHP: number;
  magicPoints: number;
  talents: string[];
  inventory: string[];
  spells: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Obtiene todos los Characters del usuario actual.
 * Retorna un array (puede tener entre 0 y 5 characters, uno por clase).
 */
async function getMyCharacters(userId: string): Promise<Character[]> {
  return apiFetch<Character[]>(`/player/characters/by-user/${userId}`);
}

/**
 * Obtiene un Character específico por clase.
 * Retorna null si el usuario no tiene un character de esa clase.
 */
async function getMyCharacterByClass(
  userId: string,
  className: string,
): Promise<Character | null> {
  return apiFetch<Character | null>(
    `/player/characters/by-user/${userId}/class/${className}`,
  );
}

// Uso completo:
const user = await getCurrentUser();
const characters = await getMyCharacters(user.id);

if (characters.length > 0) {
  for (const character of characters) {
    console.log(`${character.name} (${character.className})`);
    console.log(`HP: ${character.currentHP}/${character.maxHP}`);
    console.log(`STR: ${character.str} | DEX: ${character.dex} | INT: ${character.int} | CON: ${character.con}`);
    console.log(`Inventario: ${character.inventory.join(", ") || "vacío"}`);
  }
} else {
  console.log("No tienes personajes. Se creará uno en tu próximo login.");
}
```

### 5.3 Obtener datos combinados (Account + Character)

```typescript
// Ejemplo: Obtener Account completo + Character en paralelo

interface AccountUser {
  id: string;
  ftId: number;
  login: string;
  email: string;
  imageUrl: string | null;
  profileData: {
    firstName: string;
    lastName: string;
    displayName: string;
    cursusLevel: number;
    coalition: string | null;
    wallet: number;
    correctionPoints: number;
    approvedProjects: Array<{
      id: number;
      name: string;
      slug: string;
      finalMark: number | null;
    }>;
  };
}

/**
 * Obtiene el perfil completo: datos de Account + todos los Characters en paralelo.
 * Ideal para pantallas de "Perfil" o "Stats" del usuario.
 */
async function getFullProfile(userId: string) {
  // Lanzar ambas peticiones en paralelo — más rápido que secuencial
  const [account, characters] = await Promise.all([
    apiFetch<AccountUser>(`/users/${userId}`),
    apiFetch<Character[]>(`/player/characters/by-user/${userId}`),
  ]);

  return { account, characters };
}

// Uso:
const user = await getCurrentUser();
const { account, characters } = await getFullProfile(user.id);

console.log(`Nombre: ${account.profileData.displayName}`);
console.log(`Nivel 42: ${account.profileData.cursusLevel}`);
console.log(`Coalición: ${account.profileData.coalition ?? "Sin coalición"}`);
console.log(`Characters (${characters.length}/5):`);

for (const character of characters) {
  console.log(`  ${character.className}: HP ${character.currentHP}/${character.maxHP}`);
}
```

---

## 6. Integración Game Engine (Backend)

> Estos ejemplos son para el servicio de juego (`backend/game-logic/` o `backend/services/game/`).  
> El Game Engine se comunica **directamente** con el Player Service via HTTP (red Docker `service-net`).

### URL base

```typescript
// En el Game Engine
const PLAYER_SERVICE_URL = process.env.PLAYER_SERVICE_URL ?? "http://player:3000";
```

---

### 6.1 Leer stats al inicio de partida

```typescript
/**
 * Obtiene los stats del personaje al inicio de una partida.
 * Llamar esto cuando un jugador se conecta a una sala de juego.
 * El jugador elige con qué clase jugar; se carga ese character específico.
 *
 * @param userId - UUID del Account (viene del JWT: payload.sub)
 * @param className - Clase elegida por el jugador ("fighter", "mage", etc.)
 */
async function loadCharacterForGame(userId: string, className: string = "fighter"): Promise<Character> {
  const response = await fetch(
    `${PLAYER_SERVICE_URL}/characters/by-user/${userId}/class/${className}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to load character for user ${userId}`);
  }

  const character = await response.json();

  if (!character) {
    throw new Error(`User ${userId} has no ${className} character. They need to create one first.`);
  }

  return character;
}

// Uso en el game loop:
const character = await loadCharacterForGame(player.userId, player.selectedClass);

// Inicializar el player del game-logic con los stats de la BD
const gamePlayer = new Player({
  id: character.id,
  name: character.name,
  className: character.className,
  str: character.str,
  dex: character.dex,
  int: character.int,
  con: character.con,
  melee: character.melee,
  ranged: character.ranged,
  magic: character.magic,
  maxHP: character.maxHP,
  currentHP: character.currentHP,
  magicPoints: character.magicPoints,
  talents: character.talents,
  inventory: character.inventory,
  spells: character.spells,
});
```

---

### 6.2 Actualizar stats tras combate

```typescript
/**
 * Actualiza los stats del personaje tras un combate.
 * Solo envía los campos que cambiaron.
 *
 * @param characterId - UUID del Character (NO del Account)
 * @param updates - Campos a actualizar
 */
async function updateCharacterStats(
  characterId: string,
  updates: Partial<{
    str: number;
    dex: number;
    int: number;
    con: number;
    melee: number;
    ranged: number;
    magic: number;
    currentHP: number;
    magicPoints: number;
    talents: string[];
    inventory: string[];
    spells: string[];
  }>,
): Promise<void> {
  const response = await fetch(
    `${PLAYER_SERVICE_URL}/characters/${characterId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    },
  );

  if (!response.ok) {
    const error = await response.text();
    console.error(`[game] Failed to update character ${characterId}:`, error);
    throw new Error(`Character update failed: ${response.status}`);
  }
}

// Ejemplo: El personaje recibió daño
await updateCharacterStats(character.id, {
  currentHP: Math.max(0, character.currentHP - 15),
});

// Ejemplo: El personaje subió STR tras entrenar
await updateCharacterStats(character.id, {
  str: character.str + 1,
});

// Ejemplo: El personaje subió CON → el servicio recalcula maxHP automáticamente
await updateCharacterStats(character.id, {
  con: character.con + 2,
  // maxHP se recalcula a 15 + (newCon * 2) automáticamente
});
```

---

### 6.3 Actualizar inventario

```typescript
// ═══════════════════════════════════════════════════════════════════
// Ejemplo: El jugador obtuvo una espada al derrotar a un enemigo
// ═══════════════════════════════════════════════════════════════════

// Payload para PATCH /characters/:id
const inventoryUpdate = {
  inventory: [
    ...character.inventory,  // Items existentes
    "fire_sword",            // Nuevo item
  ],
};

await updateCharacterStats(character.id, inventoryUpdate);

// ═══════════════════════════════════════════════════════════════════
// Ejemplo: El jugador usó una poción de vida (se consume del inventario)
// ═══════════════════════════════════════════════════════════════════

const potionIndex = character.inventory.indexOf("health_potion");
if (potionIndex !== -1) {
  const updatedInventory = [...character.inventory];
  updatedInventory.splice(potionIndex, 1); // Remover UNA poción

  await updateCharacterStats(character.id, {
    inventory: updatedInventory,
    currentHP: Math.min(character.maxHP, character.currentHP + 20), // +20 HP
  });
}

// ═══════════════════════════════════════════════════════════════════
// Ejemplo: Payload JSON completo que enviaría el Game Engine
// ═══════════════════════════════════════════════════════════════════

/*
PATCH http://player:3000/characters/f7g8h9i0-...
Content-Type: application/json

{
  "currentHP": 25,
  "inventory": [
    "iron_sword",
    "leather_armor",
    "fire_sword"
  ]
}

Response 200 OK:
{
  "id": "f7g8h9i0-...",
  "userId": "a1b2c3d4-...",
  "name": "jmondon",
  "className": "fighter",
  "str": 7,
  "dex": 5,
  "int": 4,
  "con": 7,
  "melee": 2,
  "ranged": 0,
  "magic": 0,
  "maxHP": 29,
  "currentHP": 25,
  "magicPoints": 10,
  "talents": ["critical_strike"],
  "inventory": ["iron_sword", "leather_armor", "fire_sword"],
  "spells": [],
  "createdAt": "2026-02-16T10:00:00.000Z",
  "updatedAt": "2026-02-16T15:45:00.000Z"
}
*/
```

---

### 6.4 Otorgar experiencia y subir de nivel

> **Nota:** El campo `experience` y `level` no están en la entidad actual. Los añadimos aquí como ejemplo de cómo extenderla. Si necesitas level/XP, añade las columnas a `CharacterEntity`.

```typescript
// Propuesta: Enviar XP ganado como campo custom via PATCH
// (Requiere añadir campos 'level' y 'experience' a CharacterEntity)

// Por ahora, una alternativa es usar el campo 'talents' o 'inventory'
// para trackear progresión, o añadir un endpoint dedicado.

// ═══════════════════════════════════════════════════════════════════
// Ejemplo con los campos actuales: otorgar un talento como "level up"
// ═══════════════════════════════════════════════════════════════════

async function rewardAfterBattle(
  characterId: string,
  currentCharacter: Character,
  rewards: {
    newTalent?: string;
    newSpell?: string;
    lootItems?: string[];
  },
) {
  const updates: Record<string, unknown> = {};

  if (rewards.newTalent && !currentCharacter.talents.includes(rewards.newTalent)) {
    updates.talents = [...currentCharacter.talents, rewards.newTalent];
  }

  if (rewards.newSpell && !currentCharacter.spells.includes(rewards.newSpell)) {
    updates.spells = [...currentCharacter.spells, rewards.newSpell];
  }

  if (rewards.lootItems?.length) {
    updates.inventory = [...currentCharacter.inventory, ...rewards.lootItems];
  }

  // Restaurar HP al ganar
  updates.currentHP = currentCharacter.maxHP;

  if (Object.keys(updates).length > 0) {
    await updateCharacterStats(characterId, updates);
  }
}

// Uso:
await rewardAfterBattle(character.id, character, {
  newTalent: "shield_wall",
  lootItems: ["golden_ring", "health_potion"],
});
```

---

### 6.5 Ejemplo completo: fin de partida

```typescript
/**
 * Llamar al finalizar una partida.
 * Persiste todos los cambios del personaje en una sola petición.
 */
async function onGameEnd(
  characterId: string,
  gameResult: {
    won: boolean;
    finalHP: number;
    finalMP: number;
    itemsGained: string[];
    itemsLost: string[];
    talentsUnlocked: string[];
    spellsLearned: string[];
    statChanges?: Partial<{
      str: number;
      dex: number;
      int: number;
      con: number;
      melee: number;
      ranged: number;
      magic: number;
    }>;
  },
  currentCharacter: Character,
): Promise<void> {
  // Calcular inventario final
  let finalInventory = [...currentCharacter.inventory];
  for (const item of gameResult.itemsGained) {
    finalInventory.push(item);
  }
  for (const item of gameResult.itemsLost) {
    const idx = finalInventory.indexOf(item);
    if (idx !== -1) finalInventory.splice(idx, 1);
  }

  // Calcular talentos y spells finales
  const finalTalents = [
    ...new Set([...currentCharacter.talents, ...gameResult.talentsUnlocked]),
  ];
  const finalSpells = [
    ...new Set([...currentCharacter.spells, ...gameResult.spellsLearned]),
  ];

  // Construir payload — solo lo que cambió
  const updates: Record<string, unknown> = {
    currentHP: gameResult.won
      ? currentCharacter.maxHP  // Restaurar HP si ganó
      : Math.max(1, gameResult.finalHP),  // Mantener HP min 1
    magicPoints: gameResult.finalMP,
    inventory: finalInventory,
    talents: finalTalents,
    spells: finalSpells,
    ...gameResult.statChanges,
  };

  await updateCharacterStats(characterId, updates);
  console.log(
    `[game] Character ${characterId} updated after game (${gameResult.won ? "WIN" : "LOSS"})`,
  );
}

// Uso:
await onGameEnd(
  "f7g8h9i0-...",
  {
    won: true,
    finalHP: 12,
    finalMP: 3,
    itemsGained: ["fire_sword", "health_potion"],
    itemsLost: ["wooden_shield"],    // Se rompió durante el combate
    talentsUnlocked: ["berserker_rage"],
    spellsLearned: [],
    statChanges: { str: 8 },         // +1 STR por el combate intenso
  },
  currentCharacter,
);
```

**Payload JSON resultante que se envía:**

```json
{
  "currentHP": 29,
  "magicPoints": 3,
  "inventory": ["iron_sword", "leather_armor", "fire_sword", "health_potion"],
  "talents": ["critical_strike", "berserker_rage"],
  "spells": [],
  "str": 8
}
```

---

## 7. Manejo de Errores

### Tabla de errores comunes

| Código HTTP | Escenario | Causa | Solución |
|-------------|-----------|-------|----------|
| **401 Unauthorized** | Token expirado | JWT caducó (7d por defecto) | Redirigir a `/api/auth/login` |
| **401 Unauthorized** | Token inválido | Token manipulado o corrupto | Limpiar `localStorage` y re-autenticar |
| **404 Not Found** | Character no encontrado | `GET /characters/:id` con UUID inválido | Verificar el UUID |
| **200 + `[]`** | Usuario sin characters | `GET /characters/by-user/:userId` | Ningún character fue creado; reintentar login o crear manualmente |
| **409 Conflict** | Character duplicado | `POST /characters` con userId + className que ya existe | Ya tiene un character de esa clase; ignorar |
| **500 Internal** | Accounts Service caído | Auth no pudo contactar a Accounts |  Revisar logs del container `users` |
| **503 Service Unavailable** | Player Service caído | Auth no pudo contactar a Player | El account se crea bien; el character se crea en el siguiente login |

### Código de manejo de errores (Frontend)

```typescript
/**
 * Wrapper con manejo de errores específicos del proyecto.
 */
async function safeFetch<T>(path: string): Promise<{ data: T | null; error: string | null }> {
  try {
    const data = await apiFetch<T>(path);
    return { data, error: null };
  } catch (err: any) {
    const message = err.message ?? "Error desconocido";

    if (message.includes("401")) {
      // Token expirado → redirigir al login
      window.location.href = "/api/auth/login";
      return { data: null, error: "Sesión expirada" };
    }

    if (message.includes("404")) {
      return { data: null, error: "Recurso no encontrado" };
    }

    console.error("[api]", message);
    return { data: null, error: message };
  }
}

// Uso:
const { data: character, error } = await safeFetch<Character>(
  `/player/characters/by-user/${userId}`,
);

if (error) {
  showToast(`Error: ${error}`);
} else if (!character) {
  showToast("No tienes personaje. Inicia sesión de nuevo.");
} else {
  renderCharacterPanel(character);
}
```

### ¿Qué hacer si el usuario no tiene personaje?

Esto puede pasar si el Player Service estaba caído durante el primer login:

```typescript
/**
 * Garantiza que el usuario tenga un character.
 * Si no existe, intenta crearlo via el Player Service.
 */
async function ensureCharacterExists(userId: string, login: string): Promise<Character> {
  // Intentar obtener el character existente
  const existing = await apiFetch<Character | null>(
    `/player/characters/by-user/${userId}`,
  );

  if (existing) return existing;

  // No existe → crear uno nuevo (fallback)
  console.warn(`[game] Character missing for ${userId}, creating...`);

  const created = await apiFetch<Character>("/player/characters", {
    method: "POST",
    body: JSON.stringify({
      userId,
      name: login,
      className: "fighter",  // Clase por defecto
    }),
  });

  return created;
}
```

---

## 8. FAQ y Troubleshooting

### ❓ ¿Por qué `/api/auth/me` no devuelve los stats del RPG?

**Diseño intencional.** El Auth Service solo conoce la identidad (Account). Los stats viven en el Player Service. Para obtener ambos, haz dos peticiones en paralelo:

```typescript
const [session, character] = await Promise.all([
  apiFetch<SessionStatus>("/auth/me"),
  apiFetch<Character | null>(`/player/characters/by-user/${userId}`),
]);
```

### ❓ ¿Cómo sé el `userId` para pedir el character?

El `userId` es el campo `sub` del JWT. Cuando llamas a `/api/auth/me`, el campo `user.id` es ese UUID:

```typescript
const session = await apiFetch<SessionStatus>("/auth/me");
const userId = session.user!.id;  // Este es el UUID del Account
```

### ❓ ¿El Game Engine necesita un JWT?

**No para comunicación interna.** El Game Engine habla directamente con el Player Service via la red Docker (`http://player:3000`). No necesita autenticación JWT porque nunca pasa por el Gateway público.

Solo el **frontend** necesita JWT (para peticiones que pasan por el Gateway/Proxy).

### ❓ ¿Cómo verifico que los servicios están corriendo?

```bash
# Health checks (no requieren autenticación)
curl https://localhost:8443/api/users/health -k
curl https://localhost:8443/api/player/health -k
curl https://localhost:8443/api/auth/health -k

# Respuesta esperada:
# {"status":"ok","service":"accounts","timestamp":1708084800000}
# {"status":"ok","service":"player","timestamp":1708084800000}
# {"status":"ok","service":"auth","timestamp":1708084800000}
```

### ❓ ¿Cómo reseteo las bases de datos?

```bash
# Parar todo y borrar volúmenes (DESTRUYE DATOS)
docker compose down -v

# Volver a levantar — las tablas se crean automáticamente (DB_SYNC=true)
make
```

### ❓ ¿Cómo cambio la clase del personaje?

No se cambia la clase de un character existente. En su lugar, el usuario **crea un nuevo character** de la clase deseada:

```typescript
// Crear un mage para el usuario
await apiFetch("/player/characters", {
  method: "POST",
  body: JSON.stringify({
    userId,
    name: login,
    className: "mage",
  }),
});
// El mage se crea con stats iniciales de mage.
// El fighter sigue existiendo con su propio progreso.
```

> Cada usuario puede tener hasta **5 characters** (uno por clase: fighter, mage, rogue, ranger, barbarian). Los stats y progreso de cada character son independientes.

### ❓ ¿Qué IDs uso para `talents`, `inventory` y `spells`?

Los IDs corresponden a los catálogos en `backend/game-logic/data/`:

| Archivo | Campos clave | Ejemplo de ID |
|---------|-------------|---------------|
| `talents.json` | `id`, `name`, `description` | `"critical_strike"` |
| `weapons.json` | `id`, `name`, `damage`, `type` | `"iron_sword"` |
| `spells.json` | `id`, `name`, `manaCost`, `damage` | `"fireball"` |
| `buffs.json` | `id`, `name`, `duration`, `effect` | `"strength_boost"` |

Consulta esos archivos JSON para ver todos los items disponibles.

---

> **¿Tienes dudas?** Abre un issue o pregunta en el canal del equipo.  
> **¿Quieres entender la arquitectura de fondo?** Lee [`ARCHITECTURE_AND_DB.md`](ARCHITECTURE_AND_DB.md).

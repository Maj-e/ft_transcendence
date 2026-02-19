# 🔍 Análisis de Integración Frontend-Backend

**Fecha:** 16 de febrero de 2026  
**Estado:** Revisión exhaustiva completada  
**Autor:** Análisis técnico post-merge

---

## 📋 Resumen Ejecutivo

Tras la fusión de ramas, se ha identificado que **el frontend NO está utilizando el sistema de Lobby Manager** implementado en el backend. Existen dos sistemas paralelos que no se comunican entre sí:

- **Sistema Legacy**: Usado actualmente por el frontend (un solo juego compartido)
- **Sistema Nuevo (Lobby)**: Implementado en backend pero sin integración con frontend

**Impacto:** El sistema actual funciona para demos, pero no soporta múltiples juegos simultáneos ni gestión de lobbies adecuada.

---

## ❌ Problema Principal: Desconexión Total Entre Sistemas

### Frontend (`useMultiplayer.ts` + `Game.tsx`)
- ✅ Llama a `/api/game/create`, `/api/game/join`, `/api/game/start`
- ✅ Usa polling REST cada 1.5 segundos para obtener el estado
- ❌ Gestiona un sistema de "juego único" compartido
- ❌ No tiene concepto de `lobbyId`
- ❌ No envía headers de autenticación (`x-user-id`)

### Backend (`LobbyController` + `LobbyManager`)
- ✅ Expone `/lobby/create`, `/lobby/join`, `/lobby/select-character`, `/lobby/ready`, `/lobby/start`
- ✅ Sistema completo de gestión de lobbies con múltiples salas
- ✅ Integración con `GameInstance` para crear juegos individuales
- ❌ **NO está conectado al frontend (código huérfano)**

---

## 🏗️ Arquitectura Actual

```
┌─────────────────────────────────────────────────────────┐
│                      FRONTEND                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Game.tsx ─────► useMultiplayer.ts                      │
│                         │                                │
│                         ▼                                │
│              buildUrl('/api/game/...')                   │
│                                                          │
└──────────────────────────┬───────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                      GATEWAY                             │
│  (Proxy Middleware)                                      │
│  /api/game/* → http://game:3000                         │
└──────────────────────────┬───────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  GAME-SERVICE                            │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────────┐    ┌────────────────┐             │
│  │ GameController  │    │ LobbyController│             │
│  │ (LEGACY)        │    │ (NUEVO)        │             │
│  ├─────────────────┤    ├────────────────┤             │
│  │ /create      ✓  │    │ /lobby/create ✗│             │
│  │ /join        ✓  │    │ /lobby/join   ✗│             │
│  │ /start       ✓  │    │ /lobby/start  ✗│             │
│  │ /state       ✓  │    │ /lobby/ready  ✗│             │
│  │ /action      ✓  │    └────────────────┘             │
│  └─────────────────┘                                    │
│           │                     │                        │
│           ▼                     ▼                        │
│  ┌─────────────────┐    ┌────────────────┐             │
│  │  GameService    │    │  LobbyManager  │             │
│  │  (1 juego)      │    │  (N lobbies)   │             │
│  └─────────────────┘    └────────────────┘             │
│           │                     │                        │
│           ▼                     ▼                        │
│  [TurnManager único]    [GameInstance por lobby]        │
│                                                          │
└─────────────────────────────────────────────────────────┘

✓ = Frontend lo usa
✗ = Frontend NO lo usa (código huérfano)
```

---

## 📊 Detalles de la Desconexión

### 1. Endpoints que Usa el Frontend

**Archivo:** `frontend/src/pages/Game/useMultiplayer.ts`

```typescript
✓ POST /api/game/create    → Crea un juego (sistema legacy)
✓ POST /api/game/join      → Se une al juego
✓ GET  /api/game/state     → Polling del estado
✓ POST /api/game/start     → Inicia el juego
✓ POST /api/game/action    → Envía acciones
```

### 2. Endpoints del Lobby (NO USADOS por el Frontend)

**Archivo:** `backend/game-service/src/lobby/lobby.controller.ts`

```typescript
✗ POST /lobby/create              → Crea un lobby
✗ POST /lobby/join                → Jugador se une al lobby
✗ POST /lobby/select-character    → Selecciona personaje
✗ POST /lobby/ready               → Marca como listo
✗ POST /lobby/start               → Inicia el juego desde el lobby
✗ GET  /lobby                     → Lista lobbies disponibles
```

### 3. Arquitectura Dual en el Backend

#### Sistema Legacy (`game.controller.ts` + `game.service.ts`)

```typescript
class GameService {
  private turnManager: TurnManager;  // UN SOLO TurnManager global
  private nextPlayerId = 1;
  private gameId: string;            // UN SOLO gameId
  private playerClasses = {};
  private started = false;
}
```

**Estado:**
- ✅ Expuesto en el controlador
- ✅ El frontend lo usa actualmente
- ❌ **No soporta múltiples juegos simultáneos**
- ❌ Todos los jugadores van al mismo juego

#### Sistema Nuevo (`lobby.manager.ts` + `game.instance.ts`)

```typescript
class LobbyManager {
  private lobbies = new Map<string, Lobby>();  // Múltiples lobbies
  
  startGame(lobbyId: string) {
    const gameId = randomUUID();
    const game = new GameInstance(gameId, players);
    this.gameService.registerGame(gameId, game);  // Múltiples juegos
  }
}

class GameService {
  private games = new Map<string, GameInstance>();  // ← Nuevo sistema
}
```

**Estado:**
- ✅ Soporta múltiples lobbies
- ✅ Crea instancias de juego independientes
- ❌ **No está conectado al frontend**
- ❌ Las rutas no están expuestas correctamente

---

## 🔧 Problemas Específicos Identificados

### A. Flujo del Lobby en `LobbyScreen.tsx`

**Problema:** Llama a endpoints incorrectos

```tsx
// frontend/src/pages/Game/Game.tsx línea 1040
onCreateRoom={() => mpActions.createGame(playerName, selectedClass)}
onJoinRoom={(roomId) => mpActions.joinGame(roomId, playerName, selectedClass)}
```

Estos métodos llaman a:

```typescript
// useMultiplayer.ts
const createGame = async () => {
  const res = await fetch(buildUrl('/api/game/create'), { ... });
  // ❌ Debería llamar a /api/lobby/create
}

const joinGame = async (gameId: string, ...) => {
  const res = await fetch(buildUrl('/api/game/join'), { ... });
  // ❌ Debería llamar a /api/lobby/join con { lobbyId, name }
}
```

### B. Falta el Concepto de `lobbyId` en el Frontend

**Backend trabaja con:**
- `lobbyId` (UUID del lobby) ← Fase de espera
- `gameId` (UUID del juego) ← Después de start

**Frontend solo maneja:**
- `gameId` (asume único y compartido)

### C. Sistema de Autenticación Inconsistente

**Backend requiere:**

```typescript
// backend/game-service/src/lobby/lobby.controller.ts
private extractUserId(headers: any): string {
  const userId = headers['x-user-id'] || headers['authorization']?.split(' ')[1];
  if (!userId) {
    throw new BadRequestException('UserId is required in headers (X-User-Id)');
  }
  return userId;
}
```

**Frontend NO envía:**

```typescript
// frontend/src/pages/Game/useMultiplayer.ts
const res = await fetch(buildUrl('/api/game/join'), {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  // ❌ No envía x-user-id ni authorization
});
```

### D. Diferencias en Estructura de Datos

**Backend Lobby Player:**

```typescript
interface LobbyPlayer {
  id: string;                      // userId (de headers)
  name: string;
  ready: boolean;
  selectedCharacterId?: string;    // Se selecciona después
}
```

**Frontend Expected:**

```typescript
interface LobbyPlayer {
  id: string | number;
  name: string;
  classType: string;               // ← Diferencia
}
```

---

## 🎯 Plan de Acción

### ⭐ OPCIÓN A: Migrar al Sistema de Lobby (RECOMENDADO)

**Ventajas:**
- ✅ Sistema más robusto y escalable
- ✅ Soporte para múltiples juegos simultáneos
- ✅ Mejor gestión del ciclo de vida del lobby
- ✅ Preparado para WebSockets
- ✅ Código backend ya implementado y testeado

**Desventajas:**
- ⚠️ Requiere cambios en frontend (2-3 días de trabajo)

#### Tareas Backend

**1. Exponer rutas del Lobby en el Gateway**

**Archivo:** `backend/gateway/src/services/registry.service.ts`

```typescript
// Añadir entrada para lobby
{
  key: 'lobby',
  basePath: '/api/lobby',
  target: env.GAME_SERVICE_URL ?? 'http://game:3000',
}
```

**2. Configurar app.module.ts**

**Archivo:** `backend/game-service/src/app.module.ts`

Ya está configurado correctamente:
```typescript
controllers: [LobbyController],
providers: [LobbyManager],
```

**3. (Opcional) Implementar WebSocket**

Para notificaciones en tiempo real cuando:
- Un jugador se une al lobby
- Un jugador selecciona personaje
- Un jugador marca "ready"
- El host inicia el juego

#### Tareas Frontend

**1. Actualizar `useMultiplayer.ts`**

**Archivo:** `frontend/src/pages/Game/useMultiplayer.ts`

```typescript
// CAMBIAR ESTOS ENDPOINTS:
POST /api/game/create  → POST /api/lobby/create
POST /api/game/join    → POST /api/lobby/join

// AÑADIR NUEVOS:
POST /api/lobby/select-character
POST /api/lobby/ready
POST /api/lobby/start  → Devuelve { gameId }

// MANTENER (pero con gameId específico):
GET  /api/game/:gameId/state
POST /api/game/:gameId/action
```

**2. Añadir gestión de userId**

```typescript
// Generar o obtener userId (puede ser temporal o del sistema auth)
const userId = getUserId(); // localStorage, auth context, etc.

// Incluir en todas las peticiones al lobby
headers: {
  'Content-Type': 'application/json',
  'X-User-Id': userId,
}
```

**3. Implementar flujo completo del lobby**

```typescript
// Nuevo flujo:
// 1. Crear lobby → obtener lobbyId
// 2. Otros se unen con lobbyId
// 3. Seleccionar personaje/clase
// 4. Marcar ready
// 5. Host hace start → obtener gameId
// 6. Cambiar a fase playing con gameId
```

**4. Actualizar `LobbyScreen.tsx`**

Mostrar:
- Estado "ready" de cada jugador
- Indicador del host
- Clase/personaje seleccionado
- Botón "Ready" para cada jugador
- Botón "Start" solo visible para el host cuando todos estén ready

**5. Gestionar transición lobby → game**

```typescript
// Cuando el start devuelve gameId:
const { gameId, players } = await startLobby(lobbyId);
// Cambiar del polling del lobby al polling del game:
setGameId(gameId);
setPhase('playing');
// Polling ahora hace GET /api/game/{gameId}/state
```

#### Código de Ejemplo - Frontend

**Nuevo `useMultiplayer.ts` (parcial):**

```typescript
// Estado
const [lobbyId, setLobbyId] = useState<string | null>(null);
const [gameId, setGameId] = useState<string | null>(null);
const [userId] = useState(() => generateUserId());

// Crear lobby
const createLobby = async () => {
  const res = await fetch(buildUrl('/api/lobby/create'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
    },
  });
  const data = await res.json();
  setLobbyId(data.id);
  return data.id;
};

// Unirse al lobby
const joinLobby = async (lobbyId: string, name: string) => {
  const res = await fetch(buildUrl('/api/lobby/join'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
    },
    body: JSON.stringify({ lobbyId, name }),
  });
  return await res.json();
};

// Seleccionar personaje
const selectCharacter = async (lobbyId: string, characterId: string) => {
  const res = await fetch(buildUrl('/api/lobby/select-character'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
    },
    body: JSON.stringify({ lobbyId, playerId: userId, characterId }),
  });
  return await res.json();
};

// Marcar ready
const setReady = async (lobbyId: string, ready: boolean) => {
  const res = await fetch(buildUrl('/api/lobby/ready'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
    },
    body: JSON.stringify({ lobbyId, playerId: userId, ready }),
  });
  return await res.json();
};

// Iniciar juego
const startGame = async (lobbyId: string) => {
  const res = await fetch(buildUrl('/api/lobby/start'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lobbyId }),
  });
  const data = await res.json();
  setGameId(data.gameId);
  return data;
};

// Polling del juego (una vez iniciado)
const pollGameState = async (gameId: string) => {
  const res = await fetch(buildUrl(`/api/game/${gameId}/state`));
  return await res.json();
};
```

---

### 🔄 OPCIÓN B: Mantener Sistema Legacy

**Ventajas:**
- ✅ Menos cambios inmediatos
- ✅ El frontend ya funciona

**Desventajas:**
- ❌ No soporta múltiples juegos
- ❌ Código del Lobby queda sin usar
- ❌ Menos escalable
- ❌ Deuda técnica

#### Tareas

**Backend:**
- [ ] Eliminar o comentar: `LobbyController`, `LobbyManager`, `Lobby`, `GameInstance`
- [ ] Documentar limitaciones en README
- [ ] Implementar WebSocket en `GameController` actual (opcional)

**Frontend:**
- [ ] Documentar que solo soporta un juego a la vez
- [ ] Considerar implementar queue de espera

---

### ⚠️ OPCIÓN C: Sistema Híbrido (NO RECOMENDADO)

Mantener ambos sistemas causará:
- ❌ Confusión en el código
- ❌ Duplicación de lógica
- ❌ Bugs difíciles de rastrear
- ❌ Mayor complejidad de mantenimiento
- ❌ Peor experiencia de desarrollo

---

## 📝 Checklist para Migración (Opción A)

### Backend
- [ ] Añadir ruta `/api/lobby` en `registry.service.ts`
- [ ] Verificar que todos los endpoints del `LobbyController` funcionen
- [ ] Ejecutar tests: `node test-lobby-quick.js` y `node test-lobby-flow.js`
- [ ] (Opcional) Implementar WebSocket gateway

### Frontend
- [ ] Generar/obtener `userId` en el cliente
- [ ] Refactorizar `useMultiplayer.ts` para usar endpoints de lobby
- [ ] Añadir header `X-User-Id` en todas las peticiones
- [ ] Actualizar tipos: añadir `lobbyId` separado de `gameId`
- [ ] Modificar `LobbyScreen.tsx` para mostrar estado "ready"
- [ ] Añadir botón "Ready" para cada jugador
- [ ] Gestionar transición `lobbyId` → `gameId` después de start
- [ ] Actualizar polling para usar `/api/game/:gameId/state`

### Integración
- [ ] Probar flujo completo con 2+ navegadores
- [ ] Verificar que múltiples lobbies funcionan simultáneamente
- [ ] Testear reconexión de jugadores
- [ ] Documentar el nuevo flujo en GAME-Front-Back-Integration.md

---

## 🧪 Tests Disponibles

El backend ya tiene tests de integración que demuestran que el sistema de lobby funciona:

```bash
# Backend game-service
cd backend/game-service

# Test rápido del lobby
node test-lobby-quick.js

# Test completo del flujo
node test-lobby-flow.js

# Test de integración completa
node test-full-integration.js
```

**Estos tests llaman directamente a los endpoints del lobby**, pero no hay tests que conecten con el frontend.

---

## 📚 Archivos Clave para Revisar

### Backend
- `backend/game-service/src/lobby/lobby.controller.ts` - Endpoints del lobby
- `backend/game-service/src/lobby/lobby.manager.ts` - Lógica del lobby
- `backend/game-service/src/lobby/lobby.entity.ts` - Entidad Lobby
- `backend/game-service/src/game/game.instance.ts` - Instancia de juego por lobby
- `backend/game-service/src/game/game.service.ts` - Servicio (sistemas legacy + nuevo)
- `backend/gateway/src/services/registry.service.ts` - Configuración de rutas

### Frontend
- `frontend/src/pages/Game/useMultiplayer.ts` - Hook de multiplayer
- `frontend/src/pages/Game/Game.tsx` - Componente principal
- `frontend/src/pages/Game/LobbyScreen.tsx` - UI del lobby
- `frontend/src/lib/api.ts` - Configuración de API

### Documentación
- `docs/BACKEND_MISSING_FEATURES.md` - Features pendientes
- `docs/MULTIPLAYER_TODO.md` - Todo list de multiplayer
- `docs/GAME-Front-Back-Integration.md` - Guía de integración

---

## 🤝 Recomendación Final

**Opción A (Migrar al sistema de Lobby)** es la mejor opción por:

1. **El código backend ya está hecho** - Solo falta conectarlo
2. **Soporta múltiples juegos** - Esencial para escalabilidad
3. **Mejor arquitectura** - Separación de concerns (lobby vs game)
4. **Tests disponibles** - El backend está testeado
5. **Preparado para WebSocket** - Evolución natural del sistema

**Estimación de tiempo:**
- Backend (rutas en gateway): 1-2 horas
- Frontend (refactor useMultiplayer): 4-6 horas
- Frontend (UI del lobby): 3-4 horas
- Testing e integración: 4-6 horas
- **Total: 2-3 días de trabajo**

---

## 💡 Siguiente Paso Sugerido

1. **Discutir con el equipo** qué opción elegir (A o B)
2. **Si eligen A:** Empezar por el backend (añadir ruta en gateway)
3. **Probar con Postman** que los endpoints del lobby funcionan desde el gateway
4. **Después:** Proceder con cambios en frontend

---

## 📞 Contacto

Para cualquier duda sobre esta revisión o el plan de migración, contactar con el equipo de desarrollo.

**Documento generado:** 16 de febrero de 2026

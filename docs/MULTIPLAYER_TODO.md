# MULTIPLAYER — Lo que falta

Estado actual y lo que hay que hacer para que dos personas puedan jugar entre sí.

---

## Lo que YA funciona

| Componente | Estado | Ubicación |
|------------|--------|-----------|
| **Socket.IO client** | ✅ Configurado | `frontend/src/lib/socket.ts` |
| **Proxy WebSocket** | ✅ nginx encamina `/socket.io/` → gateway | `backend/proxy/nginx.conf` |
| **Gateway WS proxy** | ✅ Reenvía WebSocket a microservicios | `backend/gateway/` |
| **Ejemplo WS (prueba)** | ✅ NestJS Gateway funcional | `backend/services/prueba/src/prueba.gateway.ts` |
| **GameEngine** | ✅ Lógica completa (turnos, combate, spells, movement, AI) | `frontend/src/pages/Game/GameEngine.ts` |
| **Frontend Game UI** | ✅ Canvas 3D, paneles, HUD, animaciones | `frontend/src/pages/Game/Game.tsx` |

> La infraestructura de red (proxy → gateway → servicios) ya está lista.
> El `GameEngine` tiene TODA la lógica de juego implementada.
> Solo falta mover la lógica al servidor y conectar los clientes.

---

## Lo que FALTA

### 1. Servicio backend `game` (nuevo microservicio)

Crear `backend/services/game/` siguiendo la misma estructura que `prueba/`:

```
backend/services/game/
├── Dockerfile
├── Dockerfile.dev
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts              # NestJS bootstrap
    ├── game.module.ts        # Module
    ├── game.gateway.ts       # WebSocket gateway (socket.io)
    ├── game.service.ts       # Lógica de partidas
    ├── game.engine.ts        # GameEngine adaptado (copiar de frontend)
    └── game.types.ts         # Tipos compartidos
```

**Qué hace:**
- Ejecuta `GameEngine` en el servidor (NO en el frontend)
- El servidor es la **autoridad** del estado del juego
- Valida cada acción del jugador antes de aplicarla
- Broadcast del nuevo `GameState` a todos los clientes de la partida

### 2. Eventos WebSocket necesarios

```
Cliente → Servidor:
  "createGame"     { playerName, classType }         → Crea sala, devuelve gameId
  "joinGame"       { gameId, playerName, classType }  → Unirse a sala existente
  "move"           { gameId, playerId, target: {x,y} }
  "attack"         { gameId, playerId, targetId, skill }
  "castSpell"      { gameId, playerId, spellId, targetId? }
  "endTurn"        { gameId, playerId }

Servidor → Cliente:
  "gameCreated"    { gameId }
  "playerJoined"   { player }
  "gameState"      { ...GameState completo }
  "gameStarted"    { }
  "turnChanged"    { currentPlayerId }
  "attackResult"   { AttackResult }
  "gameOver"       { winner }
  "error"          { message }
```

### 3. Lobby / Matchmaking

En el frontend, antes de la fase `nameEntry`:

- **Crear partida**: Genera un código/gameId, espera a que se una otro jugador
- **Unirse a partida**: Introduce el código de la sala
- O **matchmaking automático**: Cola que empareja 2 jugadores

Puede ser una nueva fase en Game.tsx: `'lobby'` antes de `'nameEntry'`.

### 4. Estado server-side (Game Rooms)

En `game.service.ts`:

```typescript
// Mapa de partidas activas
Map<string, {
  engine: GameEngine;       // Instancia del motor de juego
  players: Map<string, {    // socketId → info del jugador
    socketId: string;
    playerId: number;
    name: string;
  }>;
  createdAt: Date;
}>
```

- Limpiar partidas inactivas (timeout 30min)
- Máximo 2-4 jugadores por partida
- AI puede rellenar slots vacíos si se quiere

### 5. Adaptar el frontend

Cambiar `Game.tsx` para que en modo multijugador:

**Antes (actual — todo local):**
```tsx
// El frontend ejecuta el motor directamente
engineRef.current.movePlayer(playerId, target);
setGameState(engineRef.current.getSnapshot());
```

**Después (multijugador):**
```tsx
// El frontend solo ENVÍA la intención
socket.emit("move", { gameId, playerId, target: { x, y } });

// Y ESCUCHA el resultado del servidor
socket.on("gameState", (newState) => {
  setGameState(newState);
});
```

- Mantener el modo single-player (local) como opción
- En modo multi: deshabilitar controles cuando NO es tu turno
- Mostrar indicador de "esperando al otro jugador..."

### 6. Añadir al docker-compose

```yaml
game:
  build:
    context: ./backend/services/game
    dockerfile: Dockerfile.dev
  container_name: game
  volumes:
    - ./backend/services/game:/app
    - /app/node_modules
  networks:
    - service-net
```

Y en el gateway, añadir el proxy para el servicio game.

### 7. Chat en tiempo real

El `ChatPanel.tsx` ya existe como placeholder. Conectarlo:

```tsx
// En ChatPanel.tsx
socket.emit("chatMessage", { gameId, playerName, message });
socket.on("chatMessage", ({ playerName, message }) => {
  setMessages(prev => [...prev, { playerName, message }]);
});
```

---

## Orden recomendado de implementación

| Paso | Tarea | Dificultad |
|------|-------|------------|
| 1 | Copiar `GameEngine.ts` → `backend/services/game/src/game.engine.ts` | Fácil |
| 2 | Crear el microservicio con NestJS (como prueba) | Medio |
| 3 | Implementar eventos WebSocket básicos (create/join/move/attack/endTurn) | Medio |
| 4 | Añadir al docker-compose y gateway | Fácil |
| 5 | Adaptar Game.tsx para modo multi (emit en vez de llamar engine directo) | Medio |
| 6 | Lobby UI (crear/unirse a partida) | Fácil |
| 7 | Chat real (conectar ChatPanel a WebSocket) | Fácil |
| 8 | Testing con 2 browsers | — |

---

## Notas técnicas

- **Server-authoritative**: El servidor SIEMPRE valida las acciones. El cliente no puede hacer trampa.
- **No duplicar lógica**: El `GameEngine` se mueve al backend. El frontend solo renderiza.
- **Latencia**: Para juego por turnos, la latencia no es crítica. No hace falta prediction/reconciliation.
- **Reconexión**: Si un jugador se desconecta, guardar el estado y permitirle reconectarse al gameId.
- **Tipos compartidos**: Los tipos en `types.ts` y `gameData.ts` se pueden mover a `shared/` para usar en front y back.

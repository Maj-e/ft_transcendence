# Frontend vs Backend — Guía de responsabilidades y flujo

---

## Quién hace qué: Frontend vs Backend

### Lo que estás haciendo MAL (pero es normal al empezar)

1. **Validar si un movimiento es legal** → eso lo debe hacer el backend (`Game.movePlayer()` ya comprueba límites, casilla vacía, AP > 0)
2. **Decidir el tamaño del grid** → el backend crea el `Game(map)` con un mapa; el frontend recibe esa información
3. **Calcular pathfinding (BFS)** → el backend debería validar el destino; el frontend solo anima
4. **Generar posición inicial del jugador** → el backend ya tiene `generateRandomPosition()`

### La regla de oro

> **El backend es la VERDAD. El frontend es el ESPEJO.**
>
> - El backend **decide** (valida, calcula, modifica estado)
> - El frontend **pide** (envía intenciones) y **muestra** (renderiza lo que el backend le dice)

### Tabla de responsabilidades

| Acción | Frontend (Game.tsx) | Backend (game-logic + servicio) |
|--------|----------------------|-------------------------------|
| Elegir tamaño de grid | Mostrar selector al usuario, enviar elección | Crear `Game(map)` con ese tamaño, devolver mapa |
| Crear jugador | Formulario nombre + clase, enviar al back | `addPlayer(name, type)` → valida nombre, genera posición, devuelve estado |
| Dibujar tablero | Recibir `map[][]` del back y renderizarlo | Enviar mapa al front |
| Mover jugador | Click destino → enviar `{playerId, target: {x,y}}` | `movePlayer()` → valida, mueve, resta AP → devuelve nuevo estado |
| Atacar | Click objetivo → enviar `{attackerId, targetId}` | `combat.attackPlayer()` → tira dados, calcula daño → devuelve resultado |
| Animar movimiento | Interpolar posición visual (lo que ya haces) | No le importa la animación |
| Mostrar stats/HP/AP | Leer del estado que envía el back | Enviar estado actualizado después de cada acción |
| Fin de turno | Botón "pasar turno" o auto cuando AP=0 | `tickBuffs()`, `recomputeStats()`, reset AP, `updateDeadPlayers()` |

### ¿Qué SÍ puede hacer el frontend por su cuenta?

- **Animaciones** (movimiento casilla-a-casilla, efectos visuales)
- **Resaltado visual** de casillas válidas (puede pre-calcular qué casillas están a distancia ≤ `movement` para feedback inmediato, pero el back tiene la última palabra)
- **UI** (paneles, botones, colores, cámara)
- **Selección/deselección** de jugador (es solo estado visual)

---

## Infraestructura existente

```
Navegador ──HTTPS──► Nginx (proxy:8443)
                         │
                         ├── /         → frontend (React)
                         ├── /api/*    → gateway:3000 → microservicios
                         └── /socket.io → gateway:3000 → WebSocket de microservicios
```

El gateway ya tiene registrado un servicio `game` en `/api/game` → `http://game:3000`.
Ese servicio **no existe aún** como contenedor, pero el slot ya está reservado en `registry.ts`.

### HTTP vs WebSocket

| Cuándo | Protocolo | Por qué |
|--------|-----------|---------|
| Crear partida, unirse | **HTTP REST** (`/api/game/*`) | Son acciones puntuales |
| Movimiento, ataque, turnos | **WebSocket** (`socket.io`) | Necesitas tiempo real y que todos los jugadores vean los cambios |

`socket.ts` y el proxy de WebSocket en nginx y gateway **ya están listos**.
Solo falta crear el servicio `game` en el backend.

---

## Flujo de una partida completa

```
1. USUARIO ABRE LA PÁGINA
   Frontend ←── renderiza menú inicial

2. CREAR PARTIDA
   Frontend ──POST /api/game/create──► Backend Game Service
             { mapSize: 20 }
   Frontend ◄── { gameId, map: number[][] }
   Frontend ←── renderiza tablero con el mapa recibido

3. UNIRSE / CREAR JUGADOR
   Frontend ──POST /api/game/:id/join──► Backend
             { name: "Chanin", class: "ranger" }
   Frontend ◄── { player: { id, name, position, class, stats, weapon, ... } }
   Frontend ←── renderiza jugador en la posición que dice el back

4. TURNO DEL JUGADOR (WebSocket para tiempo real)
   Frontend ──ws: "move"──► Backend
             { playerId: 0, target: {x: 5, y: 3} }
   Backend valida → mueve → responde
   Frontend ◄── ws: "gameState" { players: [...], currentTurn: ... }
   Frontend ←── anima movimiento hasta la posición nueva

   Frontend ──ws: "attack"──► Backend
             { attackerId: 0, targetId: 1 }
   Backend tira dados → calcula → responde
   Frontend ◄── ws: "attackResult" { hit: true, damage: 7, targetHP: 18, roll: 15 }
   Frontend ←── anima ataque + muestra daño

5. FIN DE TURNO
   Backend automáticamente: tickBuffs, recomputeStats, resetAP
   Frontend ◄── ws: "turnEnd" { nextPlayer: 1, updatedPlayers: [...] }

6. FIN DE PARTIDA
   Backend detecta 1 jugador vivo
   Frontend ◄── ws: "gameOver" { winner: { id, name } }
```

---

## Lo que te falta por hacer (en orden)

1. **Crear el microservicio `backend/services/game/`** (como `prueba/` pero con la lógica de `game-logic/`)
2. **Exponer endpoints REST**: `POST /create`, `POST /:id/join`
3. **Exponer eventos WebSocket**: `move`, `attack`, `endTurn` (como `prueba.gateway.ts` pero con lógica real)
4. **En el frontend**: reemplazar la lógica local por llamadas al backend
   - `handleStart` → `POST /api/game/:id/join` en vez de crear el player localmente
   - `handleCellClick` (mover) → `socket.emit("move", ...)` en vez de `computePath` + `setMovingPath`
   - El pathfinding/animación se queda en el front, pero el destino final lo valida el back

### Lo que ya tienes que NO debes tirar

- La animación casilla-a-casilla → **se queda** en el frontend
- El renderizado 3D del tablero → **se queda** pero los datos (mapa, posiciones) vendrán del back
- La selección/deselección visual → **se queda**
- `computePath` → **puede quedarse** para la animación visual, pero el back decide si el movimiento es válido

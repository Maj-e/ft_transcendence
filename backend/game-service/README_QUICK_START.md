# 🎮 Guía Rápida - Sistema de Lobby y Partidas

## ⚡ Inicio Rápido

### 1. Iniciar el servidor
```bash
cd backend/game-service
npm run start:dev
```

### 2. Ejecutar test completo
```bash
npm run test:lobby
```

### 3. O ejecutar test rápido
```bash
npm run test:lobby:quick
```

## 📁 Archivos Clave

```
backend/game-service/
├── src/
│   ├── lobby/
│   │   ├── lobby.controller.ts    # API REST del lobby
│   │   ├── lobby.manager.ts       # Lógica de lobby
│   │   ├── lobby.entity.ts        # Entidad lobby
│   │   └── lobby.types.ts         # Tipos
│   └── game/
│       ├── game.controller.ts     # API REST del juego
│       ├── game.service.ts        # Gestor de partidas
│       └── game.instance.ts       # Instancia de partida
├── test-lobby-flow.js             # Test completo ✨
├── test-lobby-quick.js            # Test rápido
├── TEST_LOBBY_INTEGRATION.md      # Documentación detallada
└── INTEGRATION_SUMMARY.md         # Resumen técnico
```

## 🔄 Flujo Básico

```
1. Crear Lobby       → POST /lobby/create
2. Unirse            → POST /lobby/join
3. Elegir personaje  → POST /lobby/select-character
4. Marcar ready      → POST /lobby/ready
5. Iniciar partida   → POST /lobby/start
6. Jugar            → POST /game/:gameId/action
```

## 🎯 Ejemplo Rápido (cURL)

```bash
# 1. Crear lobby
curl -X POST http://localhost:3000/lobby/create

# Guarda el lobbyId que te devuelve

# 2. Unirse (hazlo 2 veces con nombres diferentes)
curl -X POST http://localhost:3000/lobby/join \
  -H "Content-Type: application/json" \
  -d '{"lobbyId":"TU_LOBBY_ID","name":"Player1"}'

# Guarda los playerIds que te devuelve

# 3. Seleccionar personaje para cada jugador
curl -X POST http://localhost:3000/lobby/select-character \
  -H "Content-Type: application/json" \
  -d '{"lobbyId":"TU_LOBBY_ID","playerId":"PLAYER_ID","characterId":"mage"}'

# 4. Marcar ready para cada jugador
curl -X POST http://localhost:3000/lobby/ready \
  -H "Content-Type: application/json" \
  -d '{"lobbyId":"TU_LOBBY_ID","playerId":"PLAYER_ID","ready":true}'

# 5. Iniciar partida
curl -X POST http://localhost:3000/lobby/start \
  -H "Content-Type: application/json" \
  -d '{"lobbyId":"TU_LOBBY_ID"}'

# Te devuelve gameId

# 6. Ver estado del juego
curl http://localhost:3000/game/TU_GAME_ID/state

# 7. Hacer una acción
curl -X POST http://localhost:3000/game/TU_GAME_ID/action \
  -H "Content-Type: application/json" \
  -d '{"playerId":"PLAYER_ID","action":{"type":"move","direction":"east"}}'
```

## 🎭 Personajes Disponibles

- `mage` - Mago
- `fighter` - Guerrero  
- `barbarian` - Bárbaro
- `rogue` - Pícaro
- `ranger` - Guardabosques

## 📖 Más Información

- **Documentación completa**: `TEST_LOBBY_INTEGRATION.md`
- **Detalles técnicos**: `INTEGRATION_SUMMARY.md`

## ❓ Troubleshooting

**El test falla con "Connection refused"**
→ Asegúrate de que el servidor esté corriendo en el puerto 3000

**Error "Lobby not found"**
→ Los lobbies se crean en memoria, se pierden al reiniciar

**Error "Players not ready"**
→ Todos deben tener personaje Y estar marcados como ready

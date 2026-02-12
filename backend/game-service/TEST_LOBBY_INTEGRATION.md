# Lobby & Game Integration Test

Este documento explica cómo probar el sistema completo de lobby y partidas.

## 🏗️ Arquitectura

### Componentes principales:

1. **LobbyController** - Endpoints REST para gestión de lobbies
2. **LobbyManager** - Lógica de negocio de lobbies
3. **GameInstance** - Instancia de partida individual
4. **GameService** - Gestor de múltiples partidas
5. **TurnManager** - Motor de juego (de game-logic)

### Flujo completo:

```
1. Crear Lobby (POST /lobby/create)
   ↓
2. Jugadores se unen (POST /lobby/join)
   ↓
3. Seleccionan personaje (POST /lobby/select-character)
   ↓
4. Marcan ready (POST /lobby/ready)
   ↓
5. Iniciar partida (POST /lobby/start) → Crea GameInstance
   ↓
6. Jugar (POST /game/:gameId/action)
```

## 🚀 Ejecutar las pruebas

### 1. Iniciar el servidor

```bash
cd backend/game-service
npm run start:dev
```

El servidor debe estar corriendo en `http://localhost:3000`

### 2. Ejecutar el test completo

```bash
node test-lobby-flow.js
```

Este script ejecuta automáticamente todo el flujo:
- ✅ Crea un lobby
- ✅ Une 3 jugadores
- ✅ Selecciona personajes (mage, fighter, barbarian)
- ✅ Marca todos como ready
- ✅ Inicia la partida
- ✅ Realiza acciones (mover, atacar, terminar turno)

## 📝 Endpoints disponibles

### Lobby Endpoints

#### Crear lobby
```bash
curl -X POST http://localhost:3000/lobby/create
```

#### Listar lobbies
```bash
curl http://localhost:3000/lobby
```

#### Unirse a lobby
```bash
curl -X POST http://localhost:3000/lobby/join \
  -H "Content-Type: application/json" \
  -d '{
    "lobbyId": "LOBBY_ID",
    "name": "PlayerName"
  }'
```

#### Seleccionar personaje
```bash
curl -X POST http://localhost:3000/lobby/select-character \
  -H "Content-Type: application/json" \
  -d '{
    "lobbyId": "LOBBY_ID",
    "playerId": "PLAYER_ID",
    "characterId": "mage"
  }'
```

Clases disponibles: `mage`, `fighter`, `barbarian`, `rogue`, `ranger`

#### Marcar como ready
```bash
curl -X POST http://localhost:3000/lobby/ready \
  -H "Content-Type: application/json" \
  -d '{
    "lobbyId": "LOBBY_ID",
    "playerId": "PLAYER_ID",
    "ready": true
  }'
```

#### Iniciar partida
```bash
curl -X POST http://localhost:3000/lobby/start \
  -H "Content-Type: application/json" \
  -d '{
    "lobbyId": "LOBBY_ID"
  }'
```

### Game Endpoints

#### Obtener estado de la partida
```bash
curl http://localhost:3000/game/GAME_ID/state
```

#### Realizar acción
```bash
curl -X POST http://localhost:3000/game/GAME_ID/action \
  -H "Content-Type: application/json" \
  -d '{
    "playerId": "PLAYER_ID",
    "action": {
      "type": "move",
      "direction": "east"
    }
  }'
```

Tipos de acción:
- `move` - Mover (direction: north, south, east, west)
- `attack` - Atacar (targetId: ID del objetivo)
- `endTurn` - Terminar turno
- `cast` - Lanzar hechizo
- `useItem` - Usar objeto

## 🧪 Pruebas manuales paso a paso

### Escenario 1: Crear lobby y verificar

```bash
# 1. Crear lobby
curl -X POST http://localhost:3000/lobby/create

# Guardar el lobbyId de la respuesta

# 2. Verificar que aparece en la lista
curl http://localhost:3000/lobby
```

### Escenario 2: Flujo completo con 2 jugadores

```bash
# 1. Crear lobby
LOBBY=$(curl -s -X POST http://localhost:3000/lobby/create | jq -r '.id')
echo "Lobby ID: $LOBBY"

# 2. Jugador 1 se une
RESPONSE1=$(curl -s -X POST http://localhost:3000/lobby/join \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"name\":\"Alice\"}")
PLAYER1=$(echo $RESPONSE1 | jq -r '.players[0].id')
echo "Player 1 ID: $PLAYER1"

# 3. Jugador 2 se une
RESPONSE2=$(curl -s -X POST http://localhost:3000/lobby/join \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"name\":\"Bob\"}")
PLAYER2=$(echo $RESPONSE2 | jq -r '.players[1].id')
echo "Player 2 ID: $PLAYER2"

# 4. Seleccionar personajes
curl -X POST http://localhost:3000/lobby/select-character \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"playerId\":\"$PLAYER1\",\"characterId\":\"mage\"}"

curl -X POST http://localhost:3001/lobby/select-character \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"playerId\":\"$PLAYER2\",\"characterId\":\"fighter\"}"

# 5. Marcar como ready
curl -X POST http://localhost:3000/lobby/ready \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"playerId\":\"$PLAYER1\",\"ready\":true}"

curl -X POST http://localhost:3001/lobby/ready \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\",\"playerId\":\"$PLAYER2\",\"ready\":true}"

# 6. Iniciar partida
GAME_RESPONSE=$(curl -s -X POST http://localhost:3000/lobby/start \
  -H "Content-Type: application/json" \
  -d "{\"lobbyId\":\"$LOBBY\"}")
GAME_ID=$(echo $GAME_RESPONSE | jq -r '.gameId')
echo "Game ID: $GAME_ID"

# 7. Ver estado inicial
curl http://localhost:3000/game/$GAME_ID/state | jq

# 8. Realizar acción (mover)
curl -X POST http://localhost:3000/game/$GAME_ID/action \
  -H "Content-Type: application/json" \
  -d "{\"playerId\":\"$PLAYER1\",\"action\":{\"type\":\"move\",\"direction\":\"east\"}}" | jq
```

## 🔍 Verificación de errores

### El servidor no inicia
- Verificar que el puerto 3000 está libre
- Comprobar que las dependencias están instaladas: `npm install`

### Error "Game logic not found"
- Verificar que game-logic está en `backend/game-logic`
- Reinstalar game-logic: `cd ../game-logic && npm install && cd ../game-service && npm install`

### Error "Lobby not found"
- Los lobbies se crean en memoria, se pierden al reiniciar el servidor
- Crear un nuevo lobby con POST /lobby/create

### Error "Players not ready"
- Todos los jugadores deben tener personaje seleccionado
- Todos los jugadores deben estar marcados como ready (ready: true)
- Mínimo 2 jugadores requeridos

## 📊 Estructura de datos

### Lobby
```json
{
  "id": "uuid",
  "status": "waiting|in-game|finished",
  "players": [
    {
      "id": "uuid",
      "name": "PlayerName",
      "ready": false,
      "selectedCharacterId": "mage"
    }
  ],
  "count": 2
}
```

### Game State
```json
{
  "players": [...],
  "activePlayerIndex": 0,
  "turnNumber": 1,
  "map": [[...]],
  "combatLog": [...]
}
```

## 🎯 Próximos pasos

- [ ] Agregar WebSocket para actualizaciones en tiempo real
- [ ] Implementar sistema de matchmaking
- [ ] Añadir persistencia de partidas
- [ ] Implementar espectadores
- [ ] Sistema de rankings y estadísticas

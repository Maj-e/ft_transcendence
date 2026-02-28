# 1. Listar partidas
GET /api/game

[
  {
    "gameId": "AB12CD",
    "status": "waiting",
    "started": false,
    "playerCount": 1,
    "spectatorCount": 0,
    "hostId": "user1",
    "createdAt": 1700000000
  }
]

Posibles status: waiting, in-game, finished

# 2. Crear partida

POST /create

Sin body: ffa

Body: PARA PARTIDA POR EQUIPOS

POST /api/game/create
{
  "gameMode": "teams"
}

Respuesta:

{
  "gameId": "AB12CD",
  "status": "waiting"
}

# 3. Unirse como jugador

POST /:gameId/join

Headers: x-user-id, creo que esto debe ser cuando tengamos el login completo

Body:

{
  "name": "Player1",
  "classType": "fighter"
}

Respuesta:

{
  "success": true,
  "playerId": "user123",
  "state": { ...gameState }
}

Si estaba ya dentro, devuelve estado. Si la partida había empezado, devuelve error.

# 4. Salir de la partida

POST /:gameId/leave

Headers: x-user-id

Respuesta:

{ "success": true }

# 5. Reconectar en caso de caída del cliente o refresco del navegador

GET /:gameId/reconnect

Headers: x-user-id

Respuesta:

{
  "success": true,
  "playerId": "user123",
  "state": { ...gameState }
}

Si no pertenece a la partida: success: false

# 6. Entrar como espectador
POST /:gameId/spectate

Headers: x-user-id

Body:

{
  "name": "su_nombre"
}

Respuesta:

{
  "success": true,
  "spectatorId": "user456",
  "state": { ...gameState }
}

# 7. Salir como espectador

POST /:gameId/spectate/leave

Headers: x-user-id


# 8. Iniciar partida

POST /:gameId/start

respuesta:

{
  "success": true,
  "state": { ...gameState },
  "initiative": [...]
}

# 9. Estado de partida

GET /:gameId/state

Respuesta:

{
  "id": "AB12CD",
  "status": "in-game",
  "started": true,
  "hostId": "user1",
  "playerCount": 2,
  "spectators": [],
  "spectatorCount": 0,
  "map": [...],
  "turnNumber": 1,
  "activePlayerId": "user1",
  "players": [...]
}

#10. Acción de jugador

POST /:gameId/action

Headers: POST /:gameId/action

Body:

{
  "action": {
    "type": "move",
    "x": 3,
    "y": 5
  }
}

Respuesta:

{
  "success": true,
  "gameState": { ... }
}

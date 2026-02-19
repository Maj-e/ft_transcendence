# API endpoints para MVP juego
## 1. Para ver si el jugador tiene personajes:
```
GET /api/characters

Headers: {

  "X-User-Id": "user-uuid-here"

}
```

Devuelve array, si el array está vacío, no tiene personajes creados, debe crear uno.

```
{
  "id": "char-uuid",
  "name": "Gandalf",
  "className": "mage",
  "userId": "user-uuid",
  ...
}
```

## 2. Al entrar a jugar (Acceder al lobby si ya tiene personajes creados)

```
POST /api/lobby/auto-join

Headers: {
  "X-User-Id": "user-uuid-here",

  "Content-Type": "application/json"
}

Body: {
  "name": "PlayerName"
}
```
Devuelve la lista de jugadores unidos a ese lobby y el status de cada uno:

```
{
  "id": "lobby-uuid",
  "status": "waiting",
  "players": [
    {
      "id": "user-uuid",
      "name": "PlayerName",
      "ready": false,
      "selectedCharacterId": "char-uuid"
    }
  ],
  "count": 1,
  "character": {
    "id": "char-uuid",
    "name": "Gandalf",
    "className": "mage",
    ...
  }
}
```

## 3. Seleccionar un personaje, si ya tiene más de uno creado (dentro del lobby)
Por defecto se preselecciona el primero del array

```
POST /api/lobby/select-character

Headers: {
  "X-User-Id": "user-uuid",
  "Content-Type": "application/json"
}

Body: {
  "lobbyId": "custom-lobby-uuid",
  "playerId": "user-uuid",
  "characterId": "char-uuid"
}
```

## 4. Obtener estado del lobby

```
GET /api/lobby/global

Headers: {
  "X-User-Id": "user-uuid-here"
}
```
Devuelve el estado del lobby: jugadores, status de cada uno, número de jugadores...

```
{
  "id": "lobby-uuid",
  "status": "waiting", // "waiting" | "in-game" | "finished"
  "players": [
    {
      "id": "user1-uuid",
      "name": "Player1",
      "ready": true,
      "selectedCharacterId": "char1-uuid"
    },
    {
      "id": "user2-uuid",
      "name": "Player2",
      "ready": false,
      "selectedCharacterId": "char2-uuid"
    }
  ],
  "count": 2
}
```
## 5. Cuando un jugador marca su estado como listo para jugar en una partida
```
POST /api/lobby/ready

Headers: {
  "X-User-Id": "user-uuid-here",
  "Content-Type": "application/json"
}

Body: {
  "lobbyId": "lobby-uuid", // Del response de auto-join o global
  "playerId": "user-uuid",  // Same as X-User-Id
  "ready": true            // true o false
}
```
Devuelve status

```
{
  "id": "lobby-uuid",
  "status": "waiting",
  "players": [...],
  "count": 2
}
```

## 6. Cuando el jugador que ha creado la partida pulsa inicio
### Esto hace que comience el juego.
```
POST /api/lobby/start

Headers: {
  "X-User-Id": "user-uuid-here",
  "Content-Type": "application/json"
}

Body: {
  "lobbyId": "lobby-uuid"
}
```

Devuelve id de partida y jugadores
```
{
  "gameId": "game-uuid",
  "players": [
    { "id": "user1-uuid", "name": "Player1" },
    { "id": "user2-uuid", "name": "Player2" }
  ]
}
```

## 7. Consultar el estado de una partida
```
GET /api/game/:gameId/state

Params: {
  "gameId": "game-uuid"  // Del response de /lobby/start
}

Headers: {
  "X-User-Id": "user-uuid"
}
```

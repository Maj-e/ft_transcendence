# Multiplayer y Tiempo Real

## WebSockets

### Qué es
WebSockets es un protocolo que permite comunicación bidireccional en tiempo real entre cliente y servidor mediante una conexión persistente.

### Diferencia con HTTP
HTTP:
- Request → Response → Cierra conexión

WebSocket:
- Conexión persistente
- Cliente y servidor pueden enviar mensajes en cualquier momento

### Uso en juegos
- Multiplayer online
- Chats en juego
- Estado en tiempo real

---

## Game Loop

### Qué es
El game loop es el bucle principal del juego que actualiza continuamente el estado del mundo.

Ejemplo conceptual:

while game_running:
process_inputs()
update_game_state()
send_updates()


### En multiplayer
Normalmente el loop principal vive en el servidor.

---

## Sincronización Cliente-Servidor

### Problema
Todos los jugadores deben ver el mismo estado del mundo.

### Solución
Servidor autoritativo:
- Cliente envía inputs
- Servidor calcula estado real
- Servidor distribuye estado a todos los clientes

---

## Latencia

### Qué es
Tiempo que tarda un paquete en viajar entre cliente y servidor.

### Impacto en juegos
- <50ms → Excelente
- 50–100ms → Bueno
- 100–200ms → Jugable
- >200ms → Lag visible

---

## Predicción Cliente

### Qué es
Técnica donde el cliente simula el resultado antes de recibir confirmación del servidor.

### Ventajas
- Movimiento instantáneo
- Mejor sensación de control

### Problemas
Puede haber desincronización → requiere reconciliación con el servidor.

---

# Aplicación al Proyecto Transcendence RPG

## Arquitectura General

### Frontend
- Framework JS (React / Vue / etc)
- Cliente WebSocket
- Renderizado juego (Canvas / WebGL)

### Backend
- Servidor WebSocket
- Game Loop servidor
- Base de datos (usuarios, stats, matchmaking)

---

## Flujo del Juego Multiplayer

1. Jugador entra en batalla
2. Cliente abre conexión WebSocket
3. Servidor asigna sala
4. Game loop servidor procesa inputs
5. Servidor envía estado actualizado

---

## Ejemplo Combate

Jugador A ataca →  
Jugador B se mueve →  
Servidor calcula resultado →  
Servidor envía estado nuevo →  
Clientes actualizan pantalla

---

## Estrategia Recomendada (Primera Versión)

Implementar:
- WebSocket básico
- Servidor autoritativo
- Sin predicción compleja

Mejoras futuras:
- Client prediction
- Lag compensation
- Interpolación de movimiento

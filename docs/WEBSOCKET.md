# WebSockets

## ¿Qué es WebSockets?

WebSockets es un protocolo de comunicación que permite una conexión bidireccional y persistente entre cliente y servidor. A diferencia de HTTP, donde cada petición abre y cierra una conexión, WebSockets mantiene la conexión abierta permitiendo enviar y recibir datos en tiempo real.

---

## Diferencia entre HTTP y WebSockets

### HTTP (Tradicional)

* Cliente hace request
* Servidor responde
* Conexión se cierra

### WebSocket

* Cliente abre conexión
* Conexión permanece abierta
* Cliente y servidor pueden enviar datos en cualquier momento

---

## ¿Cómo funciona WebSockets?

1. Cliente hace un "handshake" HTTP inicial
2. Servidor acepta la conexión WebSocket
3. Se abre un canal persistente
4. Ambos lados pueden enviar mensajes libremente

---

## ¿Por qué usar WebSockets?

Permite comunicación en tiempo real sin tener que hacer polling constante al servidor.

### Casos comunes

* Juegos multiplayer
* Chats en vivo
* Notificaciones en tiempo real
* Dashboards con datos live
* Colaboración en tiempo real

---

## WebSockets en Juegos Multiplayer

Permite:

* Enviar inputs del jugador al servidor en tiempo real
* Recibir estado del mundo actualizado constantemente
* Sincronizar múltiples jugadores

---

## Ejemplo Conceptual

Cliente envía:

* Movimiento
* Ataque
* Habilidad

Servidor envía:

* Posiciones de jugadores
* Eventos del juego
* Daño aplicado

---

## Ventajas

* Baja latencia
* Comunicación en tiempo real
* Menos overhead que HTTP polling

---

## Desventajas

* Más complejo de implementar
* Requiere manejar reconexiones
* Requiere manejar estado de conexión

---

## Uso en Arquitectura Web Moderna

Frontend:

* Cliente WebSocket en navegador

Backend:

* Servidor WebSocket
* Manejo de salas o sesiones
* Broadcast de eventos

---

## WebSockets en el Proyecto Transcendence

### Uso Principal

* Combates multiplayer
* Eventos en tiempo real
* Sincronización de estado del juego

### Flujo Básico

1. Jugador entra a partida
2. Cliente abre conexión WebSocket
3. Servidor asigna jugador a una sala
4. Se intercambian mensajes en tiempo real

---

## Estrategia Recomendada para Primera Implementación

* Usar WebSockets solo para combate
* Mantener login y dashboard en HTTP REST
* Implementar servidor autoritativo

---

## Tecnologías Comunes

Backend:

* Node.js + Socket.io
* NestJS WebSockets
* Go WebSocket

Frontend:

* WebSocket API del navegador
* Socket.io client

---

## Problemas Comunes

* Desconexiones
* Desincronización
* Manejo incorrecto de estados

---

## Buenas Prácticas

* Validar inputs en servidor
* Mantener servidor como fuente de verdad
* Manejar reconexiones
* Limitar frecuencia de mensajes

---

## Futuras Mejoras

* Compresión de mensajes
* Protocolos binarios
* Sharding de servidores
* Balanceo de carga

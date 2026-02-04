# Sincronización Cliente-Servidor

## ¿Qué es la Sincronización Cliente-Servidor?

Es el proceso mediante el cual se mantiene el mismo estado del juego entre todos los jugadores conectados y el servidor.

En juegos multiplayer, múltiples clientes interactúan con el mismo mundo, por lo que es necesario asegurar que todos vean la misma realidad del juego.

---

## Problema Principal

Cada jugador tiene su propia copia del juego local.

Si no hay sincronización:

* Jugadores verían cosas diferentes
* Se rompería la lógica del juego
* Se generarían trampas o inconsistencias

---

## Modelo Más Usado: Servidor Autoritativo

### Cliente

* Envía inputs (mover, atacar, usar habilidad)

### Servidor

* Calcula estado real del juego
* Decide qué es válido
* Envía estado actualizado a todos los clientes

---

## Flujo Básico

1. Cliente envía input
2. Servidor recibe input
3. Servidor actualiza estado del mundo
4. Servidor envía estado actualizado a todos los clientes

---

## ¿Por qué el Servidor Debe Ser Autoridad?

### Seguridad

Evita cheats y manipulaciones del cliente.

### Consistencia

Todos los jugadores ven el mismo resultado.

### Control

Permite balancear y controlar reglas del juego.

---

## Problemas Comunes en Sincronización

### Latencia

Retrasos en la comunicación pueden generar sensación de lag.

### Desincronización

Cliente puede mostrar estado diferente al servidor.

### Pérdida de paquetes

Mensajes pueden perderse o llegar fuera de orden.

---

## Técnicas para Mejorar Sincronización

### Interpolación

Suaviza movimientos entre estados recibidos.

### Extrapolación

Predice estados futuros si falta información.

### Client Prediction

Cliente simula resultado antes de confirmación del servidor.

### Reconciliación

Cliente corrige su estado cuando recibe estado real del servidor.

---

## Ejemplo en un Juego Multiplayer

Jugador presiona mover derecha:

1. Cliente envía input al servidor
2. Cliente puede mover personaje localmente
3. Servidor calcula posición real
4. Servidor envía estado actualizado
5. Cliente ajusta si hay diferencia

---

## Sincronización en el Proyecto Transcendence

### En Combates Multiplayer

Cliente:

* Envía inputs del jugador

Servidor:

* Calcula daño
* Calcula colisiones
* Calcula posiciones
* Envía estado a todos los jugadores

---

## Qué Implementar Primero

* Servidor autoritativo
* Actualizaciones de estado simples
* Sin predicción compleja

---

## Qué Implementar Después

* Client prediction
* Interpolación de movimiento
* Lag compensation

---

## Buenas Prácticas

* Nunca confiar en datos del cliente
* Validar todo en servidor
* Mantener updates pequeños y frecuentes
* Sincronizar usando timestamps

---

## Tecnologías Usadas

* WebSockets
* UDP (en juegos muy exigentes)
* Protocolos binarios para optimizar tráfico

---

## Señales de Buena Sincronización

* Movimientos fluidos
* Pocas correcciones visibles
* Sensación de control inmediato

---

## Señales de Mala Sincronización

* Teleporting de jugadores
* Delay en acciones
* Estados inconsistentes entre jugadores

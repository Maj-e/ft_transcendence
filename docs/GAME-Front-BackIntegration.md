# 🎮 Guía Frontend - Integración con Backend del Juego

## 🔗 Conexión Básica

**URL del servidor:** `http://localhost:3000`

**Endpoints que vas a usar:**
- `GET /game/state` - Ver el juego
- `POST /game/join` - Unirse al juego
- `POST /game/action` - Hacer una acción (mover)

---

## 📍 1. Unirse al juego

**Cuando el usuario elige su nombre y clase:**

```javascript
const response = await fetch('http://localhost:3000/game/join', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: "Aragorn",           // El nombre que escribió el usuario
    classType: "fighter"       // La clase que eligió
  })
});

const data = await response.json();
```

**Clases disponibles:**
- `fighter` - Guerrero
- `mage` - Mago  
- `rogue` - Pícaro
- `ranger` - Montaraz
- `barbarian` - Bárbaro

**Respuesta si todo va bien:**
```javascript
{
  playerId: "p1",              // ¡GUARDA ESTO! Lo necesitas para todo
  gameState: {
    map: [[0,0,0,...], ...],   // El mapa 20x20
    turnNumber: 1,
    activePlayerId: "p1",      // Quién juega ahora
    players: [
      {
        id: "p1",
        name: "Aragorn",
        position: { x: 12, y: 7 },  // Dónde está el jugador
        currentHP: 25,
        movement: 7                  // Cuántas casillas puede moverse
      }
    ]
  }
}
```

**Respuesta si el nombre ya existe:**
```javascript
{
  error: "Name already taken",
  playerId: null,
  gameState: null
}
```

**¿Qué hacer con esto?**
```javascript
if (data.error) {
  alert("Ese nombre ya existe, elige otro");
} else {
  // Guarda el playerId (lo necesitas para TODO)
  localStorage.setItem('myPlayerId', data.playerId);
  
  // Dibuja el mapa y los jugadores
  dibujarJuego(data.gameState);
}
```

---

## 👁️ 2. Ver el estado del juego

**Pide esto cada 2 segundos para ver los cambios:**

```javascript
const response = await fetch('http://localhost:3000/game/state');
const state = await response.json();

// state tiene:
// - map: el mapa
// - turnNumber: número de turno
// - activePlayerId: quién juega ahora ("p1", "p2", etc)
// - players: array con todos los jugadores

// Comprueba si es tu turno
const myId = localStorage.getItem('myPlayerId');
if (state.activePlayerId === myId) {
  // ¡Es tu turno! Activa los controles
  habilitarMovimiento();
} else {
  // No es tu turno, solo mira
  deshabilitarMovimiento();
}

// Actualiza lo que se ve
actualizarPantalla(state);
```

---

## 🚶 3. Mover tu personaje

**Cuando el usuario hace click en una casilla:**

```javascript
const myId = localStorage.getItem('myPlayerId');

const response = await fetch('http://localhost:3000/game/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    playerId: myId,
    action: {
      type: "move",
      x: 10,              // Casilla X donde clickeó
      y: 15               // Casilla Y donde clickeó
    }
  })
});

const data = await response.json();
```

**Respuesta si funciona:**
```javascript
{
  result: {
    success: true,
    message: "Move executed",
    position: { x: 10, y: 15 }
  },
  gameState: {
    // El estado actualizado del juego
    activePlayerId: "p2",    // Ya es turno del siguiente
    ...
  }
}
```

**Respuestas si algo falla:**

```javascript
// No es tu turno
{ success: false, message: "Not your turn" }

// Muy lejos (más casillas que tu "movement")
{ success: false, message: "Too far (distance: 10, max: 7)" }

// Hay alguien ahí
{ success: false, message: "Cell is occupied" }

// Fuera del mapa
{ success: false, message: "Position out of bounds" }

// Ya te moviste este turno
{ success: false, message: "Already moved this turn" }
```

**¿Qué hacer?**
```javascript
if (data.result.success) {
  // Funcionó, actualiza la pantalla
  actualizarPantalla(data.gameState);
} else {
  // Mostrar el error al usuario
  mostrarError(data.result.message);
}
```

---

## 🎯 Flujo completo del juego

```
1. Usuario elige nombre y clase → POST /game/join
   └─ Guardas el playerId

2. Cada 2 segundos → GET /game/state
   └─ Actualizas la pantalla
   └─ Si activePlayerId === tuPlayerId → es tu turno

3. Usuario hace click en el mapa → POST /game/action
   └─ Si funciona → el turno pasa al siguiente
   └─ Si falla → muestras el error

4. Volver al paso 2 (loop infinito)
```

---

## 📊 Datos importantes

### El mapa
- Es 20x20 (array de arrays)
- Todos los valores son 0 por ahora (vacío)
- Posiciones van de x: 0-19, y: 0-19

### Los jugadores
Cada jugador tiene:
```javascript
{
  id: "p1",                    // Su ID único
  name: "Aragorn",             // Su nombre
  position: { x: 12, y: 7 },   // Dónde está
  currentHP: 25,               // Vida actual
  movement: 7                  // Cuántas casillas puede moverse
}
```

### Sistema de turnos
- Solo puede jugar el `activePlayerId`
- Después de moverse → cambia al siguiente jugador
- Cuando todos jugaron → `turnNumber` aumenta

---

## 💡 Ejemplo completo

```javascript
// Al cargar la página
async function iniciar() {
  const nombre = prompt("Tu nombre:");
  const clase = "fighter"; // o lo que elija el usuario
  
  const res = await fetch('http://localhost:3000/game/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nombre, classType: clase })
  });
  
  const data = await res.json();
  
  if (data.error) {
    alert(data.error);
    return;
  }
  
  localStorage.setItem('miId', data.playerId);
  dibujar(data.gameState);
  
  // Loop para actualizar
  setInterval(actualizar, 2000);
}

// Cada 2 segundos
async function actualizar() {
  const res = await fetch('http://localhost:3000/game/state');
  const state = await res.json();
  
  const miId = localStorage.getItem('miId');
  const esMiTurno = (state.activePlayerId === miId);
  
  document.getElementById('turno').innerText = 
    esMiTurno ? "¡Tu turno!" : "Esperando...";
  
  dibujar(state);
}

// Cuando hacen click en el mapa
async function moverA(x, y) {
  const miId = localStorage.getItem('miId');
  
  const res = await fetch('http://localhost:3000/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: miId,
      action: { type: "move", x, y }
    })
  });
  
  const data = await res.json();
  
  if (data.result.success) {
    dibujar(data.gameState);
  } else {
    alert(data.result.message);
  }
}
```

---

## ⚡ Resumen Ultra-Rápido

1. **Unirse**: `POST /game/join` con nombre y clase → te da un `playerId` (guárdalo)
2. **Ver estado**: `GET /game/state` cada 2 segundos → te dice quién juega y dónde están todos
3. **Mover**: `POST /game/action` con tu `playerId` y las coordenadas → valida y mueve
4. **Reglas**: Solo puedes moverte en tu turno, dentro del rango de tu `movement`, a una casilla vacía

**Eso es todo. ¿Dudas?**

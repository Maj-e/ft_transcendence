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

## 🔄 4. Cambiar de arma

**El jugador tiene 2 armas en su inventario y puede cambiar entre ellas:**

```javascript
const myId = localStorage.getItem('myPlayerId');

const response = await fetch('http://localhost:3000/game/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    playerId: myId,
    action: {
      type: "changeWeapon",
      weaponId: "dagger"        // ID del arma del inventario
    }
  })
});

const data = await response.json();
```

**Respuesta si funciona:**
```javascript
{
  success: true,
  message: "Weapon equipped",
  weapon: {
    name: "Dagger",
    type: "ranged",
    range: 4,
    attack_skill: "ranged"
  },
  gameState: {
    // Estado actualizado (el weapon del jugador cambió)
    ...
  }
}
```

**Respuestas si falla:**
```javascript
// No es tu turno
{ success: false, message: "Not your turn" }

// Arma no está en tu inventario
{ success: false, message: "Weapon not in inventory" }
```

**Importante:**
- Cambiar de arma **NO termina tu turno**
- Puedes cambiar → mover → atacar
- O mover → cambiar → atacar
- Pero NO puedes atacar → mover (atacar bloquea el movimiento)

---

## ⚔️ 5. Atacar a otro jugador

**Para atacar necesitas:**
1. Que sea tu turno
2. El ID del jugador objetivo
3. Estar dentro del rango de tu arma

```javascript
const myId = localStorage.getItem('myPlayerId');
const targetId = "p2";  // ID del jugador al que quieres atacar

const response = await fetch('http://localhost:3000/game/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    playerId: myId,
    action: {
      type: "attack",
      targetId: targetId
    }
  })
});

const data = await response.json();
```

**Respuesta si funciona:**
```javascript
{
  success: true,
  message: "Turn completed",
  turn: 2,
  gameState: {
    // El HP del objetivo puede haber bajado
    players: [
      { id: "p2", currentHP: 15, maxHP: 29, ... }  // Le hiciste daño!
    ],
    activePlayerId: "p3"  // Ya es turno del siguiente
  }
}
```

**Respuestas si falla:**
```javascript
// No es tu turno
{ success: false, message: "Not your turn" }

// Ya atacaste este turno
{ success: false, message: "Main action already used this turn" }

// Objetivo no existe
{ success: false, message: "Target not found" }

// Intentas atacarte a ti mismo
{ success: false, message: "Cannot attack yourself" }

// El ataque falló (roll de dados)
{ success: false, message: "Attack failed" }
```

---

## 🏁 6. Terminar el turno manualmente

**Si solo te moviste o cambiaste de arma y no quieres atacar, debes terminar tu turno manualmente:**

```javascript
const myId = localStorage.getItem('myPlayerId');

const response = await fetch('http://localhost:3000/game/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    playerId: myId,
    action: {
      type: "endTurn"
    }
  })
});

const data = await response.json();
```

**Respuesta si funciona:**
```javascript
{
  success: true,
  message: "Turn completed",
  turn: 2,
  gameState: {
    activePlayerId: "p3"  // Ya es turno del siguiente
  }
}
```

**Respuestas si falla:**
```javascript
// No es tu turno
{ success: false, message: "Not your turn" }
```

**Cuándo usar:**
- Después de moverte sin atacar
- Después de cambiar de arma sin hacer nada más
- Cuando quieres pasar tu turno sin hacer nada

**Importante:**
- `endTurn` termina tu turno inmediatamente
- No puedes hacer nada más después de usar endTurn
- Si atacas, NO necesitas usar endTurn (el ataque termina el turno automáticamente)

---

**Rangos de armas:**
- **Melee** (espadas, hachas): `range: 1` (solo casillas adyacentes)
- **Daga**: `range: 4` (lanzable)
- **Arco**: `range: 10` (largo alcance)

**Cálculo de distancia:**
Se usa distancia Chebyshev (máximo entre diferencia X e Y):
```javascript
const dx = Math.abs(attacker.x - target.x);
const dy = Math.abs(attacker.y - target.y);
const distance = Math.max(dx, dy);

// Si distance <= weapon.range → puedes atacar
```

---

## 🎯 7. Flujo completo del combate

**Orden recomendado de acciones en tu turno:**

```
1. (Opcional) Cambiar arma
   └─ POST /game/action { type: "changeWeapon", weaponId: "bow" }

2. (Opcional) Moverse cerca del enemigo
   └─ POST /game/action { type: "move", x: 10, y: 5 }

3a. Atacar (termina turno automáticamente)
    └─ POST /game/action { type: "attack", targetId: "p2" }

3b. O terminar turno manualmente (si NO atacaste)
    └─ POST /game/action { type: "endTurn" }
```

**⚠️ RESTRICCIONES IMPORTANTES:**

```javascript
// ✅ PERMITIDO
changeWeapon → move → attack
move → changeWeapon → attack
move → attack
move → endTurn
changeWeapon → endTurn
attack → changeWeapon (pero ya terminó tu turno)

// ❌ BLOQUEADO
attack → move  // NO! Atacar bloquea el movimiento
attack → attack  // NO! Solo un ataque por turno
attack → endTurn  // NO! El ataque ya terminó tu turno
```

---

## 🎮 8. Flujo completo del juego

```
1. Usuario elige nombre y clase → POST /game/join
   └─ Guardas el playerId

2. Cada 2 segundos → GET /game/state
   └─ Actualizas la pantalla
   └─ Si activePlayerId === tuPlayerId → es tu turno
   └─ Muestras HP, arma equipada, inventario

3. En tu turno, el usuario puede:
   a) Cambiar arma → POST /game/action { type: "changeWeapon" }
   b) Click en mapa → POST /game/action { type: "move" }
   c) Click en enemigo → POST /game/action { type: "attack" }
   d) Botón "End Turn" → POST /game/action { type: "endTurn" }
   
4. Después de atacar O endTurn → turno termina automáticamente

5. Volver al paso 2 (loop infinito)
```

---

## 🖼️ 9. Interfaz recomendada para el jugador

**Información a mostrar:**

```javascript
const state = await fetch('/game/state').then(r => r.json());
const myId = localStorage.getItem('myPlayerId');
const me = state.players.find(p => p.id === myId);

// Barra de HP
<div class="hp-bar">
  HP: {me.currentHP} / {me.maxHP}
  <progress value={me.currentHP} max={me.maxHP} />
</div>

// Arma equipada
<div class="weapon">
  🗡️ {me.weapon.name}
  Range: {me.weapon.range}
</div>

// Botones de inventario
<div class="inventory">
  {me.inventory.map(weaponId => 
    <button onClick={() => cambiarArma(weaponId)}>
      {weaponId}
    </button>
  )}
</div>

// Indicador de turno
<div class="turn-indicator">
  {state.activePlayerId === myId 
    ? "¡TU TURNO!" 
    : `Turno de: ${state.players.find(p => p.id === state.activePlayerId).name}`
  }
</div>

// Botón para terminar turno
{state.activePlayerId === myId && (
  <button onClick={() => terminarTurno()}>
    🏁 End Turn
  </button>
)}
```

**Funciones helper:**

```javascript
async function cambiarArma(weaponId) {
  const myId = localStorage.getItem('myPlayerId');
  const response = await fetch('http://localhost:3000/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: myId,
      action: { type: "changeWeapon", weaponId }
    })
  });
  const data = await response.json();
  if (data.success) {
    actualizarPantalla(data.gameState);
  }
}

async function terminarTurno() {
  const myId = localStorage.getItem('myPlayerId');
  const response = await fetch('http://localhost:3000/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: myId,
      action: { type: "endTurn" }
    })
  });
  const data = await response.json();
  if (data.success) {
    actualizarPantalla(data.gameState);
  }
}
```

---

## 📋 10. Checklist de implementación

**Para el frontend:**

- [ ] Join: Formulario de nombre + selector de clase
- [ ] Estado: Polling cada 2s para actualizar
- [ ] Mapa: Grid 20x20 clickeable
- [ ] Jugadores: Sprites en sus posiciones
- [ ] HP: Barra de vida sobre cada jugador
- [ ] Arma: Mostrar arma equipada actual
- [ ] Inventario: Botones para cambiar de arma
- [ ] Movimiento: Highlight de casillas alcanzables
- [ ] Ataque: Click en enemigo si está en rango
- [ ] Rango: Visual del rango de ataque del arma
- [ ] Turnos: Indicador claro de quién juega
- [ ] Botón End Turn: Para terminar turno sin atacar
- [ ] Validaciones: Mostrar errores del backend

---

## 📊 11. Datos importantes

### El mapa
- Es 20x20 (array de arrays)
- Todos los valores son 0 por ahora (vacío)
- Posiciones van de x: 0-19, y: 0-19

### Las armas por clase

**Mage:**
- Staff (melee, range: 1)
- Dagger (ranged, range: 4)

**Fighter:**
- Two-Handed Sword (melee, range: 1)
- Dagger (ranged, range: 4)

**Ranger:**
- Bow (ranged, range: 10)
- One-Handed Sword (melee, range: 1)

**Rogue:**
- One-Handed Sword (melee, range: 1)
- Dagger (ranged, range: 4)

**Barbarian:**
- Two-Handed Axe (melee, range: 1)
- Dagger (ranged, range: 4)

### Tipos de acciones

| Acción | Termina turno? | Puede hacerse después de... |
|--------|----------------|----------------------------|
| `changeWeapon` | NO | Cualquier cosa |
| `move` | NO (marca `hasMoved`) | changeWeapon, pero NO después de attack |
| `attack` | SÍ | move, changeWeapon |
| `endTurn` | SÍ | move, changeWeapon (cuando NO hayas atacado) |

**IMPORTANTE:** 
- `move` marca `hasMoved` pero NO termina turno
- `attack` marca `hasCommitted` Y termina turno automáticamente
- Una vez atacas, NO puedes moverte (hasCommitted lo bloquea)
- Si solo te mueves o cambias de arma, usa `endTurn` para terminar tu turno

---

## 💡 12. Ejemplo completo actualizado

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
  const yo = state.players.find(p => p.id === miId);
  
  // Actualizar UI
  document.getElementById('turno').innerText = 
    esMiTurno ? "¡Tu turno!" : "Esperando...";
  
  document.getElementById('hp').innerText = 
    `HP: ${yo.currentHP}/${yo.maxHP}`;
  
  document.getElementById('weapon').innerText = 
    `Arma: ${yo.weapon.name} (rango: ${yo.weapon.range})`;
  
  // Habilitar/deshabilitar controles según turno
  document.querySelectorAll('.control-btn').forEach(btn => {
    btn.disabled = !esMiTurno;
  });
  
  dibujar(state);
}

// Cuando hacen click en el mapa para moverse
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
  
  if (data.success) {
    dibujar(data.gameState);
  } else {
    alert(data.message);
  }
}

// Cambiar de arma
async function cambiarArma(weaponId) {
  const miId = localStorage.getItem('miId');
  
  const res = await fetch('http://localhost:3000/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: miId,
      action: { type: "changeWeapon", weaponId }
    })
  });
  
  const data = await res.json();
  
  if (data.success) {
    console.log("Arma cambiada:", data.weapon.name);
    dibujar(data.gameState);
  } else {
    alert(data.message);
  }
}

// Atacar a un enemigo
async function atacarA(targetId) {
  const miId = localStorage.getItem('miId');
  
  const res = await fetch('http://localhost:3000/game/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: miId,
      action: { type: "attack", targetId }
    })
  });
  
  const data = await res.json();
  
  if (data.success) {
    console.log("Ataque ejecutado!");
    dibujar(data.gameState);
  } else {
    alert(data.message);
  }
}
```

---

## ⚡ Resumen Ultra-Rápido

1. **Unirse**: `POST /game/join` con nombre y clase → te da un `playerId` (guárdalo)
2. **Ver estado**: `GET /game/state` cada 2 segundos → te dice quién juega, dónde están, HP, armas
3. **Acciones en tu turno**:
   - **Cambiar arma**: `POST /game/action` con `type: "changeWeapon"` (no consume turno)
   - **Mover**: `POST /game/action` con `type: "move"`, x, y
   - **Atacar**: `POST /game/action` con `type: "attack"`, targetId (termina turno)
4. **Reglas**: 
   - Puedes: cambiar arma → mover → atacar
   - NO puedes: atacar → mover
   - Atacar termina tu turno automáticamente

**Eso es todo. ¿Dudas?**

---

## 🔧 12. Tips útiles para el frontend

### Calcular si un enemigo está en rango

```javascript
function estaEnRango(miPos, targetPos, weapon) {
  const dx = Math.abs(miPos.x - targetPos.x);
  const dy = Math.abs(miPos.y - targetPos.y);
  const distance = Math.max(dx, dy);  // Distancia Chebyshev
  
  return distance <= weapon.range;
}

// Uso:
const yo = state.players.find(p => p.id === myId);
const enemigo = state.players.find(p => p.id !== myId);

if (estaEnRango(yo.position, enemigo.position, yo.weapon)) {
  // Mostrar botón de atacar
  mostrarBotonAtaque(enemigo.id);
}
```

### Highlight casillas alcanzables para movimiento

```javascript
function casillasAlcanzables(posActual, movement, map, players) {
  const alcanzables = [];
  
  for (let x = 0; x < 20; x++) {
    for (let y = 0; y < 20; y++) {
      const distance = Math.abs(x - posActual.x) + Math.abs(y - posActual.y);
      const estaOcupada = players.some(p => p.position.x === x && p.position.y === y);
      
      if (distance <= movement && !estaOcupada) {
        alcanzables.push({ x, y });
      }
    }
  }
  
  return alcanzables;
}

// Uso:
const yo = state.players.find(p => p.id === myId);
const casillas = casillasAlcanzables(yo.position, yo.movement, state.map, state.players);

// Highlight en el mapa
casillas.forEach(pos => {
  highlightCell(pos.x, pos.y, 'green');
});
```

### Mostrar rango de ataque visual

```javascript
function cellsInAttackRange(pos, weapon) {
  const inRange = [];
  
  for (let x = 0; x < 20; x++) {
    for (let y = 0; y < 20; y++) {
      const dx = Math.abs(x - pos.x);
      const dy = Math.abs(y - pos.y);
      const distance = Math.max(dx, dy);
      
      if (distance <= weapon.range && distance > 0) {
        inRange.push({ x, y });
      }
    }
  }
  
  return inRange;
}

// Uso cuando seleccionas "atacar"
const yo = state.players.find(p => p.id === myId);
const rangeoCells = cellsInAttackRange(yo.position, yo.weapon);

rangeoCells.forEach(pos => {
  highlightCell(pos.x, pos.y, 'red');
});
```

### Manejo de errores amigable

```javascript
const mensajesAmigables = {
  "Not your turn": "⏳ No es tu turno, espera...",
  "Already moved this turn": "🚫 Ya te moviste este turno",
  "Cell is occupied": "⛔ Esa casilla está ocupada",
  "Position out of bounds": "🗺️ Fuera del mapa",
  "Too far": "📏 Muy lejos para llegar",
  "Target not found": "🎯 Objetivo no encontrado",
  "Attack failed": "❌ El ataque falló",
  "Cannot attack yourself": "🙅 No puedes atacarte a ti mismo",
  "Main action already used this turn": "⚔️ Ya usaste tu acción principal",
  "Weapon not in inventory": "🗡️ No tienes esa arma"
};

function mostrarError(backendMessage) {
  const keys = Object.keys(mensajesAmigables);
  const key = keys.find(k => backendMessage.includes(k));
  
  const mensaje = key ? mensajesAmigables[key] : backendMessage;
  
  // Mostrar toast/notificación
  showNotification(mensaje, 'error');
}
```

---

**¡Suerte con la implementación! 🎮**

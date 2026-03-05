# 🎮 Guía Completa: Proyecto Transcendence

> **Tu guía definitiva para construir un RPG web multiplayer desde cero**  
> De estudiante de 42 que solo conoce C/C++ a desarrollador web full-stack

---

## 📋 Tabla de Contenidos

1. [Introducción al Proyecto](#-introducción-al-proyecto)
2. [Fundamentos Web](#-fundamentos-web)
3. [Arquitectura del Sistema](#-arquitectura-del-sistema)
4. [Stack Tecnológico](#-stack-tecnológico)
5. [Infraestructura y DevOps](#-infraestructura-y-devops)
6. [Comunicación en Tiempo Real](#-comunicación-en-tiempo-real)
7. [Seguridad](#-seguridad)
8. [Operaciones y Mantenimiento](#-operaciones-y-mantenimiento)
9. [Roadmap de Implementación](#-roadmap-de-implementación)

---

## 🎯 Introducción al Proyecto

### ¿Qué es Transcendence?

Transcendence es tu proyecto final de 42: una aplicación web completa que incluye:

- **🔐 Sistema de Autenticación**: Login seguro con JWT/OAuth
- **📊 Dashboard Personalizable**: Panel de control para cada usuario
- **⚔️ RPG 2.5D Multiplayer**: Batallas en tiempo real entre estudiantes de 42
- **🏆 Sistema de Coaliciones**: Integración con las batallas de coalición

### Componentes Principales

```
┌─────────────────────────────────────────────────────────┐
│                    TRANSCENDENCE                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ Autenticación│  │  Dashboard   │  │  RPG 2.5D    │ │
│  │   (OAuth)    │→ │(Personaliz.) │→ │ (Multiplayer)│ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Tu Situación Actual

**Lo que sabes:**
- ✅ C/C++
- ✅ Conceptos básicos de programación
- ✅ Estructuras de datos y algoritmos

**Lo que necesitas aprender:**
- 🆕 Desarrollo web (frontend + backend)
- 🆕 Bases de datos
- 🆕 Contenedores y Docker
- 🆕 APIs y comunicación HTTP/WebSocket
- 🆕 DevOps básico

---

## 🌐 Fundamentos Web

### ¿Cómo Funciona la Web?

Imagina la web como un restaurante:

| Componente | Analogía | Tecnología Real |
|------------|----------|-----------------|
| **Cliente** | Cliente que hace pedido | Navegador (Chrome, Firefox) |
| **Servidor** | Cocina que prepara comida | Backend (Node.js, Python) |
| **Base de Datos** | Almacén de ingredientes | PostgreSQL, MongoDB |
| **API** | Menú y sistema de pedidos | REST API, GraphQL |

### Cliente vs Servidor

#### Frontend (Cliente)
```
┌─────────────────────────────────┐
│         NAVEGADOR               │
│                                 │
│  ┌──────────┐  ┌──────────┐   │
│  │   HTML   │  │   CSS    │   │  ← Estructura y estilo
│  └──────────┘  └──────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │     JavaScript          │   │  ← Lógica e interactividad
│  │  (React/Vue/Svelte)     │   │
│  └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

**Responsabilidades del Frontend:**
- 🎨 Interfaz visual (HTML/CSS)
- 🖱️ Interactividad (JavaScript)
- 📱 Experiencia de usuario (UX)
- 🎮 Renderizado del juego (Canvas/WebGL)

#### Backend (Servidor)
```
┌─────────────────────────────────┐
│         SERVIDOR                │
│                                 │
│  ┌─────────────────────────┐   │
│  │   Lógica de Negocio     │   │  ← Reglas del juego
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │   Autenticación         │   │  ← Seguridad
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │   Base de Datos         │   │  ← Persistencia
│  └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

**Responsabilidades del Backend:**
- 🔐 Autenticación y autorización
- 💾 Gestión de datos
- ⚖️ Lógica del juego (servidor autoritativo)
- 🔄 Comunicación en tiempo real

### Comunicación: HTTP vs WebSocket

#### HTTP (Petición-Respuesta)

```
Cliente                    Servidor
  │                          │
  │──── GET /api/user ──────>│  1. Cliente pide datos
  │                          │
  │<──── { user: {...} } ────│  2. Servidor responde
  │                          │
  │   (conexión se cierra)   │
```

**Características:**
- ✅ Simple y probado
- ✅ Bueno para operaciones CRUD (Create, Read, Update, Delete)
- ❌ No es en tiempo real
- ❌ Requiere "polling" para actualizaciones continuas

**Uso en Transcendence:**
- Login/registro
- Actualizar perfil
- Obtener estadísticas
- Dashboard

#### WebSocket (Conexión Persistente)

```
Cliente                    Servidor
  │                          │
  │──── Handshake ──────────>│  1. Establecer conexión
  │<──── Connected ──────────│
  │                          │
  │──── Input: move(x,y) ───>│  2. Enviar acciones
  │<──── State: {...} ───────│  3. Recibir actualizaciones
  │──── Input: attack() ────>│
  │<──── State: {...} ───────│
  │                          │
  │   (conexión permanece)   │
```

**Características:**
- ✅ Tiempo real
- ✅ Bidireccional
- ✅ Menor latencia
- ❌ Más complejo de implementar

**Uso en Transcendence:**
- Batallas multiplayer
- Chat en vivo
- Notificaciones en tiempo real

---

## 🏗️ Arquitectura del Sistema

### Monolito vs Microservicios

#### Arquitectura Monolítica

```
┌──────────────────────────────────┐
│         MONOLITO                 │
│                                  │
│  ┌────────────────────────────┐ │
│  │  Frontend (React)          │ │
│  ├────────────────────────────┤ │
│  │  Backend (Node.js)         │ │
│  │  • Autenticación           │ │
│  │  • Lógica del juego        │ │
│  │  • API REST                │ │
│  ├────────────────────────────┤ │
│  │  Base de Datos (PostgreSQL)│ │
│  └────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
```

**Ventajas:**
- ✅ **Simplicidad**: Todo en un lugar
- ✅ **Fácil de empezar**: Menos configuración
- ✅ **Fácil de debuggear**: Un solo proceso
- ✅ **Perfecto para aprender**: Menos complejidad

**Desventajas:**
- ❌ Difícil de escalar partes específicas
- ❌ Todo o nada en los deploys
- ❌ Un error puede tirar todo el sistema

**📌 Recomendación para Transcendence:**
**EMPIEZA CON MONOLITO**. Es tu primer proyecto web, la simplicidad es clave.

#### Arquitectura de Microservicios

```
┌─────────────────────────────────────────────────────────┐
│                   API GATEWAY                            │
└─────────────────────────────────────────────────────────┘
          │              │              │
          ▼              ▼              ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Auth       │  │   Game       │  │  Dashboard   │
│  Service     │  │  Service     │  │   Service    │
│              │  │              │  │              │
│ • Login      │  │ • Battles    │  │ • Stats      │
│ • Register   │  │ • Real-time  │  │ • Config     │
│ • JWT        │  │ • WebSocket  │  │ • Profile    │
│              │  │              │  │              │
│ [DB Auth]    │  │ [DB Game]    │  │ [DB User]    │
└──────────────┘  └──────────────┘  └──────────────┘
```

**Ventajas:**
- ✅ Escalabilidad independiente
- ✅ Tecnologías diferentes por servicio
- ✅ Resiliencia (un servicio cae, otros siguen)
- ✅ Equipos pueden trabajar independientemente

**Desventajas:**
- ❌ Mucha más complejidad
- ❌ Debugging distribuido es difícil
- ❌ Requiere orquestación (Docker Compose, Kubernetes)
- ❌ Latencia entre servicios

**📌 Consideración:**
Solo migra a microservicios cuando:
- Tu monolito funcione completamente
- Identifiques cuellos de botella claros
- Necesites escalar partes específicas

### Flujo de Datos en Transcendence

```
┌─────────────────────────────────────────────────────────────────┐
│                         FLUJO COMPLETO                           │
└─────────────────────────────────────────────────────────────────┘

1. AUTENTICACIÓN
   Usuario → Frontend → API /login → Backend → DB → JWT → Usuario
   
2. DASHBOARD
   Usuario → Frontend → API /dashboard → Backend → DB → Datos → Render
   
3. ENTRADA AL JUEGO
   Usuario → Frontend → WebSocket connect → Backend → Sala asignada
   
4. BATALLA EN TIEMPO REAL
   ┌──────────────────────────────────────────────────────┐
   │                                                       │
   │  Input      WebSocket      Cálculo      Broadcast    │
   │  ───────>   ─────────>     ────────>    ─────────>  │
   │  Jugador    Backend        Lógica       Todos        │
   │                                                       │
   └──────────────────────────────────────────────────────┘
```

---

## 💻 Stack Tecnológico

### Frontend: La Cara Visible

#### Lenguajes Base (Obligatorios)

| Tecnología | Propósito | Analogía |
|------------|-----------|----------|
| **HTML** | Estructura | Esqueleto de una casa |
| **CSS** | Estilo | Pintura y decoración |
| **JavaScript** | Interactividad | Sistema eléctrico |

#### Framework Frontend (Elige uno)

**🎯 Recomendado: React**

```jsx
// Ejemplo de componente React
function Dashboard({ user }) {
  return (
    <div className="dashboard">
      <h1>Bienvenido, {user.name}</h1>
      <Stats kills={user.kills} deaths={user.deaths} />
      <GameButton onClick={startBattle}>Iniciar Batalla</GameButton>
    </div>
  );
}
```

**¿Por qué React?**
- ✅ Muy usado en 42
- ✅ Gran comunidad y documentación
- ✅ Componentes reutilizables
- ✅ Muchos recursos de aprendizaje

**Alternativas:**
- **Vue**: Más fácil de aprender, sintaxis más simple
- **Svelte**: Más rápido, menos código boilerplate

#### Motor del Juego 2.5D

| Opción | Complejidad | Uso |
|--------|-------------|-----|
| **Phaser.js** | 🟢 Baja | Juegos 2D y 2.5D simples |
| **Three.js** | 🟡 Media | Gráficos 3D y 2.5D complejos |
| **Babylon.js** | 🔴 Alta | Juegos 3D profesionales |

**📌 Recomendación:**
Empieza con **Phaser.js** para tu RPG 2.5D. Es más que suficiente y tiene excelente documentación.

```javascript
// Ejemplo básico con Phaser
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

const game = new Phaser.Game(config);
```

### Backend: El Cerebro

#### Node.js (Recomendado para empezar)

**Ventajas:**
- ✅ Mismo lenguaje que frontend (JavaScript)
- ✅ Excelente para aplicaciones en tiempo real
- ✅ Gran ecosistema (npm)
- ✅ Fácil integración con WebSockets

**Framework: Express**
```javascript
const express = require('express');
const app = express();

// Ruta de ejemplo
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  // Validar credenciales...
  res.json({ token: 'jwt_token_here' });
});

app.listen(3000, () => console.log('Server running'));
```

#### Python (Alternativa válida)

**Ventajas:**
- ✅ Sintaxis clara y legible
- ✅ Excelente para lógica compleja
- ✅ Muchas librerías

**Framework: FastAPI**
```python
from fastapi import FastAPI

app = FastAPI()

@app.post("/api/login")
async def login(username: str, password: str):
    # Validar credenciales...
    return {"token": "jwt_token_here"}
```

### Base de Datos

#### PostgreSQL (Recomendado)

**¿Por qué PostgreSQL?**
- ✅ Relacional: Perfecto para usuarios, partidas, estadísticas
- ✅ ACID: Transacciones seguras
- ✅ Muy estable y probado
- ✅ Open source

**Estructura de ejemplo:**
```sql
-- Tabla de usuarios
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de batallas
CREATE TABLE battles (
  id SERIAL PRIMARY KEY,
  player1_id INT REFERENCES users(id),
  player2_id INT REFERENCES users(id),
  winner_id INT REFERENCES users(id),
  started_at TIMESTAMP,
  ended_at TIMESTAMP
);

-- Tabla de estadísticas
CREATE TABLE stats (
  user_id INT PRIMARY KEY REFERENCES users(id),
  total_battles INT DEFAULT 0,
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  kills INT DEFAULT 0,
  deaths INT DEFAULT 0
);
```

#### MongoDB (Alternativa NoSQL)

**Cuándo usar MongoDB:**
- 📊 Datos muy flexibles (schema cambia mucho)
- 📈 Logs y eventos
- 🔄 Prototipado rápido

---

## 🐳 Infraestructura y DevOps

### Docker: Contenedores Explicados

#### ¿Qué es un Contenedor?

Piensa en un contenedor como una **caja hermética** que incluye:
- Tu aplicación
- Todo lo que necesita para funcionar
- Su propio mini-sistema operativo

```
┌────────────────────────────────────────┐
│         CONTENEDOR: Backend            │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   Tu código (Node.js)            │ │
│  ├──────────────────────────────────┤ │
│  │   Dependencias (Express, etc)    │ │
│  ├──────────────────────────────────┤ │
│  │   Runtime (Node v18)             │ │
│  ├──────────────────────────────────┤ │
│  │   Sistema Base (Alpine Linux)    │ │
│  └──────────────────────────────────┘ │
│                                        │
└────────────────────────────────────────┘
```

**Analogía perfecta:**
- **Máquina Virtual**: Como tener un ordenador completo dentro de otro
- **Contenedor**: Como tener solo una aplicación aislada (mucho más ligero)

#### Conceptos Docker

| Concepto | Definición | Analogía |
|----------|------------|----------|
| **Imagen** | Plantilla inmutable | Receta de cocina |
| **Contenedor** | Instancia en ejecución | Plato servido |
| **Volumen** | Datos persistentes | Despensa |
| **Red** | Comunicación entre contenedores | Teléfonos internos |

#### Docker Compose: Orquestación Simple

**docker-compose.yml** para Transcendence:

```yaml
version: '3.8'

services:
  # Frontend
  frontend:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./frontend:/app
    ports:
      - "3000:3000"
    command: npm run dev
    networks:
      - transcendence-net

  # Backend
  backend:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./backend:/app
    ports:
      - "8080:8080"
    environment:
      - DATABASE_URL=postgresql://user:pass@database:5432/transcendence
      - JWT_SECRET=your_secret_here
    depends_on:
      - database
    networks:
      - transcendence-net

  # Base de datos
  database:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=transcendence
    volumes:
      - postgres-data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - transcendence-net

volumes:
  postgres-data:

networks:
  transcendence-net:
    driver: bridge
```

**Comandos básicos:**
```bash
# Levantar todo el proyecto
docker-compose up

# Parar todo
docker-compose down

# Ver logs
docker-compose logs -f backend

# Reconstruir contenedores
docker-compose up --build
```

### Puertos y Redes

#### ¿Qué es un Puerto?

Un **puerto** es como un número de puerta en un edificio (tu ordenador):

```
Tu Ordenador (localhost)
│
├── Puerto 80   → Sitios web (HTTP)
├── Puerto 443  → Sitios web seguros (HTTPS)
├── Puerto 3000 → Tu frontend React
├── Puerto 8080 → Tu backend Node.js
└── Puerto 5432 → Base de datos PostgreSQL
```

#### Mapeo de Puertos en Docker

```
Tu ordenador          Contenedor
localhost:3000  →→→  contenedor:3000
     ↑                      ↑
   Puerto            Puerto interno
   externo          del contenedor
```

**Ejemplo:**
- Accedes a `http://localhost:3000`
- Docker redirige a puerto `3000` del contenedor frontend
- Frontend responde

#### Redes Docker

Los contenedores en la misma red pueden hablar entre sí:

```
Frontend contenedor
    │
    └──→ http://backend:8080/api/users
            ↓
         Backend contenedor
            │
            └──→ postgresql://database:5432
                    ↓
                 Database contenedor
```

**Nota importante:**
- Dentro de Docker, usas nombres de servicio: `backend`, `database`
- Desde tu navegador, usas `localhost:puerto`

### Proxy Inverso (Nginx/Traefik)

#### ¿Qué hace un Proxy Inverso?

Es como un **recepcionista** que dirige el tráfico:

```
          Internet
             │
             ▼
    ┌─────────────────┐
    │  Proxy (Nginx)  │  Puerto 80/443 (único punto de entrada)
    └─────────────────┘
         │    │    │
         ▼    ▼    ▼
    ┌────┐ ┌────┐ ┌────┐
    │ F  │ │ B  │ │ DB │
    │ E  │ │ E  │ │    │
    └────┘ └────┘ └────┘
```

**Configuración Nginx:**
```nginx
server {
    listen 80;
    server_name transcendence.42.fr;

    # Frontend
    location / {
        proxy_pass http://frontend:3000;
    }

    # Backend API
    location /api {
        proxy_pass http://backend:8080;
    }

    # WebSocket
    location /ws {
        proxy_pass http://backend:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
    }
}
```

**Ventajas:**
- ✅ Un solo punto de entrada
- ✅ HTTPS centralizado
- ✅ Balanceo de carga
- ✅ Cacheo

---

## 🔌 Comunicación en Tiempo Real

### WebSocket: La Base del Multiplayer

#### Flujo de Batalla Completa

```
JUGADOR A                    SERVIDOR                    JUGADOR B
    │                           │                            │
    │──── connect() ───────────>│                            │
    │                           │<──── connect() ────────────│
    │                           │                            │
    │<──── room_assigned ───────│──── room_assigned ────────>│
    │                           │                            │
    │──── input: move(x,y) ────>│                            │
    │                           │ [Calcular nuevo estado]    │
    │<──── state: {...} ────────│──── state: {...} ─────────>│
    │                           │                            │
    │                           │<──── input: attack() ──────│
    │                           │ [Calcular daño]            │
    │<──── state: damage ───────│──── state: damage ────────>│
    │                           │                            │
```

#### Implementación Backend (Node.js + Socket.io)

```javascript
const io = require('socket.io')(server);

// Estructura de salas
const rooms = new Map();

io.on('connection', (socket) => {
  console.log('Jugador conectado:', socket.id);

  // Unirse a una batalla
  socket.on('join_battle', ({ playerId }) => {
    const room = findOrCreateRoom();
    socket.join(room);
    
    // Notificar a todos en la sala
    io.to(room).emit('player_joined', { playerId });
  });

  // Recibir input del jugador
  socket.on('player_input', ({ action, data }) => {
    const room = getPlayerRoom(socket.id);
    
    // Procesar input (movimiento, ataque, etc.)
    const newState = gameEngine.processInput(action, data);
    
    // Broadcast del nuevo estado a todos en la sala
    io.to(room).emit('game_state', newState);
  });

  // Desconexión
  socket.on('disconnect', () => {
    handlePlayerDisconnect(socket.id);
  });
});
```

#### Implementación Frontend (React + Socket.io Client)

```javascript
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

function BattleArena() {
  const [socket, setSocket] = useState(null);
  const [gameState, setGameState] = useState(null);

  useEffect(() => {
    // Conectar al servidor
    const newSocket = io('http://localhost:8080');
    setSocket(newSocket);

    // Escuchar actualizaciones de estado
    newSocket.on('game_state', (state) => {
      setGameState(state);
    });

    // Cleanup
    return () => newSocket.close();
  }, []);

  const handlePlayerMove = (x, y) => {
    if (socket) {
      socket.emit('player_input', {
        action: 'move',
        data: { x, y }
      });
    }
  };

  return (
    <div className="battle-arena">
      <GameCanvas gameState={gameState} />
      <Controls onMove={handlePlayerMove} />
    </div>
  );
}
```

### Sincronización Cliente-Servidor

#### Modelo: Servidor Autoritativo

```
┌─────────────────────────────────────────────────────────┐
│           SERVIDOR = FUENTE DE VERDAD                    │
│                                                          │
│  • Valida todos los inputs                              │
│  • Calcula colisiones                                    │
│  • Aplica daño                                           │
│  • Detecta cheats                                        │
│  • Broadcast estado final                               │
│                                                          │
└─────────────────────────────────────────────────────────┘
         │                              │
         ▼                              ▼
    ┌────────┐                     ┌────────┐
    │Cliente │                     │Cliente │
    │   A    │                     │   B    │
    └────────┘                     └────────┘
    • Envía inputs               • Envía inputs
    • Renderiza estado           • Renderiza estado
    • NO decide reglas           • NO decide reglas
```

**¿Por qué servidor autoritativo?**
- ✅ Previene cheating
- ✅ Todos ven la misma realidad
- ✅ Lógica centralizada
- ✅ Más fácil de mantener

#### Game Loop del Servidor

```javascript
class GameEngine {
  constructor() {
    this.tickRate = 60; // Updates por segundo
    this.players = new Map();
  }

  start() {
    setInterval(() => {
      this.update();
    }, 1000 / this.tickRate);
  }

  update() {
    // 1. Procesar inputs acumulados
    this.processInputs();
    
    // 2. Actualizar física del juego
    this.updatePhysics();
    
    // 3. Detectar colisiones
    this.checkCollisions();
    
    // 4. Aplicar reglas del juego
    this.applyGameRules();
    
    // 5. Enviar estado actualizado
    this.broadcastState();
  }

  processInputs() {
    for (const [playerId, inputs] of this.pendingInputs) {
      inputs.forEach(input => {
        this.applyInput(playerId, input);
      });
    }
    this.pendingInputs.clear();
  }

  applyInput(playerId, input) {
    const player = this.players.get(playerId);
    
    switch(input.action) {
      case 'move':
        this.movePlayer(player, input.data);
        break;
      case 'attack':
        this.performAttack(player, input.data);
        break;
    }
  }
}
```

### Técnicas Avanzadas (Para después)

#### Client Prediction
```javascript
// Cliente predice su propio movimiento antes de recibir confirmación
function handleInput(input) {
  // 1. Aplicar movimiento localmente (instantáneo)
  applyInputLocally(input);
  
  // 2. Enviar al servidor
  socket.emit('player_input', input);
  
  // 3. Guardar input para reconciliación
  pendingInputs.push(input);
}

// Cuando el servidor responde
socket.on('game_state', (state) => {
  // Reconciliar: corregir si hay diferencia
  reconcileWithServerState(state);
});
```

#### Interpolación
```javascript
// Suavizar movimiento entre estados
function interpolatePosition(current, target, alpha) {
  return {
    x: current.x + (target.x - current.x) * alpha,
    y: current.y + (target.y - current.y) * alpha
  };
}
```

---

## 🔒 Seguridad

### Autenticación y Autorización

#### JWT (JSON Web Tokens)

**Flujo completo:**

```
1. LOGIN
   Usuario envía credenciales
        ↓
   Backend valida en DB
        ↓
   Backend genera JWT
        ↓
   Cliente guarda JWT

2. PETICIONES AUTENTICADAS
   Cliente envía JWT en cada request
        ↓
   Backend verifica JWT
        ↓
   Si válido → procesa request
   Si inválido → 401 Unauthorized
```

**Implementación Backend:**

```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  // 1. Buscar usuario
  const user = await db.users.findOne({ username });
  if (!user) {
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }
  
  // 2. Verificar password
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }
  
  // 3. Generar JWT
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  res.json({ token, user: { id: user.id, username: user.username } });
});

// Middleware para verificar JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    req.user = user;
    next();
  });
}

// Ruta protegida
app.get('/api/profile', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});
```

**Implementación Frontend:**

```javascript
// Login
async function login(username, password) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  
  const data = await response.json();
  
  // Guardar token
  localStorage.setItem('token', data.token);
  
  return data.user;
}

// Hacer peticiones autenticadas
async function fetchProfile() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('/api/profile', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return response.json();
}
```

### Hashing de Contraseñas

**NUNCA guardes contraseñas en texto plano:**

```javascript
const bcrypt = require('bcrypt');

// Registro de usuario
app.post('/api/register', async (req, res) => {
  const { username, password, email } = req.body;
  
  // 1. Hash de la contraseña
  const saltRounds = 10;
  const password_hash = await bcrypt.hash(password, saltRounds);
  
  // 2. Guardar en DB
  const user = await db.users.create({
    username,
    password_hash,  // ← NUNCA 'password' directamente
    email
  });
  
  res.json({ success: true });
});
```

**¿Por qué bcrypt?**
- ✅ Algoritmo lento intencionalmente (previene brute force)
- ✅ Salt automático
- ✅ Estándar de la industria

### Protección contra Ataques Comunes

#### SQL Injection

**❌ NUNCA hagas esto:**
```javascript
// PELIGRO: SQL Injection vulnerable
const query = `SELECT * FROM users WHERE username = '${username}'`;
```

**✅ Usa prepared statements:**
```javascript
// Seguro: usando parametrized query
const query = 'SELECT * FROM users WHERE username = $1';
const result = await db.query(query, [username]);
```

#### XSS (Cross-Site Scripting)

**❌ Nunca renderices HTML sin sanitizar:**
```javascript
// PELIGRO
element.innerHTML = userInput;
```

**✅ Sanitiza o usa textContent:**
```javascript
// Seguro
element.textContent = userInput;

// O usa librería de sanitización
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userInput);
```

#### CSRF (Cross-Site Request Forgery)

```javascript
// Genera token CSRF
app.use(csrf());

// Incluye en formularios
<form>
  <input type="hidden" name="_csrf" value="{{ csrfToken }}">
</form>
```

#### Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

// Limitar intentos de login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos
  message: 'Demasiados intentos de login. Intenta más tarde.'
});

app.post('/api/login', loginLimiter, async (req, res) => {
  // ... lógica de login
});
```

### Variables de Entorno

**Nunca hardcodees secretos:**

```javascript
// ❌ MAL
const JWT_SECRET = 'mi_secreto_super_seguro';

// ✅ BIEN
const JWT_SECRET = process.env.JWT_SECRET;
```

**.env file:**
```
# .env (nunca subir a git!)
DATABASE_URL=postgresql://user:password@localhost:5432/transcendence
JWT_SECRET=generado_aleatoriamente_muy_largo
API_42_CLIENT_ID=tu_client_id
API_42_CLIENT_SECRET=tu_secret
```

**.gitignore:**
```
.env
.env.local
.env.*.local
```

---

## 🔧 Operaciones y Mantenimiento

### Logging

#### ¿Por qué son importantes los logs?

```
Sin logs          →  Bug en producción → ¿Qué pasó? 🤷
Con logs buenos   →  Bug en producción → Logs muestran el problema ✅
```

#### Niveles de Log

| Nivel | Cuándo usar | Ejemplo |
|-------|-------------|---------|
| **ERROR** | Errores graves | `logger.error('DB connection failed')` |
| **WARN** | Situaciones sospechosas | `logger.warn('Usuario intentó acción no permitida')` |
| **INFO** | Eventos importantes | `logger.info('Usuario logueado')` |
| **DEBUG** | Detalles para debugging | `logger.debug('Query ejecutado: SELECT...')` |

#### Implementación

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    // Errores en archivo separado
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    // Todo en combined.log
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// En desarrollo, también log a consola
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

// Uso
logger.info('Server started', { port: 8080 });
logger.error('Login failed', { username, reason: 'Invalid password' });
```

### Monitorización

**Qué monitorizar:**

```
Servidor:
  • CPU usage
  • RAM usage
  • Disk space
  
Aplicación:
  • Requests por segundo
  • Latencia promedio
  • Errores 4xx/5xx
  • Usuarios activos
  
Juego:
  • Jugadores online
  • Batallas activas
  • Latencia WebSocket
```

**Herramientas:**
- **Prometheus + Grafana**: Métricas y dashboards
- **ELK Stack**: Logging centralizado
- **Sentry**: Error tracking

### Testing

#### Pirámide de Testing

```
         /\
        /  \      E2E Tests (Pocos, lentos, completos)
       /────\
      /      \    Integration Tests (Algunos)
     /────────\
    /          \  Unit Tests (Muchos, rápidos)
   /────────────\
```

#### Unit Tests

```javascript
// userService.test.js
const { createUser, validatePassword } = require('./userService');

describe('User Service', () => {
  test('createUser debería generar hash', async () => {
    const user = await createUser('testuser', 'password123');
    expect(user.password_hash).not.toBe('password123');
  });

  test('validatePassword debería rechazar password incorrecto', async () => {
    const valid = await validatePassword('wrongpass', user.password_hash);
    expect(valid).toBe(false);
  });
});
```

#### Integration Tests

```javascript
// api.test.js
const request = require('supertest');
const app = require('./app');

describe('API Endpoints', () => {
  test('POST /api/login con credenciales válidas', async () => {
    const response = await request(app)
      .post('/api/login')
      .send({ username: 'testuser', password: 'password123' });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });
});
```

### Migraciones de Base de Datos

**¿Por qué migraciones?**
- ✅ Control de versiones del schema
- ✅ Cambios reproducibles
- ✅ Rollback si algo sale mal

```javascript
// migrations/001_create_users_table.js
exports.up = async (db) => {
  await db.query(`
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
};

exports.down = async (db) => {
  await db.query('DROP TABLE users;');
};
```

---

## 🚀 Roadmap de Implementación

### Fase 1: Setup Inicial (Semana 1)

**Objetivo: Entorno funcionando**

```
☐ Instalar Docker y Docker Compose
☐ Crear estructura de proyecto
☐ Configurar docker-compose.yml básico
☐ Levantar contenedor de PostgreSQL
☐ Conectar a DB y crear primera tabla
☐ Setup básico de Node.js/Express
☐ Setup básico de React

Test: Hacer una petición HTTP del frontend al backend
```

### Fase 2: Autenticación (Semana 2)

**Objetivo: Login/Register funcionando**

```
☐ Implementar hashing de passwords (bcrypt)
☐ Crear endpoints /register y /login
☐ Implementar JWT
☐ Crear middleware de autenticación
☐ Formulario de login en frontend
☐ Guardar token en localStorage
☐ Proteger rutas del frontend

Test: Usuario puede registrarse, hacer login, y acceder a ruta protegida
```

### Fase 3: Dashboard (Semana 3)

**Objetivo: Panel de usuario funcionando**

```
☐ Crear tabla de estadísticas en DB
☐ Endpoint para obtener perfil de usuario
☐ Endpoint para actualizar configuración
☐ Componentes React del dashboard
☐ Visualización de estadísticas
☐ Edición de perfil

Test: Usuario puede ver y editar su perfil
```

### Fase 4: Juego Básico (Semanas 4-5)

**Objetivo: Juego 2.5D básico funcionando**

```
☐ Setup de Phaser.js
☐ Crear escena básica del juego
☐ Implementar movimiento del personaje
☐ Sistema de combate básico (local)
☐ Animaciones básicas
☐ UI del juego (vida, habilidades)

Test: Puedes moverte y atacar en modo local
```

### Fase 5: Multiplayer (Semanas 6-7)

**Objetivo: Batallas en tiempo real**

```
☐ Implementar WebSocket (Socket.io)
☐ Sistema de salas/matchmaking
☐ Sincronización de posiciones
☐ Sincronización de combate
☐ Game loop del servidor
☐ Manejo de desconexiones

Test: Dos jugadores pueden batallar en tiempo real
```

### Fase 6: Pulido (Semana 8)

**Objetivo: Proyecto completo y presentable**

```
☐ Testing completo
☐ Manejo de errores
☐ Logging adecuado
☐ Documentación
☐ Despliegue en servidor
☐ SSL/HTTPS
☐ Optimizaciones de rendimiento

Test: Proyecto funciona estable con múltiples usuarios
```

---

## 📚 Recursos de Aprendizaje

### Documentación Oficial

| Tecnología | Link |
|------------|------|
| React | https://react.dev/ |
| Node.js | https://nodejs.org/docs/ |
| Express | https://expressjs.com/ |
| PostgreSQL | https://www.postgresql.org/docs/ |
| Docker | https://docs.docker.com/ |
| Socket.io | https://socket.io/docs/ |
| Phaser | https://phaser.io/learn |

### Tutoriales Recomendados

**Para empezar con web:**
1. MDN Web Docs (HTML/CSS/JS)
2. freeCodeCamp (Full Stack)

**Para React:**
1. Tutorial oficial de React
2. React + TypeScript Cheatsheet

**Para Node.js:**
1. Node.js Developer Roadmap
2. Node.js Best Practices

**Para juegos web:**
1. Phaser 3 Examples
2. Game Programming Patterns

### Comunidades

- 42 Slack channels
- Stack Overflow
- Reddit: r/webdev, r/gamedev
- Discord: servidores de React, Node.js, Phaser

---

## ❓ FAQ: Preguntas Frecuentes

### Sobre Arquitectura

**Q: ¿Empiezo con monolito o microservicios?**  
A: **Monolito**. Es tu primer proyecto web. Microservicios añaden complejidad innecesaria al principio.

**Q: ¿Debo usar TypeScript?**  
A: Para un primer proyecto, **JavaScript** es suficiente. TypeScript es mejor, pero añade curva de aprendizaje.

**Q: ¿React, Vue o Svelte?**  
A: **React** es la opción más segura en 42. Hay más recursos y más gente que puede ayudarte.

### Sobre Infraestructura

**Q: ¿Es obligatorio usar Docker?**  
A: No obligatorio, pero **muy recomendado**. Facilita enormemente el trabajo en equipo y la evaluación.

**Q: ¿Necesito Kubernetes?**  
A: **No**. Docker Compose es más que suficiente para Transcendence.

**Q: ¿Dónde despliego el proyecto?**  
A: Opciones:
- **Render/Railway**: PaaS simple, perfecto para empezar
- **DigitalOcean/Hetzner**: VPS si quieres más control
- **AWS**: Overkill para empezar, pero válido

### Sobre el Juego

**Q: ¿Cliente autoritativo o servidor autoritativo?**  
A: **Servidor autoritativo** siempre para multiplayer. Previene cheating.

**Q: ¿Qué significa 2.5D exactamente?**  
A: Gráficos 3D con perspectiva isométrica o fija. Parece 3D pero con gameplay 2D.

**Q: ¿Phaser o Three.js?**  
A: **Phaser** para juegos más simples estilo RPG top-down. **Three.js** si quieres gráficos 3D complejos.

### Sobre Seguridad

**Q: ¿OAuth es obligatorio?**  
A: Depende de tu subject. Si integras con la API de 42, sí. Si no, JWT es suficiente.

**Q: ¿Debo implementar 2FA?**  
A: No es obligatorio para la versión básica, pero suma puntos.

**Q: ¿Cómo protejo contra cheaters?**  
A: Servidor autoritativo + validación de todos los inputs + rate limiting.

---

## 🎓 Glosario de Términos

| Término | Definición |
|---------|------------|
| **API** | Application Programming Interface - Interfaz para que apps se comuniquen |
| **REST** | Estilo de arquitectura para APIs usando HTTP |
| **JWT** | JSON Web Token - Token para autenticación |
| **WebSocket** | Protocolo para comunicación bidireccional en tiempo real |
| **Docker** | Plataforma para crear y ejecutar contenedores |
| **Contenedor** | Entorno aislado que incluye app + dependencias |
| **Imagen** | Plantilla inmutable para crear contenedores |
| **Volumen** | Almacenamiento persistente en Docker |
| **ORM** | Object-Relational Mapping - Abstracción de DB |
| **CRUD** | Create, Read, Update, Delete - Operaciones básicas |
| **Middleware** | Función que procesa request antes de llegar al handler |
| **Proxy** | Intermediario entre cliente y servidor |
| **HTTPS** | HTTP Secure - HTTP cifrado con SSL/TLS |
| **CORS** | Cross-Origin Resource Sharing - Política de seguridad web |
| **Latencia** | Tiempo que tarda un mensaje en ir de A a B |
| **Throughput** | Cantidad de datos procesados por unidad de tiempo |
| **Rate Limiting** | Limitar número de requests en un periodo |
| **Salt** | Valor aleatorio añadido al hash de password |
| **Session** | Estado temporal de un usuario |
| **Stateless** | Sin guardar estado entre requests (como JWT) |

---

## 🎯 Checklist Final del Proyecto

### Funcionalidad Core

```
☐ Autenticación funciona (login/register)
☐ Dashboard muestra datos del usuario
☐ Juego 2.5D renderiza correctamente
☐ Multiplayer sincroniza jugadores
☐ Sistema de combate funciona
☐ Estadísticas se guardan en DB
```

### Infraestructura

```
☐ Docker Compose levanta todo el proyecto
☐ Frontend, backend y DB se comunican
☐ Proxy inverso configurado correctamente
☐ Variables de entorno externalizadas
☐ Volúmenes para persistencia de datos
```

### Seguridad

```
☐ Passwords hasheadas con bcrypt
☐ JWT implementado correctamente
☐ Inputs validados y sanitizados
☐ Rate limiting en endpoints críticos
☐ HTTPS en producción
☐ Secretos en variables de entorno
```

### Código y Documentación

```
☐ Código organizado y legible
☐ Comentarios en partes complejas
☐ README con instrucciones claras
☐ docker-compose.yml documentado
☐ .env.example con variables necesarias
```

### Testing y Calidad

```
☐ Tests unitarios básicos
☐ Tests de integración para API
☐ Manejo de errores implementado
☐ Logging configurado
☐ Sin console.log en producción
```

### Extra (Bonus)

```
☐ OAuth con API de 42
☐ Chat en tiempo real
☐ Sistema de rankings
☐ Achievements/logros
☐ Modo espectador
☐ Replay de batallas
```

---

## 🚀 Próximos Pasos

1. **Lee esta guía completa**
2. **Configura tu entorno de desarrollo**
3. **Sigue el roadmap fase por fase**
4. **No intentes hacerlo todo a la vez**
5. **Prueba cada parte antes de avanzar**
6. **Pide ayuda cuando la necesites**

### ¿Qué hacer ahora mismo?

Si es tu primera vez con todo esto:

1. Instala Docker Desktop
2. Crea un proyecto Node.js simple con Express
3. Haz una petición HTTP básica
4. Conecta a una base de datos PostgreSQL local
5. Dockeriza tu aplicación simple

Una vez que esto funcione, ya entiendes las bases. Entonces puedes empezar con el proyecto real.

---

## 💡 Consejos Finales

### Para el Desarrollo

- **No optimices prematuramente**: Haz que funcione primero, optimiza después
- **Un paso a la vez**: No intentes hacer todo en paralelo
- **Git commits frecuentes**: Guarda tu progreso constantemente
- **Documenta mientras desarrollas**: No dejes la documentación para el final

### Para el Trabajo en Equipo

- **Comunicación clara**: Usa Discord/Slack activamente
- **División de tareas**: Backend/Frontend/DevOps claramente separados
- **Code reviews**: Revisad el código entre vosotros
- **Estándares de código**: Acordad cómo formatear el código

### Para la Evaluación

- **Testea con evaluadores**: Haz que otros prueben tu proyecto antes de evaluar
- **Prepara la demo**: Ten un script de qué mostrar
- **Documenta edge cases**: Qué pasa si hay lag, si alguien se desconecta, etc.
- **Ten un plan B**: Backups de todo por si algo falla

---

**¡Mucha suerte con Transcendence! 🎮🚀**

*Esta guía es un documento vivo. Actualízala según vayas aprendiendo y descubriendo cosas nuevas.*
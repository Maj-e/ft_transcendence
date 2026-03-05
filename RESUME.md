# ft_transcendence - Project Resume

> **Complete guide to what's implemented, what you can try, and all useful commands**
>
> Last Updated: February 4, 2026

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [What's Already Implemented](#-whats-already-implemented)
3. [Architecture & Structure](#-architecture--structure)
4. [Technology Stack](#-technology-stack)
5. [All Useful Commands](#-all-useful-commands)
6. [What You Can Try Right Now](#-what-you-can-try-right-now)
7. [Available Pages & Routes](#-available-pages--routes)
8. [API Endpoints](#-api-endpoints)
9. [Services & Microservices](#-services--microservices)
10. [Game Logic System](#-game-logic-system)
11. [Development Workflow](#-development-workflow)
12. [Docker & Infrastructure](#-docker--infrastructure)
13. [Documentation Available](#-documentation-available)
14. [Next Steps & TODOs](#-next-steps--todos)

---

## 🎯 Project Overview

**ft_transcendence** is a full-stack web platform for 42 students that combines:
- Social features (authentication, profiles, dashboard)
- Real-time communication (WebSockets, Socket.io)
- Multiplayer 2.5D RPG game
- Microservices architecture
- Real-time monitoring system

**Project Type:** Monorepo with containerized microservices

**Main Goal:** Create an interactive platform where students can:
- Authenticate and manage profiles
- View real-time system monitoring
- Play an isometric RPG game
- Engage in coalition battles

---

## ✅ What's Already Implemented

### 1. **Infrastructure & DevOps**

- ✅ Docker containerization for all services
- ✅ Docker Compose orchestration
- ✅ Multi-network architecture (frontend-net, backend-net, service-net)
- ✅ Nginx reverse proxy with SSL/TLS support
- ✅ Development and production Dockerfiles
- ✅ Hot-reload enabled for all services
- ✅ Makefile for common operations

### 2. **Backend Services**

#### API Gateway
- ✅ HTTP server with routing
- ✅ Service registry for microservices
- ✅ Proxy routing to microservices
- ✅ WebSocket proxy support
- ✅ Health check endpoint
- ✅ Monitor event integration
- ✅ CORS configuration

#### Health Service (NestJS)
- ✅ Health check endpoint
- ✅ NestJS framework setup
- ✅ Controller implementation
- ✅ Timestamp tracking

#### Monitor Service
- ✅ In-memory event storage
- ✅ Event creation API
- ✅ Event listing with pagination
- ✅ Statistics aggregation
- ✅ Server-Sent Events (SSE) stream
- ✅ Real-time event broadcasting
- ✅ CORS enabled

#### Prueba Service (WebSocket Test)
- ✅ NestJS WebSocket Gateway
- ✅ Socket.io integration
- ✅ Event handling ("hello" event)
- ✅ Broadcast functionality
- ✅ CORS configuration

#### Nginx Proxy
- ✅ SSL/TLS termination
- ✅ Reverse proxy to frontend
- ✅ Reverse proxy to API gateway
- ✅ WebSocket upgrade support
- ✅ Socket.io path forwarding

### 3. **Frontend (React + Vite)**

#### Core Setup
- ✅ React 18.3.1 with TypeScript
- ✅ Vite build system
- ✅ React Router v7 for navigation
- ✅ Tailwind CSS for styling
- ✅ ESLint configuration
- ✅ Three.js integration (@react-three/fiber, @react-three/drei)

#### Pages Implemented
- ✅ **Landing Page** - Welcome screen with login button
- ✅ **Home Page** - Main dashboard with health check button
- ✅ **Monitor Page** - Real-time event monitoring with SSE
  - Event history display
  - Live event stream
  - Event creation form
  - Statistics dashboard
  - Filtering by event type
- ✅ **Stats Page** - Statistics view
- ✅ **Web Page** - Additional web interface
- ✅ **Game Page** - 3D game environment (Three.js demo)

#### Components
- ✅ **HealthButton** - Reusable health check button
- ✅ **LoginButton** - Authentication button

#### API Integration
- ✅ API client (`lib/api.ts`)
  - Health check function
  - Monitor events CRUD
  - Monitor statistics
  - SSE stream creation
- ✅ Socket.io client (`lib/socket.ts`)
  - WebSocket connection management
  - Singleton pattern

#### Routing
- ✅ Full client-side routing configured
- ✅ Protected routes (structure ready)

### 4. **Game Logic**

#### Character Classes
- ✅ BaseClass system
- ✅ Barbarian class
- ✅ Fighter class
- ✅ Mage class
- ✅ Ranger class
- ✅ Rogue class

#### Game Mechanics
- ✅ Buff system (`buffSystem.js`, `applyBuffs.js`, `tickBuffs.js`)
- ✅ Talent system (`talentSystem.js`, `applyTalents.js`)
- ✅ Weapon system (`weaponSystem.js`)
- ✅ Combat mechanics (`combat.js`, `mechanics.js`)
- ✅ Stat recomputation (`recomputeStats.js`)

#### Game Data
- ✅ Buffs configuration (JSON)
- ✅ Talents configuration (JSON)
- ✅ Weapons configuration (JSON)
- ✅ Empty map structure

#### Game Classes
- ✅ Client class
- ✅ Game class
- ✅ Player class

### 5. **Shared Types**

- ✅ User types and enums
- ✅ Role system (ADMIN, JUGADOR, INVITADO)
- ✅ Authentication DTOs
- ✅ Shared TypeScript interfaces

### 6. **Documentation**

Extensive documentation created covering:
- ✅ API documentation
- ✅ Gateway architecture
- ✅ Microservices design
- ✅ Docker setup
- ✅ WebSocket implementation
- ✅ Security guidelines
- ✅ Game design
- ✅ Multiplayer synchronization
- ✅ Technology stack explanation
- ✅ Workflow guides
- ✅ Port and network configuration
- ✅ Talents system design
- ✅ Contributing guidelines
- ✅ DevOps deployment
- ✅ Glossary

---

## 🏗️ Architecture & Structure

### Directory Structure

```
ft_transcendence/
├── backend/
│   ├── gateway/              # API Gateway (HTTP + WS proxy)
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── main.ts             # Server entry point
│   │   │   │   ├── app.module.ts       # Route registry
│   │   │   │   └── services/
│   │   │   │       ├── registry.ts     # Service configuration
│   │   │   │       └── monitor.client.ts
│   │   │   └── routes/
│   │   │       ├── health.route.ts     # Gateway health
│   │   │       └── proxy.route.ts      # Proxy logic
│   │   ├── Dockerfile.dev
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── proxy/                # Nginx reverse proxy
│   │   ├── nginx.conf        # SSL + routing config
│   │   └── Dockerfile
│   │
│   └── services/
│       ├── health/           # Health check microservice
│       │   ├── src/
│       │   │   ├── main.ts
│       │   │   ├── health.controller.ts
│       │   │   └── health.module.ts
│       │   └── package.json (NestJS)
│       │
│       ├── monitor/          # Event monitoring service
│       │   ├── src/
│       │   │   ├── main.ts   # Express server + SSE
│       │   │   └── db.ts     # In-memory event store
│       │   └── package.json
│       │
│       └── prueba/           # WebSocket test service
│           ├── src/
│           │   ├── main.ts
│           │   ├── prueba.controller.ts
│           │   ├── prueba.gateway.ts   # Socket.io gateway
│           │   └── prueba.module.ts
│           └── package.json (NestJS + Socket.io)
│
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── App.tsx          # Main app with routing
│   │   ├── main.tsx         # Entry point
│   │   ├── components/
│   │   │   ├── HealthButton/
│   │   │   └── LoginButton/
│   │   ├── lib/
│   │   │   ├── api.ts       # API client functions
│   │   │   └── socket.ts    # WebSocket client
│   │   └── pages/
│   │       ├── Landing/     # Landing page
│   │       ├── home/        # Home dashboard
│   │       ├── monitor/     # Monitoring dashboard
│   │       ├── stats/       # Statistics page
│   │       ├── web/         # Web page
│   │       └── Game/        # 3D game (Three.js)
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.cjs
│   └── package.json
│
├── game-logic/              # Game mechanics (standalone)
│   ├── srcs/
│   │   ├── main.js
│   │   ├── example.js
│   │   ├── classes/
│   │   │   ├── client.js
│   │   │   ├── game.js
│   │   │   └── player.js
│   │   └── systems/
│   │       ├── characterClasses/
│   │       │   ├── BaseClass.js
│   │       │   ├── barbarian.js
│   │       │   ├── fighter.js
│   │       │   ├── mage.js
│   │       │   ├── ranger.js
│   │       │   └── rogue.js
│   │       └── gameMechanics/
│   │           ├── applyBuffs.js
│   │           ├── applyTalents.js
│   │           ├── buffSystem.js
│   │           ├── combat.js
│   │           ├── mechanics.js
│   │           ├── recomputeStats.js
│   │           ├── talentSystem.js
│   │           ├── tickBuffs.js
│   │           └── weaponSystem.js
│   ├── data/
│   │   ├── buffs.json
│   │   ├── talents.json
│   │   └── weapons.json
│   ├── maps/
│   │   └── empty_map.js
│   ├── index.html
│   └── package.json
│
├── shared/                  # Shared TypeScript types
│   └── types.ts
│
├── docs/                    # Extensive documentation
│   ├── README.md
│   ├── API.md
│   ├── API_GATEWAY.md
│   ├── CONTENEDORES.md
│   ├── CONTRIBUTING.md
│   ├── DEPENDENCIAS.md
│   ├── DEVOPS_DEPLOY.md
│   ├── DOCKER.md
│   ├── EXTRA.md
│   ├── GAME_DESIGN.md
│   ├── GATEWAY.md
│   ├── GLOSSARY.md
│   ├── GUIDE.md
│   ├── MICROSERVICES.md
│   ├── MICROSERVICIOS.md
│   ├── MULTIPLAYER.md
│   ├── PROXY.md
│   ├── PUERTOS.md
│   ├── RUNTIME_FRAMEWORK.md
│   ├── SEGURIDAD.md
│   ├── SINCRO_CLI_SERV.md
│   ├── STACK.md
│   ├── TALENTS_SYSTEM.md
│   ├── WEBSOCKET.md
│   ├── WORKFLOW.md
│   └── Z_RESUME.md
│
├── docker-compose.yml       # Container orchestration
├── Makefile                 # Automation commands
├── package.json             # Root dependencies (Three.js)
└── estructura.txt           # Project structure notes
```

### Network Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    External Access                       │
│                   https://localhost:8443                 │
└─────────────────────────┬───────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    Nginx Proxy                           │
│                  (SSL Termination)                       │
│              frontend-net + backend-net                  │
└───────────────┬─────────────────────┬───────────────────┘
                │                     │
        ┌───────▼──────┐      ┌──────▼────────┐
        │   Frontend   │      │    Gateway    │
        │   (React)    │      │  (Node HTTP)  │
        │  Port: 80    │      │  Port: 3000   │
        └──────────────┘      └───────┬───────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
            ┌───────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
            │    Health    │  │   Monitor   │  │   Prueba    │
            │  (NestJS)    │  │  (Express)  │  │  (NestJS)   │
            │  Port: 3000  │  │ Port: 3000  │  │ Port: 3000  │
            └──────────────┘  └─────────────┘  └─────────────┘
                 backend-net       service-net      service-net
```

### Service Registry

The gateway maintains a service registry for dynamic routing:

- **Users Service** → `/api/users` (planned)
- **Auth Service** → `/api/auth` (planned)
- **Chat Service** → `/api/chat` (planned)
- **Game Service** → `/api/game` (planned)
- **Dashboard Service** → `/api/dashboard` (planned)
- **Notification Service** → `/api/notification` (planned)
- **Monitor Service** → `/api/monitor` ✅ (implemented)
- **Prueba Service** → `/api/prueba` ✅ (implemented)

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18.3.1
- **Build Tool:** Vite 5.4.2
- **Language:** TypeScript 5.6.2
- **Routing:** React Router DOM 7.13.0
- **Styling:** Tailwind CSS 3.4.9
- **3D Graphics:** Three.js 0.182.0, @react-three/fiber, @react-three/drei
- **WebSockets:** Socket.io-client 4.7.5
- **Linting:** ESLint

### Backend
- **Gateway:** Node.js with native HTTP module
- **Services:** NestJS 10.4.x (health, prueba)
- **Monitor:** Express.js
- **Language:** TypeScript 5.6+
- **WebSockets:** Socket.io
- **Runtime:** Node 20+

### Infrastructure
- **Containerization:** Docker
- **Orchestration:** Docker Compose
- **Reverse Proxy:** Nginx
- **SSL/TLS:** Self-signed certificates
- **Networks:** Bridge networking (3 isolated networks)

### Development Tools
- **Hot Reload:** tsx watch mode
- **Package Manager:** npm
- **TypeScript Compiler:** tsc
- **Live Server:** live-server (game-logic)

---

## 📝 All Useful Commands

### Docker & Containers

```bash
# Build and start all containers (detached mode)
make all
# OR
docker compose up --build -d

# View container logs (all services)
docker compose logs -f

# View logs for specific service
docker compose logs -f frontend
docker compose logs -f gateway
docker compose logs -f monitor

# Stop and remove containers
make clean
# OR
docker compose down

# Complete cleanup (containers + images + volumes + build cache)
make fclean

# Restart all services (fast, no rebuild)
make restart
# OR
docker compose restart

# Check running containers
docker ps

# Check container resource usage
docker stats

# Execute command in running container
docker exec -it frontend sh
docker exec -it gateway sh
docker exec -it monitor sh

# View docker networks
docker network ls
docker network inspect frontend-net
docker network inspect backend-net
docker network inspect service-net

# Check disk usage
docker system df
```

### Frontend Development

```bash
# Enter frontend container
docker exec -it frontend sh

# Inside container - run dev server (already running)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Install new package
npm install <package-name>
```

### Backend Development

```bash
# Gateway service
docker exec -it gateway sh
npm run dev        # Hot reload (already running)
npm run build      # Compile TypeScript
npm run start      # Run compiled code

# Health service
docker exec -it health sh
npm run dev        # Hot reload
npm run build      # Compile
npm run start      # Run

# Monitor service
docker exec -it monitor sh
npm run dev        # Hot reload
npm run build      # Compile
npm run start      # Run

# Prueba service
docker exec -it prueba sh
npm run dev        # Hot reload
npm run build      # Compile
npm run start      # Run
```

### Game Logic (Standalone)

```bash
# Navigate to game-logic
cd game-logic

# Run local dev server
npm run dev
# Opens browser at index.html with live reload
```

### Testing API Endpoints

```bash
# Health check (gateway)
curl https://localhost:8443/api/health -k

# Health check (health service)
curl https://localhost:8443/api/health -k

# Monitor - Get events
curl https://localhost:8443/api/monitor/events -k

# Monitor - Get stats
curl https://localhost:8443/api/monitor/stats -k

# Monitor - Create event
curl -X POST https://localhost:8443/api/monitor/events \
  -H "Content-Type: application/json" \
  -d '{"type":"info","source":"test","message":"Test event"}' -k

# Monitor - SSE stream
curl https://localhost:8443/api/monitor/stream -k

# WebSocket test (use browser console)
# See "What You Can Try" section below
```

### Git Commands

```bash
# Check status
git status

# Add files
git add .

# Commit changes
git commit -m "your message"

# View recent commits
git log --oneline -10

# Create branch
git checkout -b feature/your-feature

# View all branches
git branch -a

# Push to remote
git push origin your-branch
```

### Project Cleanup

```bash
# Remove all node_modules
find . -name "node_modules" -type d -prune -exec rm -rf '{}' +

# Remove all package-lock.json
find . -name "package-lock.json" -type f -delete

# Remove all dist folders
find . -name "dist" -type d -prune -exec rm -rf '{}' +

# Complete Docker cleanup (use make fclean instead)
docker system prune -a --volumes -f
```

### Useful Inspection Commands

```bash
# Check what ports are listening
docker exec gateway netstat -tlnp
docker exec frontend netstat -tlnp

# Check environment variables
docker exec gateway env
docker exec frontend env

# View Nginx config
docker exec proxy cat /etc/nginx/nginx.conf

# View SSL certificates
docker exec proxy ls -la /etc/ssl/

# Check DNS resolution between containers
docker exec gateway ping monitor
docker exec gateway ping health
```

---

## 🎮 What You Can Try Right Now

### 1. Access the Application

Open your browser and go to:
```
https://localhost:8443
```

**Note:** You'll get a security warning because it uses a self-signed SSL certificate. Click "Advanced" → "Proceed to localhost" (or equivalent in your browser).

### 2. Navigate Through Pages

- **Landing Page** (`/`)
  - See the welcome screen
  - Click "Login" button (front-end only, no auth yet)

- **Home Page** (`/home`)
  - Click "Check API Health" button
  - See status and timestamp alert
  - Event is automatically logged to monitor

- **Monitor Page** (`/monitor`)
  - View real-time event stream
  - See event history (last 100 events)
  - View statistics (total events, events by type)
  - Create new events using the form
  - Filter events by type
  - Watch events appear in real-time

- **Stats Page** (`/stats`)
  - Statistics view (placeholder for now)

- **Web Page** (`/web`)
  - Additional web interface (placeholder)

- **Game Page** (`/game`) - **Not in App.tsx routes yet**
  - 3D environment with Three.js
  - Red rotating cube
  - Orbit controls (mouse drag to rotate)

### 3. Test the Monitor System

#### Via Web Interface (Monitor Page)
1. Go to `https://localhost:8443/monitor`
2. Fill out the event form:
   - **Type:** info, error, audit, debug, or warning
   - **Source:** your service name
   - **Message:** description
   - **Payload:** JSON object (optional)
3. Click "Create Event"
4. Watch it appear in real-time in the event list

#### Via API (curl)
```bash
# Create an event
curl -X POST https://localhost:8443/api/monitor/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "info",
    "source": "test",
    "message": "Testing from command line",
    "payload": {"user": "chanin", "action": "manual_test"}
  }' -k

# Get recent events
curl https://localhost:8443/api/monitor/events?limit=10 -k

# Get statistics
curl https://localhost:8443/api/monitor/stats -k

# Listen to SSE stream (real-time)
curl https://localhost:8443/api/monitor/stream -k
```

### 4. Test WebSocket Connection (Prueba Service)

Open browser console at `https://localhost:8443` and run:

```javascript
// Connect to WebSocket
const socket = io("https://localhost:8443", {
  path: "/socket.io/",
  transports: ["websocket"]
});

// Listen for connection
socket.on("connect", () => {
  console.log("Connected:", socket.id);
});

// Listen for helloWorld event
socket.on("helloWorld", (data) => {
  console.log("Received helloWorld:", data);
});

// Send hello event
socket.emit("hello", { from: "browser_test" });

// Check connection status
socket.connected // should be true
```

You should see:
- Connection established
- `helloWorld` event received with your message

### 5. Explore the Game Logic

```bash
# Navigate to game-logic directory
cd game-logic

# Start dev server
npm run dev

# Browser opens automatically
# OR open http://localhost:8080/index.html
```

**What to try:**
- Open browser console and check for any game objects
- Examine `data/` folder for buffs, talents, weapons
- Look at character classes in `srcs/systems/characterClasses/`
- Review game mechanics in `srcs/systems/gameMechanics/`

### 6. Check Service Health

All services have health endpoints:

```bash
# Gateway health
curl https://localhost:8443/api/health -k

# Health service (via gateway)
curl https://localhost:8443/api/health -k

# Monitor service health
curl https://localhost:8443/api/monitor/health -k
```

### 7. View Container Logs

```bash
# Watch all logs in real-time
docker compose logs -f

# Watch specific service
docker compose logs -f monitor

# Show last 50 lines
docker compose logs --tail=50 gateway
```

### 8. Test Hot Reload

#### Frontend
1. Edit `frontend/src/pages/home/Home.tsx`
2. Change the `<h1>` text
3. Save the file
4. Browser should auto-refresh with changes

#### Backend
1. Edit `backend/services/monitor/src/main.ts`
2. Change a response message
3. Save the file
4. Service automatically restarts
5. Test with curl to see changes

---

## 🗺️ Available Pages & Routes

| Route | Component | Description | Status |
|-------|-----------|-------------|--------|
| `/` | Landing | Welcome page with login | ✅ Working |
| `/home` | Home | Main dashboard with health check | ✅ Working |
| `/stats` | Stats | Statistics view | ✅ Route exists (content placeholder) |
| `/monitor` | Monitor | Real-time event monitoring dashboard | ✅ Fully functional |
| `/web` | Web | Additional web interface | ✅ Route exists (content placeholder) |
| `/game` | Game | 3D game with Three.js | ⚠️ Component exists but not in routes |

**Note:** Add Game route to `App.tsx`:
```tsx
<Route path="/game" element={<Game />} />
```

---

## 🔌 API Endpoints

### Gateway Endpoints

| Method | Path | Description | Response |
|--------|------|-------------|----------|
| GET | `/api/health` | Gateway health check | `{status, timestamp}` |

### Monitor Service Endpoints

| Method | Path | Description | Parameters |
|--------|------|-------------|------------|
| GET | `/api/monitor/health` | Monitor health check | - |
| GET | `/api/monitor/events` | List events | `?limit=N` (default 50) |
| GET | `/api/monitor/stats` | Get statistics | - |
| GET | `/api/monitor/stream` | SSE event stream | - |
| POST | `/api/monitor/events` | Create event | Body: MonitorEventInput |

#### Monitor Event Input Schema

```typescript
{
  type: string;        // Required: "info", "error", "audit", etc.
  source?: string;     // Optional: service name (default "unknown")
  message: string;     // Required: event description
  payload?: any;       // Optional: additional data
}
```

#### Monitor Event Response Schema

```typescript
{
  id: number;          // Auto-generated
  type: string;
  source: string;
  message: string;
  payload: any | null;
  createdAt: number;   // Timestamp in ms
}
```

### Health Service Endpoints

| Method | Path | Description | Response |
|--------|------|-------------|----------|
| GET | `/api/health` (via gateway) | Health check | `{status, timestamp}` |

### Prueba Service (WebSocket)

| Event | Direction | Description | Payload |
|-------|-----------|-------------|---------|
| `hello` | Client → Server | Test event | `{from?: string}` |
| `helloWorld` | Server → All Clients | Broadcast response | `{message, from}` |

---

## 🏢 Services & Microservices

### Current Services

#### 1. **Frontend** (Port 80 internal)
- **Container:** frontend
- **Tech:** React + Vite
- **Network:** frontend-net
- **Hot Reload:** ✅ Yes
- **Purpose:** User interface

#### 2. **Gateway** (Port 3000 internal)
- **Container:** gateway
- **Tech:** Node.js HTTP
- **Network:** backend-net + service-net
- **Hot Reload:** ✅ Yes (tsx watch)
- **Purpose:** 
  - Route requests to microservices
  - Proxy HTTP and WebSocket traffic
  - Service registry
  - Health monitoring integration

#### 3. **Proxy** (Port 8443 external)
- **Container:** proxy
- **Tech:** Nginx
- **Network:** frontend-net + backend-net
- **Purpose:**
  - SSL/TLS termination
  - Reverse proxy
  - Single entry point
  - Load balancing (future)

#### 4. **Health** (Port 3000 internal)
- **Container:** health
- **Tech:** NestJS
- **Network:** backend-net
- **Hot Reload:** ✅ Yes
- **Purpose:** Service health checks

#### 5. **Monitor** (Port 3000 internal)
- **Container:** monitor
- **Tech:** Express + SSE
- **Network:** service-net
- **Hot Reload:** ✅ Yes
- **Purpose:**
  - Event logging and storage (in-memory)
  - Real-time event broadcasting
  - Statistics aggregation
  - Audit trail

#### 6. **Prueba** (Port 3000 internal)
- **Container:** prueba
- **Tech:** NestJS + Socket.io
- **Network:** service-net
- **Hot Reload:** ✅ Yes
- **Purpose:** WebSocket testing and demo

### Service Communication

```
Frontend (browser) 
  ↓ HTTPS
Nginx Proxy (8443)
  ↓ HTTP
Gateway (3000)
  ↓ HTTP Proxy
Microservices (Health, Monitor, Prueba)
```

### Planned Services (Not Yet Implemented)

- **Users Service** - User management
- **Auth Service** - Authentication & authorization
- **Chat Service** - Real-time messaging
- **Game Service** - Game server
- **Dashboard Service** - User dashboard
- **Notification Service** - Push notifications
- **Database Service** - PostgreSQL (future)

---

## 🎲 Game Logic System

### Location
`game-logic/` - Standalone module (not containerized yet)

### Character Classes

Each class inherits from `BaseClass.js`:

1. **Barbarian** - High HP, melee damage
2. **Fighter** - Balanced melee combat
3. **Mage** - Magic damage, low HP
4. **Ranger** - Ranged attacks, mobility
5. **Rogue** - Stealth, critical hits

### Game Systems

| System | File | Purpose |
|--------|------|---------|
| Buff System | `buffSystem.js` | Manage temporary bonuses/debuffs |
| Apply Buffs | `applyBuffs.js` | Apply buffs to character |
| Tick Buffs | `tickBuffs.js` | Update buff duration/effects |
| Talent System | `talentSystem.js` | Skill tree management |
| Apply Talents | `applyTalents.js` | Apply talents to character |
| Weapon System | `weaponSystem.js` | Weapon stats and effects |
| Combat | `combat.js` | Combat calculations |
| Mechanics | `mechanics.js` | Core game rules |
| Recompute Stats | `recomputeStats.js` | Recalculate character stats |

### Game Data

- **Buffs** (`data/buffs.json`) - Buff definitions
- **Talents** (`data/talents.json`) - Talent tree data
- **Weapons** (`data/weapons.json`) - Weapon configurations

### Core Classes

- **Client** (`classes/client.js`) - Client connection handler
- **Game** (`classes/game.js`) - Game state manager
- **Player** (`classes/player.js`) - Player entity

### How to Use

```bash
cd game-logic
npm run dev
```

Then open your browser (auto-opens) or go to `http://localhost:8080`

---

## 🔧 Development Workflow

### Starting Development

```bash
# 1. Start all services
make all

# 2. Wait for all services to be ready (check logs)
docker compose logs -f

# 3. Open browser
open https://localhost:8443

# 4. Start coding!
# All changes hot-reload automatically
```

### Making Changes

#### Frontend Changes
1. Edit files in `frontend/src/`
2. Save - Vite automatically reloads
3. Check browser (changes appear instantly)

#### Backend Changes
1. Edit files in `backend/*/src/`
2. Save - tsx watch restarts service
3. Check logs: `docker compose logs -f <service-name>`
4. Test with curl or browser

#### Adding New Routes
1. Frontend: Add route to `App.tsx`
2. Backend: Add route to gateway's `app.module.ts`
3. Implement handler in appropriate route file

#### Adding New Service
1. Create directory in `backend/services/`
2. Add Dockerfile.dev
3. Add package.json with scripts
4. Implement service
5. Add to docker-compose.yml
6. Add to gateway's service registry
7. Test: `docker compose up --build -d`

### Testing Workflow

```bash
# 1. Check service health
curl https://localhost:8443/api/health -k

# 2. Test specific endpoint
curl https://localhost:8443/api/monitor/events -k

# 3. View logs
docker compose logs -f monitor

# 4. Check container status
docker ps

# 5. Inspect network
docker network inspect backend-net
```

### Debugging

```bash
# View all logs
docker compose logs

# Follow specific service logs
docker compose logs -f gateway

# Execute commands in container
docker exec -it gateway sh

# Inside container, check environment
env | grep PORT

# Check network connectivity
docker exec gateway ping monitor
docker exec gateway ping health

# View Nginx error logs
docker exec proxy cat /var/log/nginx/error.log
```

---

## 🐳 Docker & Infrastructure

### Containers

| Container | Image | Purpose | Ports | Networks |
|-----------|-------|---------|-------|----------|
| frontend | Custom (React/Vite) | UI | 80 (internal) | frontend-net |
| gateway | Custom (Node.js) | API Gateway | 3000 (internal) | backend-net, service-net |
| proxy | Custom (Nginx) | Reverse Proxy | 8443 → 8443 | frontend-net, backend-net |
| health | Custom (NestJS) | Health checks | 3000 (internal) | backend-net |
| monitor | Custom (Express) | Event monitoring | 3000 (internal) | service-net |
| prueba | Custom (NestJS) | WS testing | 3000 (internal) | service-net |

### Networks

```yaml
frontend-net:
  - frontend
  - proxy

backend-net:
  - gateway
  - health
  - proxy

service-net:
  - gateway
  - monitor
  - prueba
```

**Why 3 networks?**
- **Isolation:** Services only talk to what they need
- **Security:** Frontend can't directly access internal services
- **Scalability:** Easy to add services to specific networks

### Volume Mounts

All services use volume mounts for hot reload:
```yaml
volumes:
  - ./service:/app       # Source code
  - /app/node_modules    # Preserve node_modules
```

### Environment Variables

Currently minimal. Can be added to `docker-compose.yml`:

```yaml
environment:
  - PORT=3000
  - NODE_ENV=development
  - MONITOR_SERVICE_URL=http://monitor:3000
```

### SSL Certificates

Located in `backend/proxy/` (not tracked in git):
- `fullchain.pem` - SSL certificate
- `privkey.pem` - Private key

**Generate new certificates:**
```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout backend/proxy/privkey.pem \
  -out backend/proxy/fullchain.pem \
  -subj "/CN=localhost"
```

---

## 📚 Documentation Available

Extensive documentation in `docs/` folder:

### Getting Started
- [README.md](docs/README.md) - Project overview
- [GUIDE.md](docs/GUIDE.md) - Beginner's guide
- [WORKFLOW.md](docs/WORKFLOW.md) - Development workflow
- [CONTRIBUTING.md](docs/CONTRIBUTING.md) - Contribution guidelines

### Architecture
- [MICROSERVICES.md](docs/MICROSERVICES.md) - Microservices architecture (English)
- [MICROSERVICIOS.md](docs/MICROSERVICIOS.md) - Microservices architecture (Spanish)
- [GATEWAY.md](docs/GATEWAY.md) - API Gateway details
- [API_GATEWAY.md](docs/API_GATEWAY.md) - Gateway implementation
- [PROXY.md](docs/PROXY.md) - Nginx proxy configuration

### Infrastructure
- [DOCKER.md](docs/DOCKER.md) - Docker setup and usage
- [CONTENEDORES.md](docs/CONTENEDORES.md) - Container details
- [PUERTOS.md](docs/PUERTOS.md) - Ports and networking
- [DEVOPS_DEPLOY.md](docs/DEVOPS_DEPLOY.md) - Deployment guide

### Technical
- [API.md](docs/API.md) - API documentation
- [WEBSOCKET.md](docs/WEBSOCKET.md) - WebSocket implementation
- [STACK.md](docs/STACK.md) - Technology stack explanation
- [RUNTIME_FRAMEWORK.md](docs/RUNTIME_FRAMEWORK.md) - Runtime details
- [DEPENDENCIAS.md](docs/DEPENDENCIAS.md) - Dependencies

### Game
- [GAME_DESIGN.md](docs/GAME_DESIGN.md) - Game design document
- [TALENTS_SYSTEM.md](docs/TALENTS_SYSTEM.md) - Talent system design
- [MULTIPLAYER.md](docs/MULTIPLAYER.md) - Multiplayer mechanics
- [SINCRO_CLI_SERV.md](docs/SINCRO_CLI_SERV.md) - Client-server sync

### Reference
- [GLOSSARY.md](docs/GLOSSARY.md) - Terms and definitions
- [SEGURIDAD.md](docs/SEGURIDAD.md) - Security considerations
- [EXTRA.md](docs/EXTRA.md) - Additional features
- [Z_RESUME.md](docs/Z_RESUME.md) - Conceptual overview

---

## 🚀 Next Steps & TODOs

### High Priority

- [ ] **Authentication System**
  - Implement user registration
  - Implement login/logout
  - JWT token management
  - Protected routes
  - Session handling

- [ ] **Database Integration**
  - Add PostgreSQL container
  - Set up Prisma or TypeORM
  - Create database schema
  - User data persistence
  - Game state persistence

- [ ] **Game Integration**
  - Add `/game` route to App.tsx
  - Integrate game-logic into main app
  - Create game service
  - Implement game server
  - Add game state management

- [ ] **User Dashboard**
  - Complete Stats page
  - Add user profile
  - Display game statistics
  - Show match history

### Medium Priority

- [ ] **Real-time Chat**
  - Create chat service
  - Implement chat UI
  - WebSocket chat rooms
  - Private messaging

- [ ] **Social Features**
  - Friend system
  - Friend requests
  - Online status
  - User search

- [ ] **Game Features**
  - Matchmaking system
  - Lobby system
  - Team formation
  - Coalition battles

- [ ] **Testing**
  - Unit tests (Jest)
  - Integration tests
  - E2E tests (Playwright/Cypress)
  - Load testing

### Low Priority

- [ ] **UI/UX Improvements**
  - Better styling
  - Animations
  - Responsive design
  - Dark mode

- [ ] **Admin Panel**
  - User management
  - System monitoring
  - Analytics dashboard
  - Ban/moderation tools

- [ ] **Production Deployment**
  - Production Dockerfiles
  - Environment management
  - CI/CD pipeline
  - Real SSL certificates
  - Domain setup

- [ ] **Performance**
  - Caching layer (Redis)
  - CDN for static assets
  - Database optimization
  - Load balancing

### Future Enhancements

- [ ] Notification system
- [ ] Achievement system
- [ ] Leaderboards
- [ ] Replays/spectating
- [ ] Mobile app (React Native)
- [ ] Voice chat
- [ ] Tournaments
- [ ] Marketplace/inventory
- [ ] Analytics and metrics

---

## 📊 Quick Reference

### Most Used Commands

```bash
# Start everything
make all

# Stop everything
make clean

# Complete cleanup
make fclean

# View logs
docker compose logs -f

# Restart service
docker compose restart <service-name>

# Test health
curl https://localhost:8443/api/health -k

# Test monitor
curl https://localhost:8443/api/monitor/events -k
```

### Access Points

- **Main App:** https://localhost:8443
- **Monitor Dashboard:** https://localhost:8443/monitor
- **Home Dashboard:** https://localhost:8443/home
- **Game Logic (local):** http://localhost:8080 (when running `npm run dev` in game-logic/)

### Key Files

- **Routes:** `frontend/src/App.tsx`
- **API Client:** `frontend/src/lib/api.ts`
- **Gateway Entry:** `backend/gateway/src/config/main.ts`
- **Service Registry:** `backend/gateway/src/config/services/registry.ts`
- **Docker Config:** `docker-compose.yml`
- **Nginx Config:** `backend/proxy/nginx.conf`

### Troubleshooting

**Container won't start?**
```bash
docker compose logs <service-name>
```

**Port already in use?**
```bash
# Check what's using port 8443
lsof -i :8443
# Kill process if needed
kill -9 <PID>
```

**Changes not reflecting?**
```bash
# Rebuild specific service
docker compose up -d --build <service-name>
```

**Network issues?**
```bash
# Recreate networks
docker compose down
docker compose up -d
```

---

## 📞 Getting Help

1. **Check Documentation:** See `docs/` folder
2. **View Logs:** `docker compose logs -f`
3. **Check Container Status:** `docker ps`
4. **Inspect Networks:** `docker network ls`
5. **Read Error Messages:** Most errors are self-explanatory

---

## ✅ Summary

You have a **working full-stack application** with:
- ✅ Containerized microservices architecture
- ✅ API Gateway with service routing
- ✅ Real-time monitoring system
- ✅ WebSocket support
- ✅ React frontend with routing
- ✅ 3D game environment (Three.js)
- ✅ Complete game logic system
- ✅ Hot reload for development
- ✅ SSL/TLS encryption
- ✅ Extensive documentation

**You can:**
- Browse the UI at https://localhost:8443
- Monitor events in real-time
- Test WebSocket connections
- Create and view events via API
- Develop with instant hot reload
- Scale by adding new services

**Next:** Implement authentication, add database, integrate the game!

---

**Happy Coding! 🚀**

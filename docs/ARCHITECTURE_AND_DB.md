# 🏗️ Arquitectura de Microservicios — Accounts & Player

> **Última actualización:** 17 de Febrero de 2026  
> **Autor:** Technical Lead  
> **Estado:** ✅ Implementado y operativo

---

## Índice

1. [Visión General](#1-visión-general)
2. [Diagrama de Arquitectura](#2-diagrama-de-arquitectura)
3. [Flujo de Login Completo](#3-flujo-de-login-completo)
4. [Esquemas de Base de Datos (ERD)](#4-esquemas-de-base-de-datos-erd)
   - 4.1 [Tabla `user_accounts` (Accounts Service)](#41-tabla-user_accounts-accounts-service)
   - 4.2 [Tabla `characters` (Player Service)](#42-tabla-characters-player-service)
5. [Justificación de Diseño](#5-justificación-de-diseño)
6. [Comunicación Inter-Servicios](#6-comunicación-inter-servicios)
7. [Infraestructura Docker](#7-infraestructura-docker)
8. [Decisiones Técnicas y Trade-offs](#8-decisiones-técnicas-y-trade-offs)

---

## 1. Visión General

El sistema sigue una **arquitectura de microservicios** donde la identidad del usuario y la lógica RPG del juego están completamente desacopladas en dos dominios independientes:

| Dominio | Servicio | Base de Datos | Responsabilidad |
|---------|----------|---------------|-----------------|
| **Identidad** | `users` (Accounts) | `accounts_db` (PostgreSQL) | OAuth2 con 42, datos de perfil, autenticación |
| **Juego RPG** | `player` | `player_db` (PostgreSQL) | Characters, stats, inventario, progresión |
| **Autenticación** | `auth` | — (stateless) | Orquestación del login, emisión de JWT |

Cada dominio posee su **propia base de datos aislada** (Database-per-Service Pattern), lo que garantiza que un fallo o migración en uno no afecte al otro.

---

## 2. Diagrama de Arquitectura

```mermaid
graph TB
    subgraph "Cliente"
        FE["🖥️ Frontend<br/>(React + Vite)"]
    end

    subgraph "Edge Layer"
        PROXY["🔒 Nginx Proxy<br/>:8443 (HTTPS)"]
        GW["🚪 API Gateway<br/>(NestJS)"]
    end

    subgraph "Auth Domain"
        AUTH["🔑 Auth Service<br/>(NestJS, Stateless)"]
        FT_API["42 Intra API<br/>(OAuth2 Provider)"]
    end

    subgraph "Accounts Domain"
        ACCOUNTS["👤 Accounts Service<br/>(NestJS + TypeORM)"]
        PG_ACC[("🗄️ accounts_db<br/>PostgreSQL 16")]
    end

    subgraph "Player Domain"
        PLAYER["⚔️ Player Service<br/>(NestJS + TypeORM)"]
        PG_PLAY[("🗄️ player_db<br/>PostgreSQL 16")]
    end

    subgraph "Game Domain"
        GAME["🎮 Game Engine<br/>(Node.js)"]
    end

    FE -->|HTTPS :8443| PROXY
    PROXY -->|/api/*| GW
    GW -->|/api/auth/*| AUTH
    GW -->|/api/users/*| ACCOUNTS
    GW -->|/api/player/*| PLAYER
    GW -->|/api/game/*| GAME

    AUTH -->|"1. OAuth2 Code Exchange"| FT_API
    AUTH -->|"2. POST /find-or-create"| ACCOUNTS
    AUTH -.->|"3. POST /characters<br/>(solo si isNew, crea fighter)"| PLAYER

    ACCOUNTS --> PG_ACC
    PLAYER --> PG_PLAY

    GAME -->|"PATCH /characters/:id<br/>(stats, inventory)"| PLAYER
    FE_GAME["🖥️ Frontend"] -->|"POST /characters<br/>(crear nueva clase)"| GW
    GW -->|forward| PLAYER

    style AUTH fill:#f9e79f,stroke:#f39c12,color:#000
    style ACCOUNTS fill:#aed6f1,stroke:#2980b9,color:#000
    style PLAYER fill:#a9dfbf,stroke:#27ae60,color:#000
    style GAME fill:#d2b4de,stroke:#8e44ad,color:#000
    style PG_ACC fill:#85c1e9,stroke:#2471a3,color:#000
    style PG_PLAY fill:#82e0aa,stroke:#1e8449,color:#000
```

### Leyenda de Conexiones

| Flecha | Significado |
|--------|-------------|
| Línea sólida → | Comunicación síncrona (HTTP `fetch`) |
| Línea punteada -.-> | Comunicación condicional (solo si `isNew === true`) |
| Línea doble ═══ | Conexión a base de datos (TCP/PostgreSQL) |

---

## 3. Flujo de Login Completo

Este diagrama muestra el camino exacto de los datos desde que el usuario hace clic en "Login con 42" hasta que el frontend recibe el JWT.

```mermaid
sequenceDiagram
    autonumber
    participant FE as 🖥️ Frontend
    participant PROXY as 🔒 Proxy
    participant GW as 🚪 Gateway
    participant AUTH as 🔑 Auth
    participant FT as 42 API
    participant ACC as 👤 Accounts
    participant DB_A as 🗄️ accounts_db
    participant PLAY as ⚔️ Player
    participant DB_P as 🗄️ player_db

    FE->>PROXY: GET /api/auth/login
    PROXY->>GW: Proxy pass
    GW->>AUTH: Forward
    AUTH-->>FE: 302 Redirect → 42 OAuth

    Note over FE,FT: El usuario inicia sesión en 42

    FE->>PROXY: GET /api/auth/callback?code=ABC123
    PROXY->>GW: Proxy pass
    GW->>AUTH: Forward

    rect rgb(255, 243, 205)
        Note over AUTH,FT: Paso 1 — OAuth2 Token Exchange
        AUTH->>FT: POST /oauth/token {code, client_id, client_secret}
        FT-->>AUTH: {access_token: "ft_xxx"}
        AUTH->>FT: GET /v2/me (Bearer ft_xxx)
        FT-->>AUTH: {id:42, login:"jdoe", email, projects_users, ...}
    end

    Note over AUTH: transformFtUser() → extrae profileData

    rect rgb(214, 234, 248)
        Note over AUTH,DB_A: Paso 2 — Accounts (findOrCreate)
        AUTH->>ACC: POST /find-or-create {ftId, login, email, profileData}
        ACC->>DB_A: SELECT * FROM user_accounts WHERE ft_id = 42
        alt Usuario NO existe
            DB_A-->>ACC: null
            ACC->>DB_A: INSERT INTO user_accounts (...)
            DB_A-->>ACC: UserAccountEntity
            ACC-->>AUTH: {account: {...}, isNew: true}
        else Usuario YA existe
            DB_A-->>ACC: UserAccountEntity existente
            ACC->>DB_A: UPDATE profile_data, last_login_at
            ACC-->>AUTH: {account: {...}, isNew: false}
        end
    end

    rect rgb(212, 239, 223)
        Note over AUTH,DB_P: Paso 3 — Player (solo si isNew)
        alt isNew === true
            AUTH->>PLAY: POST /characters {userId, name: "jdoe"}
            PLAY->>PLAY: Aplicar CLASS_DEFAULTS["fighter"]
            PLAY->>DB_P: INSERT INTO characters (...)
            DB_P-->>PLAY: CharacterEntity
            PLAY-->>AUTH: {id, name, className:"fighter", str:7, ...}
        else isNew === false
            Note over AUTH: Skip — Al menos un character ya existe
        end
    end

    Note over FE: El usuario puede crear más characters<br/>de otras clases después (POST /characters)
    end

    rect rgb(253, 237, 236)
        Note over AUTH: Paso 4 — Generar JWT
        AUTH->>AUTH: jwtService.sign({sub: accountId, login, role})
    end

    AUTH-->>FE: 302 Redirect → /auth/success?token=eyJhbG...
    FE->>FE: localStorage.setItem("access_token", token)
```

### Puntos Clave del Flujo

1. **Auth es stateless**: No tiene base de datos propia. Solo orquesta.
2. **La creación del Character es tolerante a fallos**: Si el Player Service no responde, el Account de todas formas se crea. El character se puede crear después manualmente.
3. **El JWT contiene solo datos mínimos**: `{sub, login, role}`. Los datos completos se obtienen de los servicios.
4. **Multi-character**: Al primer login se crea un fighter por defecto. El usuario puede crear characters adicionales (uno por clase, hasta 5) desde el frontend.

---

## 4. Esquemas de Base de Datos (ERD)

```mermaid
erDiagram
    user_accounts {
        uuid id PK "PrimaryGeneratedColumn('uuid')"
        int ft_id UK "ID único en la Intra 42"
        varchar(50) login UK "Login de 42 (ej: jdoe)"
        varchar(255) email UK "Email de 42"
        varchar(500) image_url "URL del avatar (nullable)"
        jsonb profile_data "Datos variables de 42"
        timestamptz created_at "Auto-generado"
        timestamptz updated_at "Auto-generado"
        timestamptz last_login_at "Última vez que hizo login"
    }

    characters {
        uuid id PK "PrimaryGeneratedColumn('uuid')"
        uuid user_id "Ref. lógica a user_accounts.id (índice)"
        varchar(50) name "Nombre del personaje"
        enum class_name "fighter|mage|rogue|ranger|barbarian"
        int str "Fuerza"
        int dex "Destreza"
        int int_ "Inteligencia"
        int con "Constitución"
        int melee "Skill cuerpo a cuerpo"
        int ranged "Skill a distancia"
        int magic "Skill mágica"
        int max_hp "HP máximo = 15 + con*2"
        int current_hp "HP actual"
        int magic_points "Puntos de magia"
        jsonb talents "Array de IDs de talentos"
        jsonb inventory "Array de IDs de items"
        jsonb spells "Array de IDs de hechizos"
        timestamptz created_at "Auto-generado"
        timestamptz updated_at "Auto-generado"
    }

    user_accounts ||--o{ characters : "1:N relación lógica (user_id + className UNIQUE)"
```

> **⚠️ Nota importante**: La relación entre `user_accounts` y `characters` es **lógica, no una Foreign Key real**. Al estar en bases de datos separadas, la integridad referencial se mantiene a nivel de aplicación (el Auth Service es el orquestador). Cada usuario puede tener **hasta 5 characters** (uno por clase: fighter, mage, rogue, ranger, barbarian). La unicidad se garantiza con un constraint compuesto `UNIQUE(user_id, class_name)`.

---

### 4.1 Tabla `user_accounts` (Accounts Service)

**Base de datos:** `accounts_db`  
**Container:** `postgres-accounts`  
**ORM Entity:** `UserAccountEntity` → tabla `user_accounts`

#### Columnas escalares

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, auto-generado | Identificador interno universal |
| `ft_id` | `int` | UNIQUE, NOT NULL | ID del usuario en la Intra 42 |
| `login` | `varchar(50)` | UNIQUE, NOT NULL | Login de 42 (ej: `jdoe`) |
| `email` | `varchar(255)` | UNIQUE, NOT NULL | Email institucional |
| `image_url` | `varchar(500)` | NULLABLE | URL del avatar |
| `created_at` | `timestamptz` | NOT NULL, auto | Fecha de creación |
| `updated_at` | `timestamptz` | NOT NULL, auto | Última actualización |
| `last_login_at` | `timestamptz` | NULLABLE | Último login |

#### Columna JSONB: `profile_data`

Se usa `JSONB` en lugar de columnas individuales por las siguientes razones:

1. **Flexibilidad**: Los datos de la API de 42 pueden cambiar (nuevos campos) sin necesidad de migraciones SQL.
2. **Consultas eficientes**: PostgreSQL soporta indexación GIN sobre JSONB, lo que permite búsquedas como `profile_data->>'coalition' = 'The Order'`.
3. **Atomicidad**: Un solo `UPDATE` actualiza todos los datos de 42 a la vez.

**Estructura del JSONB `profile_data`:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "displayName": "John Doe",
  "poolYear": "2023",
  "poolMonth": "july",
  "wallet": 1250,
  "correctionPoints": 14,
  "cursusLevel": 8.42,
  "isStaff": false,
  "coalition": "The Order",
  "approvedProjects": [
    {
      "id": 1314,
      "name": "Libft",
      "slug": "42cursus-libft",
      "finalMark": 125
    },
    {
      "id": 1316,
      "name": "ft_printf",
      "slug": "42cursus-ft_printf",
      "finalMark": 100
    }
  ],
  "projectScores": {
    "42cursus-libft": 125,
    "42cursus-ft_printf": 100,
    "42cursus-get_next_line": 112
  }
}
```

**Interfaz TypeScript correspondiente:**

```typescript
interface ProfileDataJson {
  firstName: string;
  lastName: string;
  displayName: string;
  poolYear: string | null;
  poolMonth: string | null;
  wallet: number;
  correctionPoints: number;
  cursusLevel: number;
  isStaff: boolean;
  coalition: string | null;
  approvedProjects: ApprovedProject[];
  projectScores: Record<string, number>;
}
```

---

### 4.2 Tabla `characters` (Player Service)

**Base de datos:** `player_db`  
**Container:** `postgres-player`  
**ORM Entity:** `CharacterEntity` → tabla `characters`

#### Filosofía de diseño

Los stats del Character mapean **directamente** el diseño del Game Designer, definido en `backend/game-logic/srcs/systems/characterClasses/BaseClass.js`:

```
┌──────────────────────────────────────────────────────────────────┐
│  BaseClass.js                                                    │
│  ├── Stats base:  str, dex, int, con                             │
│  ├── Skills:      melee, ranged, magic                           │
│  ├── Derivados:   maxHP = 15 + (con * 2), magicPoints = 10       │
│  └── Progresión:  talents[], inventory[], spells[]               │
└──────────────────────────────────────────────────────────────────┘
```

#### Stats iniciales por clase

Estos valores se aplican automáticamente al crear un character:

| Clase | STR | DEX | INT | CON | Melee | Ranged | Magic | maxHP |
|-------|-----|-----|-----|-----|-------|--------|-------|-------|
| **Fighter** | 7 | 5 | 4 | 7 | 2 | 0 | 0 | 29 |
| **Mage** | 3 | 4 | 8 | 4 | 0 | 0 | 3 | 23 |
| **Rogue** | 5 | 8 | 5 | 4 | 1 | 1 | 0 | 23 |
| **Ranger** | 5 | 7 | 5 | 5 | 0 | 2 | 0 | 25 |
| **Barbarian** | 9 | 4 | 3 | 8 | 2 | 0 | 0 | 31 |

> **Fórmula:** `maxHP = 15 + (con × 2)`

#### Columnas JSONB: `talents`, `inventory`, `spells`

Se usan arrays JSONB para:
- **`talents`**: IDs de talentos desbloqueados (ej: `["critical_strike", "shield_wall"]`)
- **`inventory`**: IDs de items equipados o en el inventario (ej: `["iron_sword", "leather_armor"]`)
- **`spells`**: IDs de hechizos aprendidos (ej: `["fireball", "heal"]`)

Estos arrays corresponden a los catálogos definidos en `backend/game-logic/data/`:
- `talents.json` — Catálogo de talentos disponibles
- `weapons.json` — Catálogo de armas
- `spells.json` — Catálogo de hechizos
- `buffs.json` — Catálogo de buffs/debuffs

La ventaja de JSONB: el Game Designer puede añadir nuevos talentos, armas o hechizos sin tocar la estructura de la BD.

---

## 5. Justificación de Diseño

### ¿Por qué separar Accounts y Player?

#### 5.1 Separation of Concerns (SoC)

```
ANTES (monolítico):                 DESPUÉS (separado):
┌──────────────────┐                ┌────────────────┐  ┌────────────────┐
│  Users Service   │                │   Accounts     │  │    Player      │
│  ├── ftId        │       →        │  ├── ftId      │  │  ├── stats     │
│  ├── login       │                │  ├── login     │  │  ├── inventory │
│  ├── rpgStats    │                │  ├── profile   │  │  ├── spells    │
│  ├── inventory   │                │  └── 42 data   │  │  └── talents   │
│  └── ftData      │                └────────────────┘  └────────────────┘
└──────────────────┘                  "¿Quién eres?"      "¿Qué puedes
                                                            hacer?"
```

- **Accounts** responde: _"¿Quién eres?"_ → Identidad, OAuth, datos de 42.
- **Player** responde: _"¿Qué puedes hacer en el juego?"_ → Stats, items, progresión.

#### 5.2 Seguridad

| Aspecto | Beneficio |
|---------|-----------|
| **Superficie de ataque reducida** | Un exploit en el Game Engine no expone emails ni datos OAuth |
| **Principio de mínimo privilegio** | El Game Engine solo habla con Player, nunca con Accounts |
| **Aislamiento de datos sensibles** | `accounts_db` puede tener políticas de backup y cifrado más estrictas |

#### 5.3 Escalabilidad Independiente

```
Alta carga en el juego (100 partidas simultáneas):
  Player Service → scale up (3 réplicas)
  Accounts Service → sin cambios (1 réplica)

Ola de logins (inicio de evento):
  Accounts Service → scale up (2 réplicas)
  Player Service → sin cambios
```

Cada servicio se escala según su propia demanda, sin desperdiciar recursos.

#### 5.4 Evolución Independiente

- El equipo de **identidad** puede cambiar el proveedor OAuth (de 42 a Google) sin tocar el juego.
- El equipo de **game design** puede añadir nuevos stats, habilidades o clases sin afectar la autenticación.
- Las **migraciones de BD** son independientes y no bloquean entre sí.

---

## 6. Comunicación Inter-Servicios

### Protocolo: HTTP + JSON (REST)

Se usa `fetch` nativo de Node.js (disponible en NestJS con Node 18+) en lugar de Axios o gRPC por simplicidad.

### 6.1 Auth → Accounts (`callAccountsService`)

```
POST http://users:3000/find-or-create
Content-Type: application/json
Timeout: 5000ms

{
  "ftId": 12345,
  "login": "jdoe",
  "email": "jdoe@student.42.fr",
  "imageUrl": "https://cdn.intra.42.fr/users/medium_jdoe.jpg",
  "profileData": {
    "firstName": "John",
    "lastName": "Doe",
    "displayName": "John Doe",
    "cursusLevel": 8.42,
    "isStaff": false,
    "coalition": null,
    "approvedProjects": [...],
    "projectScores": {...}
  }
}
```

**Respuesta:**
```json
{
  "account": {
    "id": "a1b2c3d4-e5f6-...",
    "ftId": 12345,
    "login": "jdoe",
    "email": "jdoe@student.42.fr",
    "imageUrl": "https://...",
    "profileData": { ... },
    "createdAt": "2026-02-16T10:00:00Z",
    "updatedAt": "2026-02-16T10:00:00Z",
    "lastLoginAt": "2026-02-16T10:00:00Z"
  },
  "isNew": true
}
```

### 6.2 Auth → Player (`callPlayerService`, condicional)

Solo se ejecuta cuando `isNew === true` (crea el primer character, fighter por defecto).
El usuario puede crear characters de otras clases después con la misma ruta:

```
POST http://player:3000/characters
Content-Type: application/json
Timeout: 5000ms

{
  "userId": "a1b2c3d4-e5f6-...",
  "name": "jdoe",
  "className": "fighter"
}
```

> Un usuario puede tener **hasta 5 characters** (uno por clase). Si intenta crear un segundo fighter, recibe `409 Conflict`.

**Respuesta:**
```json
{
  "id": "f7g8h9i0-...",
  "userId": "a1b2c3d4-e5f6-...",
  "name": "jdoe",
  "className": "fighter",
  "str": 7, "dex": 5, "int": 4, "con": 7,
  "melee": 2, "ranged": 0, "magic": 0,
  "maxHP": 29, "currentHP": 29, "magicPoints": 10,
  "talents": [], "inventory": [], "spells": [],
  "createdAt": "2026-02-16T10:00:00Z",
  "updatedAt": "2026-02-16T10:00:00Z"
}
```

### 6.3 Game Engine → Player (actualizaciones en partida)

```
PATCH http://player:3000/characters/{characterId}
Content-Type: application/json

{
  "currentHP": 15,
  "inventory": ["iron_sword", "health_potion", "leather_armor"],
  "spells": ["fireball"]
}
```

### 6.4 Resiliencia y Tolerancia a Fallos

| Escenario | Comportamiento |
|-----------|---------------|
| Accounts Service caído | Auth **lanza excepción** → login falla (es crítico) |
| Player Service caído | Auth **logea warning** → login continúa sin character |
| Timeout (>5s) | AbortController cancela la petición |
| Character ya existe (409) | Auth ignora — un character de esa clase ya se creó en un login anterior |

```typescript
// En auth.service.ts — callPlayerService es fire-and-forget (non-fatal)
catch (error: any) {
  console.error("[auth] Player Service unreachable:", error.message);
  // NO lanza excepción — el account ya se creó correctamente
}
```

---

## 7. Infraestructura Docker

### Contenedores y Redes

```mermaid
graph LR
    subgraph frontend-net
        FE[frontend]
        PROXY[proxy :8443]
    end

    subgraph backend-net
        GW[gateway]
        HEALTH[health]
        ACCOUNTS[users]
        PLAYER[player]
    end

    subgraph service-net
        AUTH[auth]
        MONITOR[monitor]
        GW_S[gateway]
        ACCOUNTS_S[users]
        PLAYER_S[player]
        PG_A[(postgres-accounts)]
        PG_P[(postgres-player)]
    end

    PROXY --> GW
    GW --> AUTH
    GW --> ACCOUNTS
    GW --> PLAYER
    AUTH --> ACCOUNTS_S
    AUTH --> PLAYER_S
    ACCOUNTS_S --> PG_A
    PLAYER_S --> PG_P
```

### Variables de Entorno

#### Accounts (`postgres-accounts`)
```env
ACCOUNTS_DB_USER=accounts          # default
ACCOUNTS_DB_PASSWORD=accounts_secret   # default
ACCOUNTS_DB_NAME=accounts_db       # default
```

#### Player (`postgres-player`)
```env
PLAYER_DB_USER=player              # default
PLAYER_DB_PASSWORD=player_secret   # default
PLAYER_DB_NAME=player_db           # default
```

#### Auth Service
```env
ACCOUNTS_SERVICE_URL=http://users:3000    # Resuelve por Docker DNS
PLAYER_SERVICE_URL=http://player:3000     # Resuelve por Docker DNS
```

### Volúmenes Persistentes

```yaml
volumes:
  accounts-db-data:   # /var/lib/postgresql/data de postgres-accounts
  player-db-data:     # /var/lib/postgresql/data de postgres-player
```

Los datos persisten entre reinicios de contenedores. Para un **reset completo**:

```bash
docker compose down -v   # Elimina volúmenes — BORRA TODOS LOS DATOS
```

---

## 8. Decisiones Técnicas y Trade-offs

### ✅ Decisiones adoptadas

| Decisión | Motivo |
|----------|--------|
| **JSONB para `profile_data`** | La API de 42 puede añadir campos; evita migraciones constantes |
| **JSONB para `talents`, `inventory`, `spells`** | El Game Designer puede añadir nuevos items sin schema migration |
| **UUID como PK** | Evita colisiones en entornos distribuidos; no expone información secuencial |
| **`userId` como referencia lógica** (no FK) | DBs separadas no soportan FK cross-database |
| **`UNIQUE(userId, className)`** | Permite múltiples characters por usuario, pero máximo uno por clase |
| **`fetch` nativo vs Axios** | Menos dependencias; Node 18+ lo incluye nativamente |
| **Timeout de 5s con AbortController** | Evita que el login se bloquee indefinidamente |
| **Player call non-fatal** | Prioriza la creación del Account; el character se puede crear después |

### ⚠️ Trade-offs conocidos

| Trade-off | Impacto | Mitigación |
|-----------|---------|------------|
| Sin FK real entre `user_accounts` y `characters` | Posible inconsistencia (Account sin Character) | Auth orquesta la creación del primer character; endpoint `POST /characters` como fallback para crear más |
| Sin message queue (Redis/RabbitMQ) | Acoplamiento temporal entre servicios | Aceptable para el volumen actual; migrar a eventos si escala |
| `DB_SYNC=true` en dev | TypeORM auto-crea tablas; inseguro en producción | Usar migraciones en producción (`synchronize: false`) |
| Un solo proceso por servicio | Sin HA (High Availability) | Suficiente para el scope de 42; Docker restart policy como safety net |

---

> **Siguiente paso:** Consultar [`API_INTEGRATION_GUIDE.md`](API_INTEGRATION_GUIDE.md) para ejemplos prácticos de integración para frontend y game engine.

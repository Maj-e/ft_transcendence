# 🏗️ Users Service — Documento de Arquitectura

## 📋 Índice
1. [Diagnóstico del estado anterior](#diagnóstico)
2. [Decisiones de diseño](#decisiones-de-diseño)
3. [Arquitectura resultante](#arquitectura-resultante)
4. [Cambios realizados](#cambios-realizados)
5. [Comunicación entre servicios](#comunicación-entre-servicios)
6. [Esquema de base de datos](#esquema-de-base-de-datos)
7. [Cómo levantar el entorno](#cómo-levantar-el-entorno)
8. [Flujo completo de login](#flujo-completo-de-login)

---

## Diagnóstico

### Problema identificado

El servicio `Auth` funcionaba correctamente con OAuth2 de 42, pero **no persistía los datos del usuario**. El método `findOrCreateUser()` en `auth.service.ts` creaba un objeto `User` en memoria con `crypto.randomUUID()` en cada login, lo que significaba:

- Cada login generaba un **UUID nuevo** → el usuario "no existía" entre sesiones.
- Los RPG stats se **recalculaban** cada vez → se perdía el progreso.
- El JWT contenía **todos** los datos del usuario (rpgStats, ftData) como workaround → payload pesado.
- La estrategia JWT (`jwt.strategy.ts`) reconstruía el usuario **desde el payload** en vez de consultar una BD.

### Archivos del Auth Service modificados

| Archivo | Cambio |
|---------|--------|
| `auth.service.ts` | `findOrCreateUser()` → llamada HTTP a Users Service. `generateJwt()` → payload ligero. |
| `interfaces/jwt-payload.interface.ts` | Eliminados `displayName`, `imageUrl`, `rpgStats`, `ftData` del JWT. |
| `strategies/jwt.strategy.ts` | `validate()` → consulta al Users Service para obtener datos reales; fallback a JWT si no responde. |

---

## Decisiones de diseño

| Decisión | Justificación |
|----------|---------------|
| **TypeORM** sobre Prisma | Integración nativa con NestJS (`@nestjs/typeorm`), decoradores familiares, y evita generar un cliente externo. |
| **PostgreSQL independiente** | Cada microservicio debe tener su propia BD (principio de database-per-service). Sin compartir schemas. |
| **`jsonb` para rpgStats y ftData** | Permite evolucionar el esquema RPG sin migraciones constantes. Postgres `jsonb` tiene índices y queries eficientes. |
| **HTTP síncrono** (no message queue) | Simplicidad; el flujo Auth → Users es request/response directo. Se puede migrar a NATS/RabbitMQ más adelante. |
| **JWT ligero (solo sub/login/role)** | Con BD real, ya no necesitamos llevar todos los datos en el token. Se consultan del Users Service cuando hacen falta. |
| **`synchronize: true`** en dev | TypeORM sincroniza el schema automáticamente en desarrollo. En producción se deben usar migraciones. |

---

## Arquitectura resultante

```
                                    ┌──────────────────┐
                    ┌──────────────►│   Frontend       │
                    │               │   (Vite + React) │
                    │               └──────────────────┘
                    │
              ┌─────┴──────┐
              │   Proxy    │ :8443
              │  (nginx)   │
              └─────┬──────┘
                    │
              ┌─────┴──────┐
              │  Gateway   │ :3000 (interno)
              │  (Node.js) │
              └──┬────┬────┘
                 │    │
        ┌────────┘    └───────┐
        │                     │
  ┌─────┴─────┐         ┌─────┴─────┐
  │   Auth    │         │   Users   │
  │  Service  │────────►│  Service  │
  │   :3000   │  HTTP   │   :3000   │
  └───────────┘         └─────┬─────┘
                              │
                        ┌─────┴─────┐
                        │ users-db  │
                        │ Postgres  │
                        │   :5432   │
                        └───────────┘
```

### Redes Docker

| Red | Contenedores | Propósito |
|-----|-------------|-----------|
| `frontend-net` | frontend, proxy | Comunicación frontend ↔ proxy |
| `backend-net` | proxy, gateway, auth, users, health | Gateway → microservicios |
| `service-net` | gateway, auth, users, monitor, prueba | Comunicación inter-servicios |

---

## Cambios realizados

### 1. Nuevo servicio: `backend/services/users/`

```
backend/services/users/
├── Dockerfile              # Build de producción (multi-stage)
├── Dockerfile.dev          # Build de desarrollo (hot reload)
├── package.json            # NestJS + TypeORM + pg
├── tsconfig.json
└── src/
    ├── main.ts             # Bootstrap NestJS
    ├── users.module.ts     # Root module con TypeORM
    ├── users.controller.ts # REST endpoints + find-or-create
    ├── users.service.ts    # Lógica de negocio + repositorio
    ├── config/
    │   └── database.config.ts  # Config TypeORM desde env vars
    ├── dto/
    │   ├── create-user.dto.ts  # DTO validado para crear/buscar usuario
    │   └── update-user.dto.ts  # DTO parcial para actualizaciones
    └── entities/
        └── user.entity.ts      # Entidad TypeORM con jsonb columns
```

### 2. Nuevo contenedor: `users-db`

PostgreSQL 16 dedicado con:
- Volumen persistente: `users-db-data`
- Healthcheck con `pg_isready`
- Red: `service-net`

### 3. `docker-compose.yml`

Añadidos:
- Servicio `users-db` (PostgreSQL)
- Servicio `users` (NestJS)
- Volumen `users-db-data`
- `depends_on` con `condition: service_healthy` para que Users espere a que Postgres esté listo

### 4. Auth Service (modificaciones)

| Archivo | Antes | Después |
|---------|-------|---------|
| `auth.service.ts:findOrCreateUser()` | Creaba `User` en memoria con `crypto.randomUUID()` | `POST http://users:3000/find-or-create` con timeout de 5s |
| `auth.service.ts:generateJwt()` | JWT con rpgStats, ftData, displayName, imageUrl | JWT ligero: solo `sub`, `login`, `role` |
| `jwt-payload.interface.ts` | 8 campos | 3 campos (+iat/exp automáticos) |
| `jwt.strategy.ts:validate()` | Reconstruía usuario desde JWT payload | `GET http://users:3000/{id}` con fallback a JWT |

### 5. `.env.example`

Nuevo archivo con todas las variables necesarias documentadas.

---

## Comunicación entre servicios

### Auth → Users (Docker network)

Los contenedores en la misma red Docker se resuelven por **nombre del servicio** como hostname:

```
┌───────────────┐    POST /find-or-create     ┌───────────────┐
│  auth:3000    │ ──────────────────────────► │  users:3000   │
│               │         HTTP                │               │
│  (service-net │    JSON body con            │  (service-net │
│   backend-net)│    ftData + rpgStats        │   backend-net)│
└───────────────┘                             └───────────────┘
```

**URL interna:** `http://users:3000/find-or-create`  
**Configurada en:** `authConfig.usersServiceUrl` (env var `USERS_SERVICE_URL`)

### Flujo de la llamada HTTP

```typescript
// Auth Service → Users Service
const response = await fetch("http://users:3000/find-or-create", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    ftId: 12345,
    login: "jdoe",
    email: "jdoe@student.42.fr",
    displayName: "John Doe",
    imageUrl: "https://cdn.intra.42.fr/...",
    role: "PLAYER",
    rpgStats: { strength: 8, intelligence: 12, charisma: 7, luck: 9, experience: 0, level: 1 },
    ftData: { /* snapshot completo de 42 */ }
  }),
});

const user = await response.json();
// → { id: "uuid-real", ftId: 12345, login: "jdoe", ... }
```

### Endpoint `POST /find-or-create` (Users Service)

- Si `ftId` ya existe en la BD → **actualiza** lastLoginAt, email, displayName, ftData y retorna el usuario.
- Si `ftId` no existe → **crea** un nuevo registro con UUID generado por PostgreSQL.
- **NO sobreescribe rpgStats** en re-login (el progreso del juego se preserva).

---

## Esquema de base de datos

### Tabla `users`

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, auto-generated | Identificador interno |
| `ftId` | `integer` | UNIQUE, INDEX | ID en la API de 42 |
| `login` | `varchar(50)` | UNIQUE, INDEX | Login de 42 |
| `email` | `varchar(255)` | | Email de 42 |
| `displayName` | `varchar(100)` | | Nombre mostrado |
| `imageUrl` | `varchar(500)` | NULLABLE | URL del avatar |
| `role` | `enum(ADMIN,PLAYER,GUEST)` | DEFAULT PLAYER | Rol en el sistema |
| `rpgStats` | `jsonb` | DEFAULT {} | Stats del RPG |
| `ftData` | `jsonb` | DEFAULT {} | Snapshot de datos de 42 |
| `createdAt` | `timestamptz` | auto | Fecha de creación |
| `updatedAt` | `timestamptz` | auto | Última actualización |
| `lastLoginAt` | `timestamptz` | NULLABLE | Último login |

### Ejemplo de `rpgStats` (jsonb)

```json
{
  "strength": 8,
  "intelligence": 12,
  "charisma": 7,
  "luck": 9,
  "experience": 1250,
  "level": 3
}
```

---

## Cómo levantar el entorno

### 1. Crear el archivo `.env`

```bash
cp .env.example .env
# Rellenar FT_CLIENT_ID, FT_CLIENT_SECRET, JWT_SECRET
```

### 2. Levantar los servicios

```bash
# Todos los servicios
docker compose up --build

# Solo Users + DB (para desarrollo aislado)
docker compose up --build users-db users
```

### 3. Verificar que funciona

```bash
# Health check del Users Service
curl http://localhost:8443/api/users/health

# Ver logs
docker compose logs -f users users-db
```

### 4. Acceder a la BD directamente (debug)

```bash
docker exec -it users-db psql -U users -d users_db

# Ver tabla de usuarios
SELECT id, login, role, "lastLoginAt" FROM users;
```

---

## Flujo completo de login

```
 Usuario          Frontend           Proxy         Gateway         Auth             Users         Users-DB
   │                 │                 │              │              │                │              │
   │─── Click ──────►│                 │              │              │                │              │
   │  "Login 42"     │─── GET ────────►│              │              │                │              │
   │                 │ /api/auth/login │──── proxy ──►│              │                │              │
   │                 │                 │              │── forward ──►│                │              │
   │                 │                 │              │              │                │              │
   │◄── Redirect 302 ┤◄────────────────┤◄─────────────┤◄─────────────┤                │              │
   │  api.intra.42.fr│                 │              │              │                │              │
   │                 │                 │              │              │                │              │
   │─── Login 42 ───►│ (42 Intra)      │              │              │                │              │
   │◄── Callback ────┤ ?code=ABC123    │              │              │                │              │
   │                 │─── GET ────────►│── proxy ────►│── forward ──►│                │              │
   │                 │  /api/auth/     │              │              │                │              │
   │                 │  callback?code= │              │              │── exchange ───►│ 42 API       │
   │                 │                 │              │              │◄── tokens ─────┤              │
   │                 │                 │              │              │── fetch /me ──►│ 42 API       │
   │                 │                 │              │              │◄── user data ──┤              │
   │                 │                 │              │              │                │              │
   │                 │                 │              │              │── POST ───────►│              │
   │                 │                 │              │              │  /find-or-     │── UPSERT ───►│
   │                 │                 │              │              │   create       │◄── user ─────┤
   │                 │                 │              │              │◄── user ───────┤              │
   │                 │                 │              │              │                │              │
   │                 │                 │              │              │── sign JWT ───►│ (internal)   │
   │                 │                 │              │              │  {sub, login,  │              │
   │                 │                 │              │              │   role}        │              │
   │                 │                 │              │              │                │              │
   │◄── Redirect 302 ┤◄────────────────┤◄─────────────┤◄─────────────┤                │              │
   │  /auth/success  │                 │              │              │                │              │
   │  ?token=JWT     │                 │              │              │                │              │
```

---

## API del Users Service

### Endpoints

| Método | Ruta | Descripción | Usado por |
|--------|------|-------------|-----------|
| `GET` | `/health` | Health check | Gateway, Monitor |
| `POST` | `/find-or-create` | Buscar o crear usuario desde login 42 | **Auth Service** |
| `GET` | `/` | Listar todos los usuarios | Admin, Dashboard |
| `GET` | `/:id` | Obtener usuario por UUID | **Auth JWT Strategy**, Game |
| `GET` | `/by-ft-id/:ftId` | Buscar por ID de 42 | Internal |
| `GET` | `/by-login/:login` | Buscar por login de 42 | Chat, Game |
| `GET` | `/:id/points-info` | Coalition y scores de proyectos | **Player Service**, Game |
| `PATCH` | `/:id` | Actualizar usuario parcialmente | Game (rpgStats), Admin |
| `DELETE` | `/:id` | Eliminar usuario | Admin |

---

## Próximos pasos

1. **Autenticación inter-servicios:** Añadir un header `X-Internal-Service-Key` para que solo servicios autorizados puedan llamar a `POST /find-or-create`.
2. **Migraciones TypeORM:** Desactivar `synchronize` y configurar migraciones para producción.
3. **Cache:** Implementar cache de usuarios en Auth para evitar llamadas HTTP en cada `validate()`.
4. **Tests:** Tests unitarios para `UsersService` y tests de integración con TestContainers.
5. **Eventos:** Emitir un evento `user.created` / `user.login` para que otros servicios (monitor, game) reaccionen.

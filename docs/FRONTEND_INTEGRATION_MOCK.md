# Frontend Integration Mock (sin Docker)

Este modo permite desarrollar integración de frontend (auth + profile + characters/customization)
sin `docker compose`, usando solo Node.

## Qué simula

- Usuario autenticado por cookies (`access_token`, `refresh_token`, `csrf_token`)
- Endpoints de `auth`, `users`, `player` y `friends` usados por frontend
- Catálogo real de RPG cargado desde `backend/game-logic/data/*.json`
- Base de datos simulada en memoria con persistencia opcional en `tmp/mock-db.json`

## Usuario de prueba

- `testuser1@test.42.fr` / `Test1234!`
- `testuser2@test.42.fr` / `Test1234!`

## Arranque rápido (1 comando)

Desde raíz del repo:

```bash
npm run dev:integration
```

Esto levanta:

- Mock backend en `http://localhost:3100`
- Frontend Vite en `http://localhost:5173`
- Proxy local de Vite: `/api/* -> http://localhost:3100`

## Arranque manual (2 terminales)

Terminal A:

```bash
npm run dev:mock-backend
```

Terminal B:

```bash
npm run dev:frontend:integration
```

## Variables útiles

- `MOCK_API_PORT` (default `3100`)
- `MOCK_API_HOST` (default `127.0.0.1`)
- `MOCK_DB_PERSIST=true|false` (default `true`)
- `MOCK_DB_FILE` (default `tmp/mock-db.json`)
- `FRONTEND_PORT` (default `5173`)
- `VITE_DEV_API_TARGET` (default `http://localhost:3100`)

Ejemplo:

```bash
MOCK_API_PORT=3200 FRONTEND_PORT=5174 npm run dev:integration
```

## Endpoints principales cubiertos

- `GET/POST /api/auth/*` (`login-local`, `me`, `session`, `csrf-token`, `logout`, `verify`)
- `GET/PATCH/POST/DELETE /api/users/*` (perfil público, heartbeat, avatar, privacidad)
- `GET/POST /api/player/catalog*`
- `GET/POST /api/player/me/characters*` (create/list/progression/stats/unlock/equip/unequip)
- `GET /api/player/characters/by-user/:userId`
- `GET/POST/PATCH/DELETE /api/friends/*` (mínimo para no romper Profile)

## Nota

Este mock está orientado a integración de frontend. No replica toda la validación de negocio ni seguridad de producción.

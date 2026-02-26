# Secure Local Auth — Email/Password (42-Only)

> **Branch:** `feature/secure-local-auth`
> **Date:** 2025  
> **Status:** Implementation complete

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Registration Flow](#registration-flow-oauth2-first)
4. [Login Flows](#login-flows)
5. [API Endpoints](#api-endpoints)
6. [Security Measures](#security-measures)
7. [Frontend Pages](#frontend-pages)
8. [Database Changes](#database-changes)
9. [Configuration](#configuration)
10. [Known Limitations & Future Work](#known-limitations--future-work)

---

## Overview

This feature adds **Email/Password authentication** restricted exclusively to **42 students**.  
The key constraint: **no user can create an account directly** — they must first authenticate via 42 OAuth2. Only after that initial validation can they set a local password.

**Design principle:** OAuth2-first, password-second. This prevents external users from creating accounts while giving 42 students a faster alternative login method.

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Frontend   │────▶│   Gateway    │────▶│   Auth Service   │
│  (React SPA) │     │  (nginx/nest)│     │   (NestJS)       │
└─────────────┘     └──────────────┘     └────────┬─────────┘
                                                   │ HTTP
                                          ┌────────▼─────────┐
                                          │  Accounts Service │
                                          │  (Users / NestJS) │
                                          └────────┬─────────┘
                                                   │
                                          ┌────────▼─────────┐
                                          │   PostgreSQL      │
                                          │  (accounts_db)    │
                                          └──────────────────┘
```

### Service Responsibilities

| Service | Role |
|---------|------|
| **Auth Service** | OAuth2 flow, JWT generation, login-local orchestration |
| **Accounts Service** | Password hashing (bcrypt), credential validation, user CRUD |
| **Gateway** | Proxy routing, CORS enforcement |
| **Frontend** | SetPassword form, LoginLocal form |

---

## Registration Flow (OAuth2-First)

```
User clicks "Login with 42"
        │
        ▼
  GET /api/auth/login ──▶ Redirect to 42 API
        │
        ▼
  42 authenticates user, redirects to callback
        │
        ▼
  GET /api/auth/callback
        │
        ├── findOrCreate in Accounts Service
        │   ├── New user → create account (registrationComplete=false)
        │   └── Existing user → check registrationComplete
        │
        ├── registrationComplete === false?
        │   └── Redirect to /auth/set-password?token=JWT
        │       │
        │       ▼
        │   Frontend: SetPassword form
        │       │
        │       ▼
        │   PATCH /api/users/complete-registration
        │       ├── Validate password complexity
        │       ├── bcrypt hash (12 rounds)
        │       ├── Set registrationComplete=true
        │       │
        │       ▼
        │   POST /api/auth/refresh → Get fresh JWT with registrationComplete=true
        │       │
        │       ▼
        │   Redirect to /home ✓
        │
        └── registrationComplete === true?
            └── Redirect to /auth/success?token=JWT → /home ✓
```

---

## Login Flows

### Flow A: OAuth2 (42 Login)
1. User clicks "Login with 42"
2. Redirected to 42 API → authenticate → callback
3. If `registrationComplete`: direct to `/home`
4. If not: redirect to `/auth/set-password`

### Flow B: Email/Password (Local Login)
1. User navigates to `/auth/login-local`
2. Enters 42 email + local password
3. `POST /api/auth/login-local` → validates credentials
4. Returns JWT → stored in localStorage → redirect to `/home`

**Restriction:** Flow B only works for users who completed Flow A + set a password.

---

## API Endpoints

### Auth Service (`/api/auth/`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|:------------:|-------------|
| GET | `/login` | No | Initiate OAuth2 flow |
| GET | `/callback` | No | OAuth2 callback |
| POST | `/login-local` | No | Email/Password login |
| GET | `/me` | JWT + RegComplete | Current user info |
| POST | `/refresh` | JWT + RegComplete | Refresh JWT token |
| GET | `/verify` | JWT + RegComplete | Verify token validity |
| POST | `/logout` | No | Logout |

### Accounts Service (`/api/users/`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/find-or-create` | Internal: Auth→Accounts orchestration |
| PATCH | `/complete-registration` | Set password (requires valid JWT) |
| POST | `/login-local` | Internal: validate credentials |
| GET | `/:id/registration-status` | Check registration state |

---

## Security Measures

### Password Security
- **bcrypt** with 12 salt rounds
- Password stored with `select: false` (excluded from all default queries)
- Complexity requirements: 8-72 chars, uppercase + lowercase + digit + special char
- Max 72 bytes (bcrypt limit)

### JWT Security
- `registrationComplete` claim embedded in JWT payload
- `RegistrationCompleteGuard` blocks access to `/me`, `/refresh`, `/verify` for incomplete registrations
- All `registrationComplete` fallbacks default to `false` (deny by default)
- `validateConfig()` requires `JWT_SECRET` ≥ 32 chars on startup

### Guards Applied
```
/api/auth/me      → JwtAuthGuard + RegistrationCompleteGuard
/api/auth/refresh → JwtAuthGuard + RegistrationCompleteGuard
/api/auth/verify  → JwtAuthGuard + RegistrationCompleteGuard
```

### CORS
- Gateway restricts origin to `CORS_ORIGIN` env var (defaults to `https://localhost:8443`)

### Validation
- Auth service: `LoginLocalDto` with class-validator (email + password)
- Accounts service: `CompleteRegistrationDto` (UUID + password complexity regex)
- Global `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true`

### Error Messages
- Generic "Invalid email or password" (doesn't leak account existence)
- `ForbiddenException` for incomplete registration (guides user to complete)

---

## Frontend Pages

### `/auth/set-password`
- Displays after first OAuth2 login (registration incomplete)
- Receives JWT via query parameter `?token=`
- Validates password client-side before submission
- After successful registration, refreshes JWT to get `registrationComplete=true`

### `/auth/login-local`
- Standalone email/password login form
- No JWT required (public endpoint)
- Only works for previously registered 42 students

---

## Database Changes

### `user_account` table

| Column | Type | Details |
|--------|------|---------|
| `password` | `varchar(255)` | **NEW** — Nullable, `select: false`, bcrypt hash |
| `registrationComplete` | `boolean` | **NEW** — Default: `false` |

Both columns added to `UserAccountEntity` via TypeORM `synchronize: true`.

---

## Configuration

### Environment Variables

| Variable | Service | Default | Description |
|----------|---------|---------|-------------|
| `JWT_SECRET` | Auth | — (required) | ≥ 32 chars, validated on startup |
| `JWT_EXPIRATION` | Auth | `7d` | Token expiration |
| `CORS_ORIGIN` | Gateway | `https://localhost:8443` | Allowed CORS origin |
| `ACCOUNTS_SERVICE_URL` | Auth | `http://users:3000` | Internal service URL |

---

## Known Limitations & Future Work

### Current Limitations
1. **Inter-service communication is plain HTTP** — Auth sends password to Accounts Service unencrypted (mitigated: Docker internal network only)
2. **No rate limiting** on login-local endpoint — vulnerable to brute force
3. **No account lockout** after failed attempts
4. **JWT in URL** during OAuth2 redirect (set-password flow) — mitigated by HTTPS

### Recommended Future Improvements
- [ ] Add rate limiting (e.g., `@nestjs/throttler`) on `/login-local` and `/complete-registration`
- [ ] Add account lockout after N failed login attempts
- [ ] Migrate JWT delivery from URL query param to HttpOnly cookie
- [ ] Add CSRF protection if using cookies
- [ ] Add service-to-service authentication headers for internal calls
- [ ] Add password change endpoint for users who already have a password

---

## Files Modified/Created

### New Files
- `backend/services/auth/src/dto/login-local.dto.ts`
- `backend/services/auth/src/guards/registration-complete.guard.ts`
- `backend/services/users/src/dto/complete-registration.dto.ts`
- `backend/services/users/src/dto/login-local.dto.ts`
- `frontend/src/pages/auth/SetPassword.tsx`
- `frontend/src/pages/auth/LoginLocal.tsx`

### Modified Files
- `backend/services/auth/src/auth.controller.ts` — login-local endpoint, RegistrationCompleteGuard on protected routes
- `backend/services/auth/src/auth.service.ts` — loginWithLocalCredentials, registrationComplete propagation
- `backend/services/auth/src/strategies/jwt.strategy.ts` — safe `false` fallback for registrationComplete
- `backend/services/auth/shared/types.ts` — registrationComplete on AccountUser, new error codes
- `backend/services/auth/src/interfaces/jwt-payload.interface.ts` — registrationComplete claim
- `backend/services/users/src/entities/user-account.entity.ts` — password + registrationComplete columns
- `backend/services/users/src/users.service.ts` — completeRegistration, validateLocalLogin, getRegistrationStatus
- `backend/services/users/src/users.controller.ts` — 3 new endpoints
- `backend/services/users/Dockerfile.dev` — bcrypt native deps (python3 make g++)
- `backend/gateway/src/main.ts` — CORS origin restriction
- `frontend/src/App.tsx` — new routes
- `frontend/src/pages/Landing/Landing.tsx` — "Login with Email/Password" button
- `shared/types.ts` — registrationComplete on AccountUser
- `backend/game-logic/srcs/index.js` — calculateCustomizationPoints export

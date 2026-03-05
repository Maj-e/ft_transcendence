# Secure Local Auth — Email/Password (42-Only)

> **Branch:** `feature/secure-local-auth`
> **Date:** 2025  
> **Status:** Implementation complete — including security hardening (rate limiting, account lockout, HttpOnly cookies, CSRF, service-to-service auth, password change)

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
        ├── findOrCreate in Accounts Service (with x-service-secret header)
        │   ├── New user → create account (registrationComplete=false)
        │   └── Existing user → check registrationComplete
        │
        ├── Sets HttpOnly access_token cookie + csrf_token cookie
        │
        ├── registrationComplete === false?
        │   └── Redirect to /auth/set-password (no token in URL)
        │       │
        │       ▼
        │   Frontend: SetPassword reads user info from GET /api/auth/me (cookie)
        │       │
        │       ▼
        │   PATCH /api/users/complete-registration (cookie auth + CSRF)
        │       ├── Validate password complexity
        │       ├── bcrypt hash (12 rounds)
        │       ├── Set registrationComplete=true
        │       │
        │       ▼
        │   POST /api/auth/refresh-registration → Sets fresh cookie with registrationComplete=true
        │       │
        │       ▼
        │   Redirect to /home ✓
        │
        └── registrationComplete === true?
            └── Redirect to /auth/success → /home ✓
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
3. `POST /api/auth/login-local` → validates credentials (rate limited: 5 req/min)
4. Server sets HttpOnly cookie → redirect to `/home`

**Restriction:** Flow B only works for users who completed Flow A + set a password.  
**Rate limiting:** 5 attempts per minute. Account locks after 5 consecutive failures for 15 minutes.

---

## API Endpoints

### Auth Service (`/api/auth/`)

| Method | Endpoint | Auth Required | Rate Limit | Description |
|--------|----------|:------------:|:----------:|-------------|
| GET | `/login` | No | default | Initiate OAuth2 flow |
| GET | `/callback` | No | default | OAuth2 callback, sets HttpOnly cookie |
| POST | `/login-local` | No | 5/min | Email/Password login, sets HttpOnly cookie |
| GET | `/me` | JWT + RegComplete | default | Current user info |
| POST | `/refresh` | JWT + RegComplete | default | Refresh JWT (sets new cookie) |
| POST | `/refresh-registration` | JWT only | default | Refresh JWT after completing registration |
| PATCH | `/change-password` | JWT + RegComplete + CSRF | 3/min | Change local password |
| GET | `/csrf-token` | JWT | skip | Get fresh CSRF token |
| GET | `/verify` | JWT + RegComplete | default | Verify token validity |
| POST | `/logout` | No | default | Clear auth + CSRF cookies |
| GET | `/health` | No | skip | Health check |

### Accounts Service (`/api/users/`)

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|:----:|:----------:|-------------|
| POST | `/find-or-create` | ServiceAuth | skip | Internal: Auth→Accounts orchestration |
| PATCH | `/complete-registration` | JWT | 3/min | Set password (completes registration) |
| POST | `/login-local` | — | 5/min | Internal: validate credentials |
| GET | `/:id/registration-status` | ServiceAuth | skip | Check registration state |
| PATCH | `/change-password` | — | 3/min | Change password (called by Auth) |

---

## Security Measures

### Password Security
- **bcrypt** with 12 salt rounds
- Password stored with `select: false` (excluded from all default queries)
- Complexity requirements: 8-72 chars, uppercase + lowercase + digit + special char
- Max 72 bytes (bcrypt limit)
- Password change prevents reuse of current password

### JWT Security — HttpOnly Cookies
- **JWT delivered via HttpOnly cookie** (`access_token`) — not accessible to JavaScript
- Cookie flags: `httpOnly: true`, `secure: true` (HTTPS), `sameSite: strict`, `maxAge: 7d`
- JWT also extracted from `Authorization: Bearer` header as fallback (for service-to-service)
- `registrationComplete` claim embedded in JWT payload
- `RegistrationCompleteGuard` blocks access to protected routes for incomplete registrations
- All `registrationComplete` fallbacks default to `false` (deny by default)
- `validateConfig()` requires `JWT_SECRET` ≥ 32 chars on startup
- **No token in URL** — OAuth2 callback sets cookie and redirects without query params

### CSRF Protection
- **Double-submit cookie pattern** with HMAC-SHA256 signed tokens
- `csrf_token` cookie (non-HttpOnly, readable by JS) + `x-csrf-token` header
- `CsrfGuard` validates on all mutating requests (POST/PATCH/PUT/DELETE)
- Applied to: `/change-password`
- Frontend `apiFetch()` helper automatically reads cookie and sends header
- Token generated with `CSRF_SECRET` env var using `crypto.createHmac('sha256', ...)`

### Rate Limiting (`@nestjs/throttler`)
- **Auth Service**: `login` profile (5 req/min), `default` profile (30 req/min)
- **Accounts Service**: `auth` profile (5 req/min), `default` profile (60 req/min)
- `ThrottlerGuard` applied at controller level in both services
- Per-endpoint overrides via `@Throttle()` decorator
- Health endpoints skip throttling (`@SkipThrottle()`)

### Account Lockout
- **5 consecutive failed login attempts** → account locked for **15 minutes**
- `failedLoginAttempts` counter stored in DB (reset on successful login)
- `lockedUntil` timestamp stored in DB (nullable)
- Lock checked before password validation to prevent timing attacks

### Service-to-Service Authentication
- `x-service-secret` header validated by `ServiceAuthGuard`
- `INTERNAL_SERVICE_SECRET` env var shared between Auth and Accounts services
- Applied to internal endpoints: `/find-or-create`, `/:id/registration-status`
- Dev mode: if no secret configured, all requests allowed (with console warning)

### Guards Applied
```
/api/auth/me                  → JwtAuthGuard + RegistrationCompleteGuard
/api/auth/refresh             → JwtAuthGuard + RegistrationCompleteGuard
/api/auth/refresh-registration → JwtAuthGuard
/api/auth/change-password     → JwtAuthGuard + RegistrationCompleteGuard + CsrfGuard
/api/auth/csrf-token          → JwtAuthGuard
/api/auth/verify              → JwtAuthGuard + RegistrationCompleteGuard
/api/users/find-or-create     → ServiceAuthGuard
/api/users/registration-status → ServiceAuthGuard
```

### CORS
- Gateway restricts origin to `CORS_ORIGIN` env var (defaults to `https://localhost:8443`)

### Validation
- Auth service: `LoginLocalDto` with class-validator (email + password)
- Accounts service: `CompleteRegistrationDto` (UUID + password complexity regex)
- Accounts service: `ChangePasswordDto` (UUID + currentPassword + newPassword with complexity)
- Global `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true`

### Error Messages
- Generic "Invalid email or password" (doesn't leak account existence)
- `ForbiddenException` for incomplete registration (guides user to complete)
- "Account is temporarily locked" with `lockedUntil` timestamp on lockout

---

## Frontend Pages

### `/auth/set-password`
- Displays after first OAuth2 login (registration incomplete)
- **Cookie-based auth** — reads user info from `GET /api/auth/me` (no token in URL)
- Validates password client-side before submission
- After registration, calls `POST /api/auth/refresh-registration` to get fresh cookie
- Uses `apiFetch()` for automatic `credentials: 'include'` + CSRF headers

### `/auth/login-local`
- Standalone email/password login form
- No JWT required (public endpoint)
- Only works for previously registered 42 students
- Uses `apiFetch()` — server sets HttpOnly cookie on success, no localStorage

### `/auth/success`
- Redirect target after OAuth2 callback
- **Cookie-based** — verifies session via `GET /api/auth/me`, then redirects to `/home`
- No longer reads token from URL query params

### Frontend API Utilities (`lib/api.ts`)
- `apiFetch(path, options)` — wrapper that adds `credentials: 'include'` and CSRF token
- `getCookie(name)` — reads cookie value for CSRF double-submit pattern
- `fetchCsrfToken()` — fetches fresh CSRF token from `/api/auth/csrf-token`

---

## Database Changes

### `user_account` table

| Column | Type | Details |
|--------|------|---------|
| `password` | `varchar(255)` | Nullable, `select: false`, bcrypt hash |
| `registrationComplete` | `boolean` | Default: `false` |
| `failedLoginAttempts` | `int` | **NEW** — Default: `0`, tracks consecutive failures |
| `lockedUntil` | `timestamptz` | **NEW** — Nullable, set when account is locked |

All columns managed by `UserAccountEntity` via TypeORM `synchronize: true`.

---

## Configuration

### Environment Variables

| Variable | Service | Default | Description |
|----------|---------|---------|-------------|
| `JWT_SECRET` | Auth | — (required) | ≥ 32 chars, validated on startup |
| `JWT_EXPIRATION` | Auth | `7d` | Token / cookie expiration |
| `CORS_ORIGIN` | Gateway | `https://localhost:8443` | Allowed CORS origin |
| `ACCOUNTS_SERVICE_URL` | Auth | `http://users:3000` | Internal service URL |
| `INTERNAL_SERVICE_SECRET` | Auth + Users | — | Shared secret for `x-service-secret` header |
| `CSRF_SECRET` | Auth | `default-csrf-secret-change-me` | HMAC key for CSRF tokens |

---

## Known Limitations & Future Work

### Current Limitations
1. **Inter-service communication is plain HTTP** — Auth sends password to Accounts Service unencrypted (mitigated: Docker internal network only + `x-service-secret` header)

### Implemented Security Improvements ✓
- [x] Add rate limiting (`@nestjs/throttler`) on `/login-local` and `/complete-registration` — **5 req/min on login, 3 req/min on registration/change-password**
- [x] Add account lockout after N failed login attempts — **5 failures → 15 min lockout**
- [x] Migrate JWT delivery from URL query param to HttpOnly cookie — **`access_token` cookie with `httpOnly`, `secure`, `sameSite: strict`**
- [x] Add CSRF protection if using cookies — **double-submit cookie pattern with HMAC-SHA256**
- [x] Add service-to-service authentication headers for internal calls — **`x-service-secret` + `ServiceAuthGuard`**
- [x] Add password change endpoint for users who already have a password — **`PATCH /api/auth/change-password`**

### Remaining Future Work
- [ ] Add email verification on password change
- [ ] Add password reset (forgot password) flow
- [ ] Migrate inter-service communication to mTLS or gRPC

---

## Files Modified/Created

### New Files (Security Hardening)
- `backend/services/auth/src/utils/csrf.ts` — CSRF token generation/validation (HMAC-SHA256)
- `backend/services/auth/src/guards/csrf.guard.ts` — CsrfGuard for mutating endpoints
- `backend/services/users/src/guards/service-auth.guard.ts` — ServiceAuthGuard for inter-service auth
- `backend/services/users/src/dto/change-password.dto.ts` — ChangePasswordDto

### New Files (Initial Feature)
- `backend/services/auth/src/dto/login-local.dto.ts`
- `backend/services/auth/src/guards/registration-complete.guard.ts`
- `backend/services/users/src/dto/complete-registration.dto.ts`
- `backend/services/users/src/dto/login-local.dto.ts`
- `frontend/src/pages/auth/SetPassword.tsx`
- `frontend/src/pages/auth/LoginLocal.tsx`

### Modified Files (Security Hardening)
- `backend/services/auth/src/auth.controller.ts` — HttpOnly cookies, CSRF, rate limiting, new endpoints (change-password, csrf-token, refresh-registration)
- `backend/services/auth/src/auth.service.ts` — x-service-secret headers, changePasswordViaAccountsService
- `backend/services/auth/src/auth.module.ts` — ThrottlerModule configuration
- `backend/services/auth/src/strategies/jwt.strategy.ts` — dual JWT extraction (cookie + header)
- `backend/services/auth/src/config/auth.config.ts` — cookie, csrf, serviceAuth config sections
- `backend/services/auth/src/main.ts` — cookie-parser middleware
- `backend/services/users/src/entities/user-account.entity.ts` — failedLoginAttempts + lockedUntil columns
- `backend/services/users/src/users.service.ts` — account lockout logic, changePassword method
- `backend/services/users/src/users.controller.ts` — ThrottlerGuard, ServiceAuthGuard, change-password endpoint
- `backend/services/users/src/users.module.ts` — ThrottlerModule configuration
- `frontend/src/pages/auth/AuthSuccess.tsx` — cookie-based session verification
- `frontend/src/pages/auth/SetPassword.tsx` — cookie-based auth, refresh-registration
- `frontend/src/pages/auth/LoginLocal.tsx` — apiFetch, no localStorage
- `frontend/src/lib/api.ts` — apiFetch, getCookie, fetchCsrfToken utilities
- `env_example` — INTERNAL_SERVICE_SECRET, CSRF_SECRET

### Modified Files (Initial Feature)
- `backend/services/auth/shared/types.ts` — registrationComplete on AccountUser, new error codes
- `backend/services/auth/src/interfaces/jwt-payload.interface.ts` — registrationComplete claim
- `backend/services/users/Dockerfile.dev` — bcrypt native deps (python3 make g++)
- `backend/gateway/src/main.ts` — CORS origin restriction
- `frontend/src/App.tsx` — new routes
- `frontend/src/pages/Landing/Landing.tsx` — "Login with Email/Password" button
- `shared/types.ts` — registrationComplete on AccountUser
- `backend/game-logic/srcs/index.js` — calculateCustomizationPoints export

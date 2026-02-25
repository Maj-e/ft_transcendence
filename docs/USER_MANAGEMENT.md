# USER_MANAGEMENT — Implementation Documentation

> **Branch**: `feature/user-management`  
> **Date**: 2026-02-25  
> **Module**: User Management (Major)

---

## Overview

Implementation of the **User Management** module for ft_transcendence:

| Requirement | Implementation |
|-------------|---------------|
| Users can update their profile information | Status message field (max 280 chars) via `PATCH /api/users/:id/profile` |
| Users can upload an avatar (default = intra photo) | Custom avatar upload as base64 via `POST /api/users/:id/avatar`, default is 42 intra image |
| Users can add friends and see online status | New **Friends microservice** with its own PostgreSQL + heartbeat-based online tracking |
| Users have a profile page | Frontend `/profile` page showing all user data, characters, friends |

---

## Architecture

### Services Modified / Created

```
                           ┌──────────────────────┐
                           │   Nginx Proxy :8443   │
                           └──────────┬───────────┘
                                      │
                           ┌──────────▼───────────┐
                           │   Gateway :3000       │
                           └──┬────┬────┬────┬────┘
                              │    │    │    │
           ┌──────────────────┘    │    │    └──────────────────┐
           │                       │    │                       │
  ┌────────▼────────┐   ┌─────────▼────▼──┐          ┌────────▼────────┐
  │  Users Service   │   │ Player Service  │   ...    │ Friends Service  │ ★ NEW
  │  (modified)      │   │ (unchanged)     │          │                  │
  └────────┬────────┘   └────────┬────────┘          └────────┬────────┘
           │                     │                             │
  ┌────────▼────────┐   ┌───────▼─────────┐          ┌───────▼─────────┐
  │ postgres-accounts│   │ postgres-player  │          │ postgres-friends │ ★ NEW
  │ accounts_db      │   │ player_db        │          │ friends_db       │
  └─────────────────┘   └─────────────────┘          └─────────────────┘
```

### Network Topology

| Network | Services |
|---------|----------|
| `frontend-net` | frontend, proxy |
| `backend-net` | proxy, gateway, health, users, player, **friends** |
| `service-net` | gateway, monitor, auth, users, player, game, **friends**, postgres-accounts, postgres-player, **postgres-friends** |

---

## Backend Changes

### 1. Users Service — Extended (`backend/services/users/`)

#### New Columns in `user_accounts` Table

| Column | Type | Description |
|--------|------|-------------|
| `statusMessage` | `varchar(280)`, nullable | User's status message displayed on profile |
| `customAvatar` | `text`, nullable | Custom avatar as base64 data URI (replaces intra default) |
| `lastSeenAt` | `timestamptz`, nullable | Last heartbeat timestamp for online status tracking |

#### New API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `PATCH` | `/:id/profile` | Update status message. Body: `{ statusMessage: string \| null }` |
| `POST` | `/:id/avatar` | Upload custom avatar. Body: `{ avatar: "data:image/...;base64,..." }` (max ~500KB) |
| `DELETE` | `/:id/avatar` | Remove custom avatar, revert to 42 intra photo |
| `PATCH` | `/:id/heartbeat` | Update `lastSeenAt` for online status tracking |
| `GET` | `/:id/public-profile` | Get public profile with resolved avatar and online status |
| `POST` | `/online-status` | Get online status for multiple users. Body: `{ userIds: string[] }` |

#### Online Status Logic

A user is considered **online** if `lastSeenAt` is within the last **5 minutes**.  
The frontend sends heartbeat requests every **60 seconds**.

#### Avatar Resolution

The displayed avatar follows this priority:
1. `customAvatar` (uploaded by user) — if set
2. `imageUrl` (from 42 intra) — default fallback

#### Files Modified

- [entities/user-account.entity.ts](backend/services/users/src/entities/user-account.entity.ts) — added 3 new columns
- [users.service.ts](backend/services/users/src/users.service.ts) — added profile, avatar, heartbeat, and online status methods
- [users.controller.ts](backend/services/users/src/users.controller.ts) — added 6 new endpoints
- [dto/update-profile.dto.ts](backend/services/users/src/dto/update-profile.dto.ts) — **new** DTO for profile updates
- [dto/upload-avatar.dto.ts](backend/services/users/src/dto/upload-avatar.dto.ts) — **new** DTO for avatar upload

---

### 2. Friends Service — New (`backend/services/friends/`)

A fully independent microservice with its own PostgreSQL database.

#### Entity: `friendships` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | `uuid` (PK) | Primary key |
| `requesterId` | `uuid` (indexed) | User who sent the request |
| `addresseeId` | `uuid` (indexed) | User who received the request |
| `status` | `enum` | `pending` \| `accepted` \| `rejected` \| `blocked` |
| `createdAt` | `timestamptz` | Auto |
| `updatedAt` | `timestamptz` | Auto |

**Unique constraint**: `(requesterId, addresseeId)` — prevents duplicate relationships.

#### API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/request` | Send friend request. Body: `{ requesterId, addresseeId }` |
| `PATCH` | `/:id/accept` | Accept request. Body: `{ userId }` (must be addressee) |
| `PATCH` | `/:id/reject` | Reject request. Body: `{ userId }` (must be addressee) |
| `DELETE` | `/:id` | Remove friendship. Body: `{ userId }` (must be participant) |
| `GET` | `/user/:userId` | List accepted friends |
| `GET` | `/user/:userId/pending` | List pending received requests |
| `GET` | `/user/:userId/sent` | List pending sent requests |
| `GET` | `/user/:userId/ids` | List friend user IDs only |

#### Business Logic

- **Self-request prevention**: Cannot send friend request to yourself
- **Auto-accept**: If A sends request to B, and B already sent request to A (pending), the friendship is automatically accepted
- **Re-request**: If a previously rejected request exists, it can be re-sent (status reset to pending)
- **Bidirectional queries**: Friend list queries work regardless of who sent the original request
- **Authorization**: Accept/reject only by the addressee; delete by either participant

#### Service Files

```
backend/services/friends/
├── Dockerfile.dev
├── Dockerfile
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts
    ├── friends.module.ts
    ├── friends.controller.ts
    ├── friends.service.ts
    ├── config/
    │   └── database.config.ts
    ├── dto/
    │   └── create-friendship.dto.ts
    └── entities/
        └── friendship.entity.ts
```

---

### 3. Gateway — Updated (`backend/gateway/`)

Added `friends` service to the gateway service registry:

```typescript
{
  key: "friends",
  basePath: "/api/friends",
  target: env.FRIENDS_SERVICE_URL ?? "http://friends:3000",
}
```

**Routing**: `GET /api/friends/user/:userId` → proxy to → `http://friends:3000/user/:userId`

---

### 4. Docker Compose — Updated

#### New Containers

| Container | Image | Network | Volume |
|-----------|-------|---------|--------|
| `postgres-friends` | `postgres:16-alpine` | `service-net` | `friends-db-data` |
| `friends` | `backend/services/friends` (Dockerfile.dev) | `backend-net`, `service-net` | source mount + shared |

#### Environment Variables (Friends)

| Variable | Default |
|----------|---------|
| `FRIENDS_DB_USER` | `friends` |
| `FRIENDS_DB_PASSWORD` | `friends_secret` |
| `FRIENDS_DB_NAME` | `friends_db` |

#### New Volume

- `friends-db-data` — named volume for Friends service PostgreSQL data

---

## Frontend Changes

### Profile Page (`/profile` and `/profile/:userId`)

**Location**: `frontend/src/pages/Profile/Profile.tsx`

#### Features

| Feature | Description |
|---------|-------------|
| **Profile display** | Shows avatar, login, status, online badge, 42 intra data, characters, friends |
| **Status message edit** | Text input + "Update Status" button (own profile only) |
| **Avatar upload** | File input for image upload (PNG/JPEG/GIF/WebP, max 500KB) |
| **Avatar revert** | "Revert to Intra Avatar" button (visible when custom avatar exists) |
| **Friends list** | Shows all accepted friends with online/offline status and clickable links to their profiles |
| **Pending requests** | Shows received (with Accept/Reject) and sent (with status) |
| **Add friend** | Search by login to find users and send friend requests |
| **Heartbeat** | Sends online heartbeat every 60 seconds while on profile page |
| **Other profiles** | Navigate to `/profile/:userId` to view any user's public profile |

#### Style

Minimalist monospace design matching the existing `UserInfo` component pattern — raw database-style key-value display with section headers showing which database each piece of data comes from.

#### Routes Added

| Path | Component | Description |
|------|-----------|-------------|
| `/profile` | `<Profile />` | Own profile (uses JWT to identify user) |
| `/profile/:userId` | `<Profile />` | View another user's profile |

#### Navbar

Added "Profile" navigation item between "Heroes" and "Stats".

---

## Shared Types — Updated (`shared/types.ts`)

#### Modified Interfaces

- `AccountUser` — added `statusMessage`, `customAvatar`, `lastSeenAt` fields

#### New Types

- `FriendshipStatus` enum: `pending | accepted | rejected | blocked`
- `Friendship` interface: full friendship entity shape
- `PublicProfile` interface: resolved public profile with online status

---

## Data Flow Examples

### 1. Update Status Message

```
Frontend (PATCH /api/users/:id/profile)
  → Nginx Proxy → Gateway → Users Service
  → UPDATE user_accounts SET statusMessage = '...' WHERE id = :id
  → Return updated UserAccountEntity
```

### 2. Upload Avatar

```
Frontend reads file as base64 data URI
Frontend (POST /api/users/:id/avatar { avatar: "data:image/png;base64,..." })
  → Nginx Proxy → Gateway → Users Service
  → UPDATE user_accounts SET customAvatar = '...' WHERE id = :id
  → Return updated UserAccountEntity
  
Display: profile.customAvatar ?? profile.imageUrl
```

### 3. Send Friend Request

```
Frontend (POST /api/friends/request { requesterId, addresseeId })
  → Nginx Proxy → Gateway → Friends Service
  → Check for existing relationship
  → INSERT INTO friendships (requesterId, addresseeId, status='pending')
  → Return FriendshipEntity
```

### 4. Online Status Tracking

```
Frontend sends PATCH /api/users/:id/heartbeat every 60s
  → Users Service updates lastSeenAt = NOW()

Profile page fetches GET /api/users/:id/public-profile
  → Users Service checks: (NOW() - lastSeenAt) < 5 minutes → online: true
```

---

## Testing

### Manual Testing Steps

1. **Login** via 42 OAuth → navigate to `/profile`
2. **Verify profile data** displays correctly (intra data, characters, avatar)
3. **Update status** — type a message and click "Update Status" → verify it appears
4. **Upload avatar** — select an image file → verify it replaces the intra photo
5. **Revert avatar** — click "Revert to Intra Avatar" → verify intra photo returns
6. **Add friend** — search for another user by login → click "Add Friend"
7. **Accept friend request** — log in as the other user → go to profile → accept
8. **View friend list** — verify the friend appears with online/offline status
9. **View friend profile** — click on a friend's name → verify redirect to their profile
10. **Remove friend** — click "Remove" → verify friend disappears from list

### Health Check

```bash
# Friends service health
curl https://localhost:8443/api/friends/health

# Users service health (existing)
curl https://localhost:8443/api/users/health
```

---

## Build & Run

```bash
# From project root
docker compose up --build

# Or rebuild only affected services
docker compose up --build users friends gateway frontend
```

The `postgres-friends` container with `friends_db` database will be created automatically on first run. TypeORM will auto-sync the schema (`DB_SYNC=true`).

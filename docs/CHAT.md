# CHAT — Technical Documentation

> **Branch**: `feature/chat`
> **Date**: 2026-02-28
> **Module**: Direct Messaging (User-to-User Chat)

---

## Overview

Implementation of a **1-to-1 direct messaging system** between friends, completely independent from the in-game chat. The system provides:

| Feature | Description |
|---------|-------------|
| **Direct messages** | Private 1-to-1 chat between friends |
| **Real-time delivery** | WebSocket (Socket.IO) for instant message delivery |
| **REST fallback** | HTTP API as backup when WebSocket is unavailable |
| **Persistence** | All messages stored in PostgreSQL (`chat_db`) |
| **Read receipts** | Messages can be marked as read |
| **Typing indicators** | Real-time "user is typing..." notifications |
| **Unread counts** | Badge with total unread messages on the chat widget |
| **Friendship gate** | Only friends can message each other (validated server-side) |
| **Multi-tab support** | User can have multiple tabs open simultaneously |
| **Username resolution** | Display names fetched from Users service, cached in-memory |

---

## Architecture

```
┌────────────────────────────┐
│   Browser (React SPA)      │
│   ChatWidget + useChatSocket│
└──────┬──────────┬──────────┘
       │ REST     │ WebSocket
       │          │
┌──────▼──────────▼──────────┐
│   Nginx Proxy :8443 (SSL)  │
│   /api/* → gateway:3000    │
│   /chat/socket.io/* → chat │
└──────┬──────────┬──────────┘
       │          │
┌──────▼──────┐   │
│  Gateway    │   │
│  :3000      │   │
│  +x-service │   │
│   -secret   │   │
└──────┬──────┘   │
       │          │
┌──────▼──────────▼──────────┐
│   Chat Service :3000       │
│   NestJS + TypeORM         │
│   REST Controller          │
│   WebSocket Gateway (/chat)│
└──────────┬─────────────────┘
           │
     ┌─────▼─────┐      ┌──────────────┐
     │ postgres-  │      │   Friends    │
     │ chat       │      │   Service    │
     │ (chat_db)  │      │   :3000      │
     └───────────┘      └──────────────┘
```

### Request Flow

**REST (HTTP)**: Browser → Nginx → Gateway (injects `x-service-secret`) → Chat Service → PostgreSQL

**WebSocket**: Browser → Nginx `/chat/socket.io/` → Chat Service (direct) → PostgreSQL

---

## Database Schema

### Database: `chat_db`

**Container**: `postgres-chat` (PostgreSQL 16-alpine)

#### Table: `conversations`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Auto-generated |
| `user1Id` | UUID (indexed) | First user (always `user1Id < user2Id`) |
| `user2Id` | UUID (indexed) | Second user |
| `createdAt` | timestamptz | Creation timestamp |
| `updatedAt` | timestamptz | Last activity timestamp |

**Constraint**: `UNIQUE(user1Id, user2Id)` — ensures exactly one conversation per user pair.

#### Table: `messages`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Auto-generated |
| `conversationId` | UUID (FK, indexed) | References `conversations.id` (CASCADE delete) |
| `senderId` | UUID | User who sent the message |
| `content` | text | Message body (max 2000 chars, enforced in service) |
| `isRead` | boolean | Default `false`, set `true` when recipient reads |
| `createdAt` | timestamptz | Sent timestamp |

---

## REST API Endpoints

All endpoints are proxied through the API Gateway at `/api/chat/*`.
All are protected by `ServiceAuthGuard` (requires `x-service-secret` header, injected by the Gateway).

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/chat/health` | Health check (no auth) |
| `GET` | `/api/chat/conversations/:userId` | List all conversations with last message preview + unread count |
| `POST` | `/api/chat/messages` | Send a message. Body: `{ senderId, receiverId, content }` |
| `GET` | `/api/chat/messages/:userId/:otherUserId?limit=50&offset=0` | Get paginated messages between two users |
| `PATCH` | `/api/chat/messages/:userId/:otherUserId/read` | Mark all messages from `otherUser` as read |
| `GET` | `/api/chat/unread/:userId` | Get total unread message count |

### Response Examples

**GET /api/chat/conversations/:userId**
```json
{
  "conversations": [
    {
      "id": "5a9b4604-8203-4ebc-a01d-30e833a7f934",
      "otherUserId": "bf1b76f7-d626-40ee-ac7b-9f00d1a2857e",
      "lastMessage": {
        "id": "0da0cf52-8d75-4dd0-b917-6b19f36f6e81",
        "senderId": "bf1b76f7-d626-40ee-ac7b-9f00d1a2857e",
        "content": "Hola!",
        "createdAt": "2026-02-28T01:11:56.543Z",
        "isRead": true
      },
      "unreadCount": 0,
      "updatedAt": "2026-02-28T01:12:40.846Z"
    }
  ]
}
```

**POST /api/chat/messages**
```json
// Request
{ "senderId": "96df586d-...", "receiverId": "bf1b76f7-...", "content": "Hello!" }

// Response (201 Created)
{
  "success": true,
  "message": {
    "id": "59d792d6-...",
    "conversationId": "5a9b4604-...",
    "senderId": "96df586d-...",
    "content": "Hello!",
    "isRead": false,
    "createdAt": "2026-02-28T01:10:00.304Z"
  }
}
```

---

## WebSocket Protocol

**Namespace**: `/chat`
**Proxy path**: `wss://localhost:8443/chat/socket.io/` → `ws://chat:3000/socket.io/`

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `chat:join` | `{ userId: string }` | Authenticate and join room `user:{userId}` |
| `chat:send` | `{ receiverId: string, content: string }` | Send a message (persisted to DB + broadcast) |
| `chat:markRead` | `{ otherUserId: string }` | Mark messages from user as read |
| `chat:typing` | `{ receiverId: string }` | Notify receiver that sender is typing |
| `chat:stopTyping` | `{ receiverId: string }` | Notify receiver that sender stopped typing |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `chat:joined` | `{ userId: string }` | Confirmation of successful join |
| `chat:message` | `ChatMessage` | New message (sent to both sender + receiver rooms) |
| `chat:read` | `{ readBy: string, count: number }` | Read receipt notification |
| `chat:readConfirm` | `{ otherUserId: string, count: number }` | Confirmation sent to the reader |
| `chat:typing` | `{ userId: string }` | Typing indicator |
| `chat:stopTyping` | `{ userId: string }` | Stop typing indicator |
| `chat:error` | `{ message: string }` | Error notification |

### Connection Lifecycle

```
Client                          Server
  │                                │
  │──── connect ──────────────────►│  (nginx /chat/socket.io/ → chat:3000)
  │◄─── connected ────────────────│
  │                                │
  │──── chat:join {userId} ───────►│  register socket → user mapping
  │◄─── chat:joined {userId} ─────│  join room user:{userId}
  │                                │
  │──── chat:send {receiverId,    │
  │      content} ────────────────►│  validate friendship → save to DB
  │◄─── chat:message {msg} ───────│  broadcast to sender + receiver rooms
  │                                │
  │──── chat:typing {receiverId} ─►│
  │◄─── chat:typing {userId} ─────│  (forwarded to receiver)
  │                                │
  │──── disconnect ───────────────►│  cleanup maps, leave room
```

---

## File Structure

### Backend

```
backend/services/chat/
├── Dockerfile.dev
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts                       # NestJS bootstrap, IoAdapter, CORS
    ├── chat.module.ts                # Root module (TypeORM + providers)
    ├── chat.controller.ts            # REST endpoints
    ├── chat.service.ts               # Business logic, friendship validation
    ├── chat.gateway.ts               # WebSocket gateway (Socket.IO)
    ├── config/
    │   └── database.config.ts        # TypeORM PostgreSQL config
    ├── dto/
    │   ├── send-message.dto.ts
    │   └── get-messages.dto.ts
    ├── entities/
    │   ├── conversation.entity.ts    # Conversation (user pair)
    │   └── message.entity.ts         # Message (content, read status)
    └── guards/
        └── service-auth.guard.ts     # x-service-secret validation
```

### Frontend

```
frontend/src/
├── components/Chat/
│   ├── ChatWidget.tsx                # Floating chat widget (bubble + panel)
│   └── Chat.css                      # Widget styles
├── hooks/
│   └── useChatSocket.ts              # Socket.IO hook for real-time messaging
└── lib/
    └── chatApi.ts                    # REST API helpers (fetch-based)
```

### Infrastructure

```
docker-compose.yml                    # chat + postgres-chat services
backend/proxy/nginx.conf              # /chat/socket.io/ WebSocket proxy route
backend/gateway/src/config/
    services/registry.ts              # /api/chat → http://chat:3000
```

---

## Docker Compose Services

### `chat`

| Property | Value |
|----------|-------|
| Build context | `./backend/services/chat` |
| Container name | `chat` |
| Internal port | `3000` |
| Networks | `backend-net`, `service-net` |
| Depends on | `postgres-chat` (healthy) |
| Volumes | Source mounted for hot-reload + shared types |

### `postgres-chat`

| Property | Value |
|----------|-------|
| Image | `postgres:16-alpine` |
| Database | `chat_db` |
| User | `chat` / `chat_secret` |
| Volume | `chat-db-data` |
| Network | `service-net` |
| Healthcheck | `pg_isready` every 5s |

---

## Frontend Integration

### ChatWidget

The `ChatWidget` component is a floating bubble rendered globally in `App.tsx`:

```tsx
// App.tsx
function GlobalChat() {
  const location = useLocation();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser().then((u) => setUserId(u?.id ?? null));
  }, [location.pathname]);

  if (!userId || NO_CHAT_ROUTES.includes(location.pathname)) return null;
  return <ChatWidget currentUserId={userId} />;
}
```

**Excluded routes**: `/`, `/auth/success`, `/auth/error`, `/auth/set-password`, `/auth/login-local`

### Starting a Conversation

The chat can be opened from two places:

1. **Profile page** — "💬 Message" button (visible when viewing a friend's profile)
2. **Friends list** — Chat icon next to each friend (on own profile)

Both emit a custom DOM event:

```ts
window.dispatchEvent(
  new CustomEvent("chat:open", { detail: { userId: targetUserId } })
);
```

The `ChatWidget` listens for this event and opens the conversation panel directly.

### Message Sending Strategy

| Condition | Method | Persistence | Real-time |
|-----------|--------|-------------|-----------|
| WebSocket connected | `chat:send` event | ✓ (server saves) | ✓ (server broadcasts) |
| WebSocket disconnected | REST `POST /api/chat/messages` | ✓ | ✗ (added to local state) |

### Username Resolution

The widget resolves user IDs to display names by calling `/api/users/{id}/public-profile` from the Users service. Results are cached in component state to avoid redundant API calls.

---

## Environment Variables

| Variable | Service | Default | Description |
|----------|---------|---------|-------------|
| `CHAT_DB_USER` | postgres-chat, chat | `chat` | Database user |
| `CHAT_DB_PASSWORD` | postgres-chat, chat | `chat_secret` | Database password |
| `CHAT_DB_NAME` | postgres-chat, chat | `chat_db` | Database name |
| `DB_SYNC` | chat | `true` | TypeORM auto-sync schema |
| `INTERNAL_SERVICE_SECRET` | chat, gateway | — | Shared secret for `x-service-secret` header |
| `FRIENDS_SERVICE_URL` | chat | `http://friends:3000` | Friends service URL for friendship validation |
| `FRONTEND_URL` | chat | `https://localhost:8443` | CORS origin for WebSocket |

---

## Test Users

Two test users are available for development and testing:

| User | Login | Password | Email | UUID |
|------|-------|----------|-------|------|
| Test User 1 | `testuser1` | `Test1234!` | `testuser1@test.42.fr` | `96df586d-b2e8-4fb0-b5df-5de57157333e` |
| Test User 2 | `testuser2` | `Test1234!` | `testuser2@test.42.fr` | `46338919-d208-495e-966c-087714f58473` |

They come with:
- Pre-created characters (fighter and mage) in `player_db`
- An accepted friendship between them in `friends_db`

### Loading Test Users

```bash
# From project root, with containers running:
bash scripts/seed-test-users.sh
```

The script inserts records into `accounts_db`, `player_db`, and `friends_db` using `ON CONFLICT DO NOTHING` (safe to run multiple times).

**Prerequisites**: All Docker Compose services must be running and healthy.

```bash
# Start everything first
make up

# Then seed
bash scripts/seed-test-users.sh

# Login at https://localhost:8443/auth/login-local
# testuser1 / Test1234!
# testuser2 / Test1234!
```

### Manual Testing Flow

1. Open **Tab A** → Login as `testuser1`
2. Open **Tab B** (incognito) → Login as `testuser2`
3. In Tab A, go to Profile → Search `testuser2` → Send friend request (already done if seeded)
4. In Tab B, go to Profile → Accept friend request (already accepted if seeded)
5. In Tab A, visit `testuser2`'s profile → Click **"💬 Message"**
6. Type and send a message — it should appear instantly in Tab B's chat widget

---

## Debugging

### Check chat service logs

```bash
docker compose logs chat --tail 50 -f
```

### Verify database content

```bash
# Conversations
docker compose exec postgres-chat psql -U chat -d chat_db \
  -c "SELECT * FROM conversations;"

# Messages
docker compose exec postgres-chat psql -U chat -d chat_db \
  -c "SELECT id, \"senderId\", content, \"isRead\", \"createdAt\" FROM messages ORDER BY \"createdAt\";"
```

### Test friendship validation

```bash
docker compose exec friends sh -c \
  'wget -qO- --header="x-service-secret: $INTERNAL_SERVICE_SECRET" \
  "http://localhost:3000/status/USER1_UUID/USER2_UUID"'
```

### Test sending a message (direct to service)

```bash
docker compose exec chat sh -c \
  'wget -qO- --post-data='\''{"senderId":"USER1_UUID","receiverId":"USER2_UUID","content":"Test!"}'\'' \
  --header="Content-Type: application/json" \
  --header="x-service-secret: $INTERNAL_SERVICE_SECRET" \
  "http://localhost:3000/messages"'
```

### Reset chat database

```bash
docker compose exec postgres-chat psql -U chat -d chat_db \
  -c "DELETE FROM messages; DELETE FROM conversations;"
```

---

## Dependencies

### Backend (`backend/services/chat/package.json`)

| Package | Version | Purpose |
|---------|---------|---------|
| `@nestjs/common` | ^10.4.7 | NestJS core |
| `@nestjs/platform-socket.io` | ^10.4.7 | Socket.IO WebSocket adapter |
| `@nestjs/websockets` | ^10.4.7 | WebSocket decorators |
| `@nestjs/typeorm` | ^10.0.2 | TypeORM integration |
| `typeorm` | ^0.3.20 | Database ORM |
| `pg` | ^8.13.1 | PostgreSQL driver |
| `socket.io` | ^4.7.5 | WebSocket server |
| `class-validator` | ^0.14.1 | DTO validation |

### Frontend

| Package | Source | Purpose |
|---------|--------|---------|
| `socket.io-client` | workspace `package.json` | WebSocket client |
| `react` | workspace | UI framework |

---

## Known Limitations

- **No end-to-end encryption** — messages are stored in plain text
- **No message editing or deletion** — only send + read
- **No file/image attachments** — text only (max 2000 characters)
- **No group chats** — 1-to-1 conversations only
- **No message search** — pagination by offset only
- **WebSocket auth is userId-based** — no JWT validation at WS level (relies on prior HTTP auth)

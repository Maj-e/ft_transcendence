# API Gateway Documentation

## 🌐 Overview

The **API Gateway** is the single entry point for all client requests in the **ft_transcendence** platform. It acts as a reverse proxy, routing incoming HTTP and WebSocket requests to the appropriate backend microservices.

It is built with **NestJS**, providing a robust, modular, and testable architecture.

## 🏗️ Architecture

The Gateway is designed as a lightweight **NestJS** application that utilizes `http-proxy-middleware` for high-performance proxying.

### Key Components

1.  **Registry Service** (`registry.service.ts`):
    - Maintains a list of available microservices and their configurations.
    - Maps URL paths (e.g., `/api/users`) to internal service URLs (e.g., `http://users:3000`).
    - Loads configuration from environment variables.

2.  **Proxy Middleware** (`proxy.middleware.ts`):
    - Intercepts all requests matching `/api/*`.
    - Resolves the target service using the Registry.
    - Forwards HTTP requests and upgrades WebSocket connections transparently.
    - Logs request metadata to the **Monitor Service** for auditing.

3.  **Monitor Integration** (`monitor.service.ts`):
    - Asynchronously sends audit logs to the centralized Monitor Service.
    - Tracks request methods, paths, and target services without blocking the main request flow.

4.  **App Module** (`app.module.ts`):
    - Configures the middleware consumer to apply the proxy logic to all routes except `/api/health`.

## 🛣️ Routing Rules

The Gateway routes traffic based on the URL path prefix. The `basePath` is stripped (rewritten) before forwarding to the target service.

| External Path       | Target Service           | Internal Host (Default)    |
| :------------------ | :----------------------- | :------------------------- |
| `/api/users`        | **User Service**         | `http://users:3000`        |
| `/api/auth`         | **Auth Service**         | `http://auth:3000`         |
| `/api/chat`         | **Chat Service**         | `http://chat:3000`         |
| `/api/game`         | **Game Service**         | `http://game:3000`         |
| `/api/dashboard`    | **Dashboard Service**    | `http://dashboard:3000`    |
| `/api/notification` | **Notification Service** | `http://notification:3000` |
| `/api/monitor`      | **Monitor Service**      | `http://monitor:3000`      |
| `/api/prueba`       | **Prueba Service**       | `http://prueba:3000`       |

### Example Flow

1.  **Client Request**: `GET /api/users/profile`
2.  **Gateway**: Matches `/api/users`, rewrites path to `/profile`.
3.  **Forward**: Sends request to `http://users:3000/profile`.
4.  **Response**: Returns the service response to the client.

## 🔌 WebSocket Support

The Gateway automatically supports WebSocket upgrades via the proxy middleware.

- Clients connect to the gateway: `ws://gateway:3000/api/game` (or via the main Nginx proxy).
- The Gateway detects the `Upgrade: websocket` header.
- It establishes a persistent tunnel to the target service (e.g., `game:3000`).
- Socket.io compatible.

## ⚙️ Configuration

Service URLs can be overridden using environment variables. This creates flexibility for development (Docker Compose) and production (Kubernetes) environments.

```bash
PORT=3000
USERS_SERVICE_URL=http://users:3000
AUTH_SERVICE_URL=http://auth:3000
CHAT_SERVICE_URL=http://chat:3000
GAME_SERVICE_URL=http://game:3000
DASHBOARD_SERVICE_URL=http://dashboard:3000
NOTIFICATION_SERVICE_URL=http://notification:3000
MONITOR_SERVICE_URL=http://monitor:3000
PRUEBA_SERVICE_URL=http://prueba:3000
```

## 🛡️ Security & Middleware

- **CORS**: Enabled globally (`app.enableCors()`) to allow requests from the frontend during development.
- **Error Handling**: Catches proxy errors (e.g., service down) and returns `502 Bad Gateway` JSON responses.
- **Audit Logging**: Every proxied request is logged to the Monitor service (except monitor's own requests to prevent loops).

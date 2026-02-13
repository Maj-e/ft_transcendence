# NestJS Quick Guide (Applied to API Gateway)

This guide explains the core concepts of NestJS used in the migration of the **ft_transcendence** API Gateway. NestJS is a framework for building efficient, scalable Node.js server-side applications, heavily inspired by Angular.

---

## 1. 📦 Modules (`@Module`)

**Concept:** 
A Module is a mechanism to group related components (controllers, services, etc.) together. Every NestJS application has at least one root module (usually `AppModule`).

**In our Gateway (`app.module.ts`):**
It acts as the central configuration hub. It tells NestJS: "Here are the controllers used, here are the services available, and here is how to handle middleware."

```typescript
@Module({
  controllers: [HealthController],      // Who handles endpoints?
  providers: [RegistryService, ...],    // Who provides logic/data?
})
export class AppModule implements NestModule { ... }
```

---

## 2. 🎮 Controllers (`@Controller`)

**Concept:**
Controllers are responsible for handling incoming **requests** and returning **responses** to the client. They are the "front desk" of the API.

**In our Gateway (`health.controller.ts`):**
We defined a controller to handle the `/api/health` route.

```typescript
@Controller('api') // Base route prefix
export class HealthController {
  
  @Get('health')   // Listens for GET /api/health
  getHealth() {
    return { status: 'ok' }; // Automatically returns JSON
  }
}
```

---

## 3. 🧠 Services & Providers (`@Injectable`)

**Concept:**
Services contain the **business logic**. They are marked with `@Injectable()`, which means NestJS can manage them and "inject" them into other classes that need them.

**In our Gateway:**
*   **RegistryService:** Holds the logic for finding which microservice corresponds to a URL.
*   **MonitorService:** Holds the logic for sending logs to the Monitor service via `fetch`.

```typescript
@Injectable()
export class RegistryService {
  // Logic to store and retrieve service URLs
  matchService(path: string) { ... }
}
```

---

## 4. 💉 Dependency Injection (DI)

**Concept:**
This is the most powerful feature. Instead of creating instances manually (e.g., `const service = new RegistryService()`), you simply ask for them in the **constructor**. NestJS automatically creates and provides the instance for you.

**In our Gateway (`proxy.middleware.ts`):**
The middleware needs the `RegistryService` to know where to route traffic. We don't create it; we ask for it.

```typescript
export class ProxyMiddleware {
  // NestJS sees this type and automatically passes the instance!
  constructor(private readonly registryService: RegistryService) {}
  
  use(req, res, next) {
    // We can use this.registryService immediately
    const service = this.registryService.matchService(req.path);
  }
}
```

---

## 5. 🛑 Middleware (`NestMiddleware`)

**Concept:**
Middleware is code that runs **before** the request hits the route handler (Controller). It is used for tasks like logging, authentication, or, in our case, **proxying**.

**In our Gateway (`proxy.middleware.ts`):**
We use middleware to intercept all requests starting with `/api/*`.
1.  It checks the path.
2.  It uses `http-proxy-middleware` to forward the request to the correct microservice (like `users` or `game`).
3.  It bypasses the normal Controller if it finds a match.

---

## 6. ✨ Decorators (`@Something`)

**Concept:**
You see `@` everywhere (e.g., `@Injectable`, `@Controller`, `@Get`). These are **Decorators**. They add metadata to classes or methods so NestJS knows what to do with them.

*   `@Controller('users')`: "This class handles routes starting with /users".
*   `@Injectable()`: "This class can be injected as a dependency".
*   `@Get()`: "This method handles HTTP GET requests".

---

## 🚀 Summary of the Flow

1.  **Request** comes in (`GET /api/users/me`).
2.  **Middleware** (`ProxyMiddleware`) sees the request.
    *   It uses **DI** to ask `RegistryService`: "Where does `/api/users` go?"
    *   It forwards the request to `http://users:3000/me`.
3.  **Controller** (`HealthController`) is only used if the request is specifically `/api/health`.

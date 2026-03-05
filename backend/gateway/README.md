# 📂 Structure du Gateway NestJS

## Architecture Actuelle

```
backend/gateway/
├── src/
│   ├── main.ts                      # Point d'entrée NestJS bootstrap
│   ├── app.module.ts                # Module racine avec middleware config
│   │
│   ├── controllers/
│   │   └── health.controller.ts    # GET /api/health endpoint
│   │
│   ├── services/
│   │   ├── registry.service.ts     # Service registry (8 services)
│   │   └── monitor.service.ts      # Client pour monitor events
│   │
│   ├── middleware/
│   │   └── proxy.middleware.ts     # Proxy HTTP/WS vers microservices
│   │
│   └── old/                         # Backup ancienne implémentation
│       ├── app.module.ts
│       ├── main.ts
│       ├── routes/
│       └── services-old/
│
├── dist/                            # Compiled JavaScript
├── node_modules/
├── package.json
├── tsconfig.json
├── MIGRATION.md                     # Documentation migration
├── TESTS.md                         # Guide de tests
└── README.md                        # (ce fichier)
```

## 🔍 Détails des Composants

### `main.ts`

**Rôle:** Bootstrap de l'application NestJS

- Crée l'application avec `NestFactory.create()`
- Active CORS pour le frontend
- Démarre le serveur sur le port configuré (défaut: 3000)

```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  await app.listen(Number(process.env.PORT) || 3000);
}
```

### `app.module.ts`

**Rôle:** Module racine qui configure l'application

- Déclare les controllers (HealthController)
- Déclare les providers (services et middleware)
- Configure le middleware proxy pour `/api/*`
- Exclut `/api/health` du proxy (géré directement)

```typescript
@Module({
  controllers: [HealthController],
  providers: [RegistryService, MonitorService, ProxyMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ProxyMiddleware)
      .exclude({ path: "/api/health", method: RequestMethod.GET })
      .forRoutes({ path: "/api/*", method: RequestMethod.ALL });
  }
}
```

### `controllers/health.controller.ts`

**Rôle:** Endpoint de santé du gateway

- Route: `GET /api/health`
- Retourne: `{ status, service, timestamp }`
- Utilisé pour vérifier que le gateway est actif

### `services/registry.service.ts`

**Rôle:** Registry centralisé des microservices

- **Injectable:** Peut être injecté dans d'autres composants
- **Données:** Liste de 8 services avec basePath et target
- **Méthodes:**
  - `getAllServices()`: Retourne tous les services
  - `matchService(pathname)`: Trouve le service pour un path donné
  - `getServicesMap()`: Map pour le proxy WebSocket

**Services enregistrés:**

```typescript
[
  { key: "users", basePath: "/api/users", target: "http://users:3000" },
  { key: "auth", basePath: "/api/auth", target: "http://auth:3000" },
  { key: "chat", basePath: "/api/chat", target: "http://chat:3000" },
  { key: "game", basePath: "/api/game", target: "http://game:3000" },
  {
    key: "dashboard",
    basePath: "/api/dashboard",
    target: "http://dashboard:3000",
  },
  {
    key: "notification",
    basePath: "/api/notification",
    target: "http://notification:3000",
  },
  { key: "monitor", basePath: "/api/monitor", target: "http://monitor:3000" },
  { key: "prueba", basePath: "/api/prueba", target: "http://prueba:3000" },
];
```

### `services/monitor.service.ts`

**Rôle:** Client pour envoyer des événements au service monitor

- **Injectable:** Utilisé par le ProxyMiddleware
- **Méthode:** `sendEvent(input)` - envoie un événement au monitor
- **Timeout:** 1.5 secondes
- **Fail-silent:** N'interrompt jamais les requêtes si monitor est down

**Exemple d'événement:**

```typescript
{
  type: 'audit',
  source: 'gateway',
  message: 'Proxy request',
  payload: { method: 'GET', path: '/api/users', service: 'users' }
}
```

### `middleware/proxy.middleware.ts`

**Rôle:** Middleware central qui proxie toutes les requêtes vers les services

- **Utilise:** `http-proxy-middleware` pour le proxying
- **Injection:** Utilise `RegistryService` et `MonitorService`
- **Features:**
  - ✅ Proxy HTTP standard
  - ✅ Proxy WebSocket (ws: true)
  - ✅ Path rewriting (enlève le basePath)
  - ✅ Change origin automatique
  - ✅ Logging des requêtes
  - ✅ Logging au monitor
  - ✅ Gestion d'erreurs (502 Bad Gateway)

**Flow:**

```
1. Requête arrive → /api/users/123
2. Middleware cherche le service: matchService('/api/users/123')
3. Service trouvé: { key: 'users', target: 'http://users:3000', basePath: '/api/users' }
4. Log vers monitor (sauf si c'est /api/monitor)
5. Proxy vers: http://users:3000/123
6. Retourne la réponse au client
```

## 🔄 Flow Complet d'une Requête

```
Client
  ↓
  GET /api/users/profile
  ↓
Nginx Proxy (si Docker)
  ↓
Gateway NestJS :3000
  ↓
app.module.ts → Route vers ProxyMiddleware
  ↓
ProxyMiddleware.use()
  ├─→ RegistryService.matchService('/api/users/profile')
  │   └─→ Trouve: { key: 'users', target: 'http://users:3000', basePath: '/api/users' }
  │
  ├─→ MonitorService.sendEvent({ type: 'audit', ... })
  │   └─→ POST http://monitor:3000/events (async, ignore errors)
  │
  └─→ http-proxy-middleware
      └─→ Proxie vers: http://users:3000/profile
          ↓
      Users Service
          ↓
      Réponse
  ↓
Client reçoit la réponse
```

## 🎯 Avantages de cette Architecture

### 1. **Séparation des Responsabilités**

- **Controllers:** Endpoints directs du gateway
- **Services:** Logique réutilisable (registry, monitor)
- **Middleware:** Logique transversale (proxy)

### 2. **Dependency Injection**

```typescript
export class ProxyMiddleware {
  constructor(
    private readonly registryService: RegistryService, // ← Injection auto
    private readonly monitorService: MonitorService, // ← Injection auto
  ) {}
}
```

- Pas de `new` manuel
- Facilite les tests (mocks)
- Cycle de vie géré par NestJS

### 3. **Type Safety**

- TypeScript strict partout
- Interfaces pour les données
- Autocomplete dans l'IDE

### 4. **Extensibilité**

Facile d'ajouter:

- **Guards:** Pour l'authentification
  ```typescript
  @UseGuards(AuthGuard)
  export class HealthController {}
  ```
- **Interceptors:** Pour le logging/transformation
  ```typescript
  @UseInterceptors(LoggingInterceptor)
  ```
- **Pipes:** Pour la validation
  ```typescript
  @UsePipes(ValidationPipe)
  ```

### 5. **Testabilité**

```typescript
describe("RegistryService", () => {
  let service: RegistryService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [RegistryService],
    }).compile();
    service = module.get<RegistryService>(RegistryService);
  });

  it("should match service", () => {
    expect(service.matchService("/api/users")).toBeDefined();
  });
});
```

## 🔧 Configuration

### Variables d'Environnement

Toutes les URLs de services peuvent être configurées:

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

### TypeScript Config

```json
{
  "experimentalDecorators": true, // Pour @Injectable, @Controller, etc.
  "emitDecoratorMetadata": true, // Pour l'injection de dépendances
  "strict": true, // Type checking strict
  "skipLibCheck": true // Ignore node_modules types
}
```

## 🚀 Prochaines Améliorations Possibles

1. **Authentification globale**
   - Guard JWT sur toutes les routes sauf `/health`

2. **Rate Limiting**
   - Throttler NestJS pour limiter les requêtes

3. **Swagger Documentation**
   - API docs automatique avec `@nestjs/swagger`

4. **Health Checks avancés**
   - Vérifier la santé de tous les services
   - `@nestjs/terminus` pour health checks

5. **Caching**
   - Cache responses avec `@nestjs/cache-manager`

6. **Metrics**
   - Prometheus metrics avec `@nestjs/terminus`

7. **Circuit Breaker**
   - Protection contre les services down

## 📚 Ressources

- [NestJS Docs](https://docs.nestjs.com/)
- [http-proxy-middleware](https://github.com/chimurai/http-proxy-middleware)
- [NestJS Middleware](https://docs.nestjs.com/middleware)
- [Dependency Injection](https://docs.nestjs.com/fundamentals/custom-providers)

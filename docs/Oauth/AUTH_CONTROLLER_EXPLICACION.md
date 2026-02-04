# Explicación Detallada: auth.controller.ts

Este documento explica **línea por línea** cada elemento del archivo `auth.controller.ts`, el controlador principal del servicio de autenticación.

---

## Tabla de Contenidos

1. [Imports](#1-imports)
2. [Decorador @Controller](#2-decorador-controller)
3. [Clase AuthController](#3-clase-authcontroller)
4. [Constructor e Inyección de Dependencias](#4-constructor-e-inyección-de-dependencias)
5. [Endpoint: Health Check](#5-endpoint-health-check)
6. [Endpoint: Login](#6-endpoint-login)
7. [Endpoint: Callback](#7-endpoint-callback)
8. [Endpoint: Me](#8-endpoint-me)
9. [Endpoint: Logout](#9-endpoint-logout)
10. [Endpoint: Refresh](#10-endpoint-refresh)
11. [Endpoint: Verify](#11-endpoint-verify)

---

## 1. Imports

```typescript
import { 
  Controller, 
  Get, 
  Post,
  Query, 
  Res, 
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
```

### Desglose de cada import de `@nestjs/common`:

| Import | Tipo | Propósito |
|--------|------|-----------|
| `Controller` | **Decorador de clase** | Marca una clase como controlador de NestJS. Sin este decorador, NestJS no reconocería la clase como manejador de rutas HTTP. |
| `Get` | **Decorador de método** | Define que un método responde a peticiones HTTP GET. Se coloca encima del método. |
| `Post` | **Decorador de método** | Define que un método responde a peticiones HTTP POST. Similar a `Get` pero para operaciones que modifican datos. |
| `Query` | **Decorador de parámetro** | Extrae parámetros de la URL (query string). Ejemplo: en `/callback?code=abc`, extrae `code`. |
| `Res` | **Decorador de parámetro** | Inyecta el objeto Response de Express para control manual de la respuesta (redirecciones, cookies, etc.). |
| `Req` | **Decorador de parámetro** | Inyecta el objeto Request de Express para acceder a headers, body, user autenticado, etc. |
| `UseGuards` | **Decorador de método/clase** | Aplica guards (middlewares de autorización) que se ejecutan ANTES del método. Si el guard falla, el método nunca se ejecuta. |
| `HttpCode` | **Decorador de método** | Cambia el código HTTP de respuesta por defecto. POST normalmente devuelve 201, pero logout debería devolver 200. |
| `HttpStatus` | **Enum** | Constantes con códigos HTTP legibles: `HttpStatus.OK` = 200, `HttpStatus.CREATED` = 201, etc. |

---

```typescript
import { Response, Request } from "express";
```

### ¿Por qué importar tipos de Express?

NestJS usa Express por debajo (o Fastify). Cuando usamos `@Res()` o `@Req()`, necesitamos tipar esos objetos para que TypeScript sepa qué métodos tienen disponibles.

| Import | Propósito |
|--------|-----------|
| `Response` | Tipo del objeto respuesta. Tiene métodos como `.redirect()`, `.json()`, `.cookie()`, `.status()`. |
| `Request` | Tipo del objeto petición. Tiene propiedades como `.headers`, `.body`, `.query`, `.user`. |

**Nota:** Estos son solo **tipos** para TypeScript, no añaden código en runtime.

---

```typescript
import { AuthService } from "./auth.service";
```

### AuthService

Es la clase que contiene **toda la lógica de negocio** de autenticación:
- Intercambiar códigos OAuth por tokens
- Comunicarse con la API de 42
- Generar JWTs
- Crear/buscar usuarios

**¿Por qué separar Controller y Service?**
- **Controller:** Maneja HTTP (rutas, parámetros, respuestas)
- **Service:** Contiene lógica reutilizable

Esta separación permite:
1. Testear la lógica sin HTTP
2. Reutilizar el service desde otros lugares
3. Seguir el principio de responsabilidad única (SRP)

---

```typescript
import { AuthCallbackDto } from "./dto/auth-callback.dto";
```

### DTO (Data Transfer Object)

Un DTO define la **forma de los datos** que espera un endpoint. El archivo `auth-callback.dto.ts` contiene:

```typescript
import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class AuthCallbackDto {
  @IsString()       // Debe ser un string
  @IsNotEmpty()     // No puede estar vacío
  code!: string;    // El código de autorización de 42

  @IsOptional()     // Este campo es opcional
  @IsString()
  state?: string;   // Para prevenir CSRF (no implementado aún)
}
```

**¿Por qué usar DTOs?**
1. **Validación automática:** NestJS valida los datos contra las reglas antes de ejecutar el método
2. **Documentación:** Define claramente qué espera cada endpoint
3. **Seguridad:** Rechaza peticiones con datos malformados
4. **TypeScript:** Autocompletado y verificación de tipos

El `!` después de `code` (non-null assertion) le dice a TypeScript "confía, este valor existirá" (porque la validación lo garantiza).

---

```typescript
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
```

### Guard de Autenticación JWT

Un **Guard** es un middleware que decide si una petición puede proceder. `JwtAuthGuard` hace lo siguiente:

```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);  // Delega a Passport
  }

  handleRequest(err: any, user: any, info: any) {
    // Si hay error o no hay usuario, lanza excepción
    if (err || !user) {
      if (info?.name === "TokenExpiredError") {
        throw new UnauthorizedException({
          code: AuthErrorCode.TOKEN_EXPIRED,
          message: "Token has expired",
        });
      }
      throw new UnauthorizedException({
        code: AuthErrorCode.INVALID_TOKEN,
        message: info?.message ?? "Invalid token",
      });
    }
    return user;  // Si todo OK, retorna el usuario
  }
}
```

**Flujo del Guard:**
1. Extrae el token JWT del header `Authorization: Bearer <token>`
2. Verifica la firma del JWT con el `JWT_SECRET`
3. Decodifica el payload (sub, login, role)
4. Busca el usuario y lo adjunta a `req.user`
5. Si cualquier paso falla, devuelve 401 Unauthorized

---

```typescript
import { authConfig } from "./config/auth.config";
```

### Configuración Centralizada

Este archivo contiene todas las configuraciones del servicio:

```typescript
export const authConfig = {
  ft: {
    clientId: process.env.FT_CLIENT_ID ?? "",
    clientSecret: process.env.FT_CLIENT_SECRET ?? "",
    redirectUri: process.env.FT_REDIRECT_URI ?? "https://localhost:8443/api/auth/callback",
    authorizeUrl: "https://api.intra.42.fr/oauth/authorize",
    tokenUrl: "https://api.intra.42.fr/oauth/token",
    userInfoUrl: "https://api.intra.42.fr/v2/me",
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? "CHANGE_ME_IN_PRODUCTION",
    expiresIn: process.env.JWT_EXPIRATION ?? "7d",
  },
  frontendUrl: process.env.FRONTEND_URL ?? "https://localhost:8443",
};
```

**¿Por qué centralizar config?**
1. Un solo lugar para cambiar valores
2. Valores por defecto con `??` (nullish coalescing)
3. Variables de entorno para configuración sensible
4. Fácil de mockear en tests

---

```typescript
import type { AuthResponse, SessionStatus } from "../shared/types";
```

### Import de Tipos

La palabra clave `type` indica que solo importamos **tipos de TypeScript**, no código ejecutable. Esto:
1. Mejora el tree-shaking (elimina código no usado)
2. Deja claro que son solo tipos
3. Evita dependencias circulares en runtime

**AuthResponse:**
```typescript
interface AuthResponse {
  accessToken: string;      // El JWT generado
  user: UserPublic;         // Datos públicos del usuario
}
```

**SessionStatus:**
```typescript
interface SessionStatus {
  authenticated: boolean;   // ¿Está autenticado?
  user: UserPublic | null;  // Usuario o null si no autenticado
}
```

---

## 2. Decorador @Controller

```typescript
@Controller()
export class AuthController {
```

### ¿Qué hace `@Controller()`?

1. **Registra la clase** como controlador en el módulo de NestJS
2. **Define el prefijo de ruta** (en este caso vacío, pero podría ser `@Controller('auth')`)
3. **Habilita la inyección de dependencias** en el constructor

**¿Por qué está vacío?**
Porque el gateway ya añade `/api/auth/` como prefijo al hacer proxy a este servicio. Si pusiéramos `@Controller('auth')`, las rutas serían `/api/auth/auth/login`.

### Arquitectura de rutas:

```
Usuario → https://localhost:8443/api/auth/login
                    ↓
              Nginx Proxy → /api/auth/* → Gateway:3000
                    ↓
              Gateway → /auth/* → Auth Service:3000
                    ↓
              AuthController → /login (porque @Controller() está vacío)
```

---

## 3. Clase AuthController

```typescript
export class AuthController {
```

### ¿Por qué `export`?

Para que el archivo `auth.module.ts` pueda importar esta clase y registrarla en el módulo:

```typescript
// auth.module.ts
import { AuthController } from "./auth.controller";

@Module({
  controllers: [AuthController],  // ← Aquí se usa
})
export class AuthModule {}
```

### ¿Por qué es una clase y no funciones?

NestJS usa el patrón de **Inversión de Dependencias (DI)**. Las clases permiten:
1. Inyectar servicios via constructor
2. Agrupar endpoints relacionados
3. Aplicar decoradores a nivel de clase
4. Testear más fácilmente con mocks

---

## 4. Constructor e Inyección de Dependencias

```typescript
constructor(private readonly authService: AuthService) {
  console.log("[auth] Controller initialized, authService:", !!this.authService);
}
```

### Desglose token por token:

| Token | Significado |
|-------|-------------|
| `constructor` | Método especial que se ejecuta al crear una instancia |
| `private` | El parámetro solo es accesible dentro de esta clase |
| `readonly` | No se puede reasignar después de la inicialización |
| `authService` | Nombre de la propiedad |
| `: AuthService` | Tipo TypeScript (NestJS lo usa para DI) |

### ¿Cómo funciona la Inyección de Dependencias?

1. NestJS ve que el constructor necesita un `AuthService`
2. Busca en el contenedor de DI una instancia de `AuthService`
3. Si no existe, la crea (porque `AuthService` tiene `@Injectable()`)
4. Inyecta la instancia en el constructor

**¿Por qué no hacer `new AuthService()`?**
1. **Testabilidad:** Podemos inyectar mocks en tests
2. **Singleton:** Una sola instancia compartida
3. **Desacoplamiento:** El controller no sabe cómo crear el service

### El console.log:

```typescript
console.log("[auth] Controller initialized, authService:", !!this.authService);
```

- `[auth]` → Prefijo para identificar logs de este servicio
- `!!this.authService` → Convierte a boolean (true si existe, false si no)

**Propósito:** Debugging para verificar que la DI funcionó correctamente.

---

## 5. Endpoint: Health Check

```typescript
@Get("health")
getHealth() {
  return {
    status: "ok",
    service: "auth",
    timestamp: Date.now(),
  };
}
```

### Desglose:

**`@Get("health")`**
- Define que este método responde a `GET /health`
- El path es relativo al prefijo del controlador

**`getHealth()`**
- Nombre descriptivo del método (convención: verbos para acciones)
- No tiene parámetros porque no necesita datos de la petición

**Return object:**
```typescript
{
  status: "ok",      // Estado del servicio
  service: "auth",   // Identificador del servicio
  timestamp: Date.now(),  // Millisegundos desde epoch (para verificar que es respuesta fresca)
}
```

### ¿Por qué es necesario?

1. **Kubernetes/Docker:** Healthchecks para saber si el contenedor está vivo
2. **Load Balancers:** Para remover instancias unhealthy
3. **Monitoring:** Dashboards de estado de servicios
4. **Debugging:** Verificar que el servicio responde

### ¿Por qué no tiene `@Res()`?

NestJS automáticamente:
1. Serializa el objeto a JSON
2. Añade `Content-Type: application/json`
3. Envía status 200

Solo necesitas `@Res()` cuando quieres control manual (redirecciones, cookies, streams).

---

## 6. Endpoint: Login

```typescript
@Get("login")
login(@Res() res: Response, @Query("state") state?: string) {
  const authUrl = this.authService.getAuthorizationUrl(state);
  res.redirect(authUrl);
}
```

### Desglose:

**`@Get("login")`**
- Responde a `GET /login` (o `GET /api/auth/login` desde el exterior)

**`login(...)`**
- Nombre del método, coincide con la acción

**`@Res() res: Response`**
- Inyecta el objeto Response de Express
- Necesario para hacer `res.redirect()`
- **Importante:** Cuando usas `@Res()`, NestJS NO envía respuesta automática, tú tienes el control

**`@Query("state") state?: string`**
- `@Query("state")` → Extrae el parámetro `state` de la URL
- `state?` → El `?` indica que es opcional
- `: string` → Tipo esperado

**Ejemplo:** `GET /login?state=abc123` → `state = "abc123"`

### Lógica:

```typescript
const authUrl = this.authService.getAuthorizationUrl(state);
```

Genera la URL de autorización de 42:
```
https://api.intra.42.fr/oauth/authorize?
  client_id=u-xxx&
  redirect_uri=https://localhost:8443/api/auth/callback&
  response_type=code&
  scope=public&
  state=abc123
```

```typescript
res.redirect(authUrl);
```

Envía respuesta HTTP 302 con header `Location: <authUrl>`.
El navegador automáticamente navega a esa URL.

### ¿Por qué GET y no POST?

El flujo OAuth2 estándar requiere que el usuario sea **redirigido** a la página de login del proveedor. Las redirecciones en navegadores funcionan con GET.

### ¿Qué es `state`?

Parámetro de seguridad para prevenir **CSRF (Cross-Site Request Forgery)**:
1. Frontend genera un random string
2. Lo envía como `state` al iniciar login
3. 42 lo devuelve en el callback
4. Frontend verifica que coincida

Si un atacante intenta hacer login con un código robado, no tendrá el `state` correcto.

---

## 7. Endpoint: Callback

```typescript
@Get("callback")
async callback(
  @Query() query: AuthCallbackDto,
  @Res() res: Response,
) {
```

### Decoradores y Parámetros:

**`@Get("callback")`**
- Responde a `GET /callback`
- Esta es la URL a la que 42 redirige después del login

**`async`**
- El método es asíncrono porque hace llamadas HTTP a la API de 42
- Permite usar `await` dentro del método

**`@Query() query: AuthCallbackDto`**
- Sin argumento específico, `@Query()` extrae TODOS los query params
- Se validan automáticamente contra `AuthCallbackDto`
- Si `code` falta o no es string, NestJS devuelve 400 Bad Request

**`@Res() res: Response`**
- Necesario para las redirecciones al final

### Bloque Try:

```typescript
try {
  // 1. Intercambiar código por token de 42
  const tokenData = await this.authService.exchangeCodeForToken(query.code);
```

**Paso 1:** El `code` que nos dio 42 es temporal (válido ~30 segundos). Lo intercambiamos por un `access_token` que dura más.

```typescript
  // 2. Obtener datos del usuario de 42
  const ftUserRaw = await this.authService.fetchUserFromFt(tokenData.access_token);
```

**Paso 2:** Con el access_token, pedimos a la API de 42 los datos del usuario (login, email, avatar, etc.).

```typescript
  // 3. Transformar datos a nuestro formato
  const ftUserData = this.authService.transformFtUser(ftUserRaw);
```

**Paso 3:** La API de 42 devuelve datos con nombres como `usual_full_name`. Los transformamos a nuestro formato (`displayName`).

```typescript
  // 4. Crear o actualizar usuario en nuestra BD
  const user = await this.authService.findOrCreateUser(ftUserData);
```

**Paso 4:** Buscamos si el usuario ya existe (por ftId). Si no, lo creamos. Si sí, actualizamos sus datos.

```typescript
  // 5. Generar JWT interno
  const accessToken = this.authService.generateJwt(user);
```

**Paso 5:** Generamos nuestro propio JWT con el payload:
```json
{
  "sub": "uuid-del-usuario",
  "login": "jdoe",
  "role": "PLAYER",
  "iat": 1706540800,
  "exp": 1707145600
}
```

```typescript
  // 6. Redirigir al frontend con el token
  const redirectUrl = new URL("/auth/success", authConfig.frontendUrl);
  redirectUrl.searchParams.set("token", accessToken);
```

**Paso 6:** Construimos la URL de éxito con el token como query param:
```
https://localhost:8443/auth/success?token=eyJhbGciOiJIUzI1NiIs...
```

### Código Comentado (Opción Producción):

```typescript
  // Opción B (recomendada para producción): HttpOnly Cookie
  // res.cookie("access_token", accessToken, {
  //   httpOnly: true,      // JavaScript no puede leer la cookie
  //   secure: true,        // Solo se envía por HTTPS
  //   sameSite: "strict",  // No se envía en requests cross-site
  //   maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en millisegundos
  // });
```

**¿Por qué cookies HttpOnly son más seguras?**
- Un ataque XSS no puede robar el token (JavaScript no puede acceder)
- El navegador envía la cookie automáticamente en cada request
- `sameSite: "strict"` previene CSRF

**¿Por qué no se usa ahora?**
- Desarrollo local es más fácil con tokens en URL
- Las cookies requieren configuración adicional del frontend

```typescript
  res.redirect(redirectUrl.toString());
```

Redirige al usuario a la página de éxito del frontend.

### Bloque Catch:

```typescript
} catch (error) {
  console.error("[auth] Callback error:", error);
  
  const errorUrl = new URL("/auth/error", authConfig.frontendUrl);
  errorUrl.searchParams.set("error", "authentication_failed");
  res.redirect(errorUrl.toString());
}
```

Si cualquier paso falla:
1. Loguea el error para debugging
2. Redirige a `/auth/error?error=authentication_failed`
3. El frontend muestra un mensaje de error amigable

**¿Por qué no devolver un JSON de error?**
El callback viene de una redirección de 42, no de una llamada AJAX del frontend. El usuario ve la respuesta directamente en el navegador.

---

## 8. Endpoint: Me

```typescript
@Get("me")
@UseGuards(JwtAuthGuard)
async getMe(@Req() req: Request): Promise<SessionStatus> {
```

### Decoradores:

**`@Get("me")`**
- Responde a `GET /me` (o `/api/auth/me`)

**`@UseGuards(JwtAuthGuard)`**
- **ANTES** de ejecutar `getMe()`, ejecuta el guard
- Si el guard falla (token inválido/expirado), devuelve 401
- Si pasa, adjunta el usuario a `req.user`

**Orden de ejecución:**
```
Request → JwtAuthGuard.canActivate() → [Si OK] → getMe() → Response
                                     → [Si FAIL] → 401 Unauthorized
```

**`@Req() req: Request`**
- Inyecta el objeto Request
- Necesario para acceder a `req.user` que el guard adjuntó

**`: Promise<SessionStatus>`**
- Tipo de retorno explícito
- Ayuda a la documentación y verificación de tipos

### Lógica:

```typescript
const user = (req as any).user;
```

**¿Por qué `(req as any)`?**
- TypeScript no sabe que `req.user` existe (no está en el tipo `Request` de Express)
- `as any` bypasea la verificación de tipos
- Alternativa mejor: crear un tipo `RequestWithUser` que extienda `Request`

```typescript
if (!user) {
  return {
    authenticated: false,
    user: null,
  };
}
```

**Caso defensivo:** Si por alguna razón el guard no adjuntó usuario.

```typescript
return {
  authenticated: true,
  user: this.authService.toPublicUser(user),
};
```

**`toPublicUser()`** filtra datos sensibles:
- Incluye: id, login, displayName, imageUrl, role, rpgStats
- Excluye: email, tokens, datos internos

---

## 9. Endpoint: Logout

```typescript
@Post("logout")
@HttpCode(HttpStatus.OK)
logout(@Res() res: Response) {
```

### Decoradores:

**`@Post("logout")`**
- POST porque es una **acción** que modifica estado (termina la sesión)
- GET debería ser idempotente y sin efectos secundarios

**`@HttpCode(HttpStatus.OK)`**
- POST normalmente devuelve **201 Created**
- Logout no crea nada, así que usamos **200 OK**
- `HttpStatus.OK` = 200

### Lógica:

```typescript
// Si usamos cookies:
// res.clearCookie("access_token");

res.json({ message: "Logged out successfully" });
```

**¿Por qué no elimina el token?**
Con JWTs stateless, no hay "sesión" en el servidor para invalidar. El token sigue siendo válido hasta que expire.

**Soluciones para invalidación real:**
1. **Blacklist de tokens:** Guardar tokens invalidados en Redis
2. **Tokens de corta duración:** Expiración en minutos, con refresh tokens
3. **Versión de sesión:** Incrementar un número en el usuario que invalida tokens viejos

**Actualmente:** El frontend simplemente borra el token del localStorage.

**¿Por qué `res.json()` y no `return`?**
Cuando usas `@Res()`, NestJS te cede el control de la respuesta. Debes llamar a `res.json()`, `res.send()`, etc.

---

## 10. Endpoint: Refresh

```typescript
@Post("refresh")
@UseGuards(JwtAuthGuard)
async refresh(@Req() req: Request): Promise<AuthResponse> {
```

### Decoradores:

**`@Post("refresh")`**
- POST porque genera un nuevo token (crea algo)

**`@UseGuards(JwtAuthGuard)`**
- Requiere un token válido actual
- No puedes refrescar si tu token ya expiró

### Lógica:

```typescript
const user = (req as any).user;
const newToken = this.authService.generateJwt(user);

return {
  accessToken: newToken,
  user: this.authService.toPublicUser(user),
};
```

**Propósito:**
- Extender la sesión sin hacer login de nuevo
- El frontend puede llamar esto periódicamente (ej: cada 6 días si el token dura 7)

**Limitación actual:**
- Solo funciona si el token NO ha expirado
- Un sistema más robusto usaría **refresh tokens** separados (tokens de larga duración solo para obtener nuevos access tokens)

---

## 11. Endpoint: Verify

```typescript
@Get("verify")
@UseGuards(JwtAuthGuard)
verify(@Req() req: Request) {
  const user = (req as any).user;
  return {
    valid: true,
    payload: {
      sub: user.id,
      login: user.login,
      role: user.role,
    },
  };
}
```

### Propósito:

Este endpoint es para **otros microservicios** que necesitan verificar si un token es válido.

**Flujo entre servicios:**
```
Usuario → Gateway → Game Service
                          ↓
                    "¿Es válido este token?"
                          ↓
                    Auth Service /verify
                          ↓
                    { valid: true, payload: {...} }
```

### ¿Por qué devuelve el payload?

Para que el servicio que verifica no tenga que decodificar el JWT de nuevo. Ya tiene:
- `sub`: ID del usuario
- `login`: Para logging/debugging
- `role`: Para verificar permisos

### ¿Por qué GET y no POST?

- Es una consulta que no modifica nada
- Idempotente: llamarla múltiples veces da el mismo resultado
- Fácil de cachear si fuera necesario

---

## Flujo Completo de Autenticación

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                                                                 │
│  1. Usuario hace clic en "Login with 42"                        │
│     └─► Redirige a /api/auth/login                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AUTH CONTROLLER                             │
│                                                                 │
│  2. @Get("login")                                               │
│     └─► Genera URL de 42 y redirige                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        42 INTRA                                  │
│                                                                 │
│  3. Usuario inicia sesión en 42                                 │
│  4. 42 redirige a /api/auth/callback?code=xxx                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AUTH CONTROLLER                             │
│                                                                 │
│  5. @Get("callback")                                            │
│     ├─► Intercambia code por access_token de 42                 │
│     ├─► Obtiene datos del usuario de 42                         │
│     ├─► Crea/actualiza usuario en BD                            │
│     ├─► Genera JWT interno                                      │
│     └─► Redirige a /auth/success?token=xxx                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                                                                 │
│  6. /auth/success extrae token de URL                           │
│  7. Guarda token en localStorage                                │
│  8. Llama a /api/auth/me para obtener datos del usuario         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AUTH CONTROLLER                             │
│                                                                 │
│  9. @Get("me") + JwtAuthGuard                                   │
│     ├─► Guard valida el token                                   │
│     └─► Devuelve datos públicos del usuario                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                                                                 │
│  10. Muestra perfil del usuario                                 │
│  11. Incluye token en headers para futuras requests             │
│      Authorization: Bearer <token>                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Glosario de Conceptos

| Concepto | Explicación |
|----------|-------------|
| **OAuth2** | Protocolo estándar para autorización delegada. Permite que usuarios se autentiquen con servicios externos (42, Google, etc.) |
| **JWT (JSON Web Token)** | Token firmado digitalmente que contiene información (payload). No requiere estado en el servidor para validar. |
| **Guard** | Middleware de NestJS que decide si una petición puede acceder a un endpoint. |
| **DTO** | Objeto que define la forma de los datos de entrada. Permite validación automática. |
| **Dependency Injection** | Patrón donde las dependencias se "inyectan" en vez de crearse directamente. Facilita testing y desacoplamiento. |
| **Decorator** | Función que modifica el comportamiento de clases/métodos. En NestJS: `@Controller`, `@Get`, `@UseGuards`, etc. |
| **Callback URL** | URL a la que el proveedor OAuth redirige después del login con el código de autorización. |
| **Access Token** | Token de corta duración para acceder a recursos protegidos. |
| **Refresh Token** | Token de larga duración para obtener nuevos access tokens sin re-autenticar. |
| **CSRF** | Ataque donde un sitio malicioso hace requests en nombre del usuario. El parámetro `state` lo previene. |
| **XSS** | Ataque donde se inyecta JavaScript malicioso. Cookies HttpOnly lo mitigan. |

---

## Resumen de Endpoints

| Método | Ruta | Guard | Propósito |
|--------|------|-------|-----------|
| GET | `/health` | ❌ | Health check del servicio |
| GET | `/login` | ❌ | Inicia flujo OAuth2 |
| GET | `/callback` | ❌ | Recibe código de 42, genera JWT |
| GET | `/me` | ✅ JWT | Obtiene usuario actual |
| POST | `/logout` | ❌ | Cierra sesión |
| POST | `/refresh` | ✅ JWT | Renueva token |
| GET | `/verify` | ✅ JWT | Valida token (para otros servicios) |

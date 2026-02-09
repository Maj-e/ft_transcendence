# 🔐 Auth Flow: Trace de Ejecución Completo (Call Stack)

> Documento técnico que detalla cronológicamente cada método invocado durante el proceso de autenticación OAuth2 con 42.

---

## 📊 Diagrama de Flujo General

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │────▶│   Gateway   │────▶│ Auth Service│────▶│   42 API    │
│   (React)   │◀────│   (Proxy)   │◀────│  (NestJS)   │◀────│  (OAuth2)   │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

---

## 🚀 FASE 1: Frontend Trigger (Click → Gateway)

---

**[PASO 1]** 📍 **Ubicación:** `Frontend :: LoginButton.tsx`

- **Método/Función:** `handleLogin()`
- **Input (Argumentos):** Ninguno (evento click del botón)
- **Acción:** Asigna la URL de login al `window.location.href` para iniciar navegación.
- **Output (Return):** `void` — No retorna, modifica el estado global del navegador.
- **➡ Siguiente paso:** El navegador inicia una petición HTTP GET a `/api/auth/login`.

```typescript
const handleLogin = () => {
  window.location.href = "/api/auth/login";
};
```

---

**[PASO 2]** 📍 **Ubicación:** `Browser :: Navigation Engine`

- **Método/Función:** `HTTP GET Request`
- **Input (Argumentos):** URL: `https://localhost:8443/api/auth/login`
- **Acción:** El navegador genera una petición HTTP GET hacia el Gateway.
- **Output (Return):** `HTTP Request Object` con headers del navegador.
- **➡ Siguiente paso:** La petición llega al Gateway Proxy.

---

## 🔄 FASE 2: Redirección (Gateway → Auth → 42)

---

**[PASO 3]** 📍 **Ubicación:** `Gateway :: proxy.route.ts`

- **Método/Función:** `proxyRequest(req, res, baseUrl, basePath)`
- **Input (Argumentos):**
  - `req`: `IncomingMessage` — Request HTTP del navegador
  - `res`: `ServerResponse` — Response para el cliente
  - `baseUrl`: `string` — `http://auth:3000`
  - `basePath`: `string` — `/api/auth`
- **Acción:** Reconstruye la URL destino y reenvía la petición al microservicio Auth.
- **Output (Return):** `void` — Pipe del response del Auth Service.
- **➡ Siguiente paso:** Request llega al Auth Controller.

```typescript
// 📡 CRUCE DE RED: Gateway → Auth Service (HTTP interno)
// Request: GET http://auth:3000/login
```

---

**[PASO 4]** 📍 **Ubicación:** `Auth Service :: main.ts (Bootstrap)`

- **Método/Función:** `ValidationPipe (Middleware Global)`
- **Input (Argumentos):** Request HTTP entrante
- **Acción:** No aplica validación en este endpoint (no hay body ni DTO requerido en `/login`).
- **Output (Return):** Request pasa sin modificar.
- **➡ Siguiente paso:** Routing a AuthController.

---

**[PASO 5]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `login(@Res() res: Response, @Query("state") state?: string)`
- **Input (Argumentos):**
  - `res`: `Response` — Objeto de Express para la respuesta
  - `state`: `string | undefined` — Parámetro opcional para CSRF protection
- **Acción:** Obtiene la URL de autorización de 42 y redirige al usuario.
- **Output (Return):** `void` — Ejecuta `res.redirect(authUrl)`.
- **➡ Siguiente paso:** Llama a `AuthService.getAuthorizationUrl()`.

```typescript
@Get("login")
login(@Res() res: Response, @Query("state") state?: string) {
  const authUrl = this.authService.getAuthorizationUrl(state);
  res.redirect(authUrl);
}
```

---

**[PASO 6]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `getAuthorizationUrl(state?: string): string`
- **Input (Argumentos):**
  - `state`: `string | undefined` — Token CSRF opcional
- **Acción:** Construye la URL de autorización OAuth2 de 42 con los parámetros requeridos.
- **Output (Return):** `string` — URL completa: `https://api.intra.42.fr/oauth/authorize?client_id=...&redirect_uri=...&response_type=code&scope=public`
- **➡ Siguiente paso:** Retorna al Controller que ejecuta redirect.

```typescript
getAuthorizationUrl(state?: string): string {
  const params = new URLSearchParams({
    client_id: authConfig.ft.clientId,
    redirect_uri: authConfig.ft.redirectUri,
    response_type: "code",
    scope: "public",
  });

  if (state) {
    params.set("state", state);
  }

  return `${authConfig.ft.authorizeUrl}?${params.toString()}`;
}
```

---

**[PASO 7]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `res.redirect(authUrl)`
- **Input (Argumentos):** `authUrl`: `string` — URL de 42 OAuth
- **Acción:** Envía respuesta HTTP 302 Found con header `Location`.
- **Output (Return):** HTTP Response con status 302 y header `Location: https://api.intra.42.fr/oauth/authorize?...`
- **➡ Siguiente paso:** Response viaja de vuelta por el Gateway al navegador.

```
📡 CRUCE DE RED: Auth Service → Gateway → Browser
Response: HTTP 302 Found
Location: https://api.intra.42.fr/oauth/authorize?client_id=XXX&redirect_uri=XXX&response_type=code&scope=public
```

---

**[PASO 8]** 📍 **Ubicación:** `Browser :: Navigation Engine`

- **Método/Función:** `HTTP Redirect Handler`
- **Input (Argumentos):** HTTP Response 302 con `Location` header
- **Acción:** El navegador sigue el redirect automáticamente hacia 42.
- **Output (Return):** Nueva petición HTTP GET a `https://api.intra.42.fr/oauth/authorize?...`
- **➡ Siguiente paso:** Usuario ve el formulario de login de 42.

---

**[PASO 9]** 📍 **Ubicación:** `42 API :: OAuth2 Authorization Server`

- **Método/Función:** `Authorization Endpoint`
- **Input (Argumentos):** Query params: `client_id`, `redirect_uri`, `response_type`, `scope`
- **Acción:** Muestra formulario de login (si no hay sesión) y solicita autorización al usuario.
- **Output (Return):** HTML de la página de autorización de 42.
- **➡ Siguiente paso:** Usuario introduce credenciales y autoriza.

---

**[PASO 10]** 📍 **Ubicación:** `42 API :: OAuth2 Authorization Server`

- **Método/Función:** `Authorization Grant`
- **Input (Argumentos):** Credenciales del usuario + autorización
- **Acción:** Valida credenciales, genera código de autorización temporal.
- **Output (Return):** HTTP 302 Redirect a `redirect_uri` con `code` en query params.
- **➡ Siguiente paso:** Navegador redirigido a nuestro callback.

```
📡 CRUCE DE RED: 42 API → Browser
Response: HTTP 302 Found
Location: https://localhost:8443/api/auth/callback?code=ABC123XYZ
```

---

## 🎯 FASE 3: Callback (El Núcleo del Flujo)

---

**[PASO 11]** 📍 **Ubicación:** `Browser :: Navigation Engine`

- **Método/Función:** `HTTP Redirect Handler`
- **Input (Argumentos):** HTTP 302 desde 42 con `Location` header
- **Acción:** Sigue el redirect hacia nuestro backend.
- **Output (Return):** HTTP GET Request a `https://localhost:8443/api/auth/callback?code=ABC123XYZ`
- **➡ Siguiente paso:** Request llega al Gateway.

---

**[PASO 12]** 📍 **Ubicación:** `Gateway :: proxy.route.ts`

- **Método/Función:** `proxyRequest(req, res, baseUrl, basePath)`
- **Input (Argumentos):**
  - `req`: Request con URL `/api/auth/callback?code=ABC123XYZ`
  - `res`: Response object
  - `baseUrl`: `http://auth:3000`
  - `basePath`: `/api/auth`
- **Acción:** Reenvía la petición al Auth Service preservando query params.
- **Output (Return):** Pipe al Auth Service.
- **➡ Siguiente paso:** Request llega al Auth Service.

```
📡 CRUCE DE RED: Gateway → Auth Service
Request: GET http://auth:3000/callback?code=ABC123XYZ
```

---

**[PASO 13]** 📍 **Ubicación:** `Auth Service :: main.ts (Bootstrap)`

- **Método/Función:** `ValidationPipe.transform()`
- **Input (Argumentos):** Query params: `{ code: "ABC123XYZ" }`
- **Acción:** Transforma y valida los query params contra `AuthCallbackDto`.
- **Output (Return):** `AuthCallbackDto` instancia validada o lanza `BadRequestException`.
- **➡ Siguiente paso:** Si válido, continúa al Controller.

```typescript
// ValidationPipe config aplicada globalmente:
new ValidationPipe({
  whitelist: true,           // Elimina propiedades no decoradas
  forbidNonWhitelisted: true, // Lanza error si hay props extras
  transform: true,            // Transforma a tipo del DTO
})
```

---

**[PASO 14]** 📍 **Ubicación:** `Auth Service :: dto/auth-callback.dto.ts`

- **Método/Función:** `class-validator decorators`
- **Input (Argumentos):** Plain object: `{ code: "ABC123XYZ" }`
- **Acción:** Valida que `code` sea string no vacío; `state` es opcional.
- **Output (Return):** `AuthCallbackDto { code: "ABC123XYZ", state?: undefined }`
- **➡ Siguiente paso:** DTO validado pasa al Controller.

```typescript
export class AuthCallbackDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsOptional()
  @IsString()
  state?: string;
}
```

---

**[PASO 15]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback(@Query() query: AuthCallbackDto, @Res() res: Response)`
- **Input (Argumentos):**
  - `query`: `AuthCallbackDto { code: "ABC123XYZ" }`
  - `res`: `Response` — Express response object
- **Acción:** Orquesta el flujo completo de intercambio de código, fetch de usuario, creación/actualización y generación de JWT.
- **Output (Return):** `void` — Ejecuta redirect al frontend con token.
- **➡ Siguiente paso:** Llama a `AuthService.exchangeCodeForToken()`.

```typescript
@Get("callback")
async callback(
  @Query() query: AuthCallbackDto,
  @Res() res: Response,
) {
  try {
    // Secuencia de 6 pasos internos...
```

---

**[PASO 16]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `exchangeCodeForToken(code: string): Promise<FtTokenResponse>`
- **Input (Argumentos):**
  - `code`: `string` — `"ABC123XYZ"` (código de autorización de 42)
- **Acción:** Realiza petición POST a 42 para intercambiar código por access token.
- **Output (Return):** `Promise<FtTokenResponse>` — Objeto con `access_token`, `refresh_token`, `expires_in`, etc.
- **➡ Siguiente paso:** Fetch HTTP a 42 API.

```typescript
async exchangeCodeForToken(code: string): Promise<FtTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: authConfig.ft.clientId,
    client_secret: authConfig.ft.clientSecret,
    code,
    redirect_uri: authConfig.ft.redirectUri,
  });
  // ...
}
```

---

**[PASO 17]** 📍 **Ubicación:** `Auth Service :: auth.service.ts (fetch interno)`

- **Método/Función:** `fetch(authConfig.ft.tokenUrl, options)`
- **Input (Argumentos):**
  - URL: `https://api.intra.42.fr/oauth/token`
  - Options: `{ method: "POST", headers: {...}, body: "grant_type=...&client_id=..." }`
- **Acción:** Petición HTTP POST a 42 para token exchange.
- **Output (Return):** `Promise<Response>` — Response HTTP de 42.
- **➡ Siguiente paso:** Procesar respuesta JSON.

```
📡 CRUCE DE RED: Auth Service → 42 API (HTTPS externo)
Request: POST https://api.intra.42.fr/oauth/token
Content-Type: application/x-www-form-urlencoded
Body: grant_type=authorization_code&client_id=XXX&client_secret=XXX&code=ABC123XYZ&redirect_uri=XXX
```

---

**[PASO 18]** 📍 **Ubicación:** `42 API :: OAuth2 Token Endpoint`

- **Método/Función:** `Token Exchange`
- **Input (Argumentos):** Form data: `grant_type`, `client_id`, `client_secret`, `code`, `redirect_uri`
- **Acción:** Valida código, genera access_token y refresh_token.
- **Output (Return):** JSON Response: `FtTokenResponse`
- **➡ Siguiente paso:** Response vuelve al Auth Service.

```json
// Response de 42:
{
  "access_token": "ft_token_xxxxxxxx",
  "token_type": "bearer",
  "expires_in": 7200,
  "refresh_token": "ft_refresh_xxxxxxxx",
  "scope": "public",
  "created_at": 1706745600
}
```

---

**[PASO 19]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `response.json() as Promise<FtTokenResponse>`
- **Input (Argumentos):** HTTP Response body
- **Acción:** Parsea el JSON de la respuesta de 42.
- **Output (Return):** `FtTokenResponse` objeto tipado.
- **➡ Siguiente paso:** Retorna al Controller → siguiente llamada `fetchUserFromFt()`.

```typescript
interface FtTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  created_at: number;
}
```

---

**[PASO 20]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback()` — Línea interna 2
- **Input (Argumentos):** `tokenData: FtTokenResponse`
- **Acción:** Almacena el token y llama al siguiente servicio.
- **Output (Return):** Control flow interno.
- **➡ Siguiente paso:** Llama a `AuthService.fetchUserFromFt()`.

```typescript
// 2. Obtener datos del usuario de 42
const ftUserRaw = await this.authService.fetchUserFromFt(tokenData.access_token);
```

---

**[PASO 21]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse>`
- **Input (Argumentos):**
  - `accessToken`: `string` — `"ft_token_xxxxxxxx"`
- **Acción:** Realiza petición GET a 42 API para obtener datos del usuario.
- **Output (Return):** `Promise<FtApiUserResponse>` — Datos crudos del usuario de 42.
- **➡ Siguiente paso:** Fetch HTTP a 42 API.

```typescript
async fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse> {
  const response = await fetch(authConfig.ft.userInfoUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  // ...
}
```

---

**[PASO 22]** 📍 **Ubicación:** `Auth Service :: auth.service.ts (fetch interno)`

- **Método/Función:** `fetch(authConfig.ft.userInfoUrl, options)`
- **Input (Argumentos):**
  - URL: `https://api.intra.42.fr/v2/me`
  - Options: `{ headers: { Authorization: "Bearer ft_token_xxx" } }`
- **Acción:** Petición HTTP GET autenticada a 42.
- **Output (Return):** `Promise<Response>` — Response HTTP con datos del usuario.
- **➡ Siguiente paso:** Procesar respuesta JSON.

```
📡 CRUCE DE RED: Auth Service → 42 API (HTTPS externo)
Request: GET https://api.intra.42.fr/v2/me
Authorization: Bearer ft_token_xxxxxxxx
```

---

**[PASO 23]** 📍 **Ubicación:** `42 API :: User Info Endpoint`

- **Método/Función:** `/v2/me`
- **Input (Argumentos):** Bearer token en header
- **Acción:** Valida token y retorna datos del usuario autenticado.
- **Output (Return):** JSON Response: `FtApiUserResponse` (objeto extenso con datos de 42).
- **➡ Siguiente paso:** Response vuelve al Auth Service.

```json
// Response de 42 (campos relevantes):
{
  "id": 12345,
  "email": "jdoe@student.42.fr",
  "login": "jdoe",
  "first_name": "John",
  "last_name": "Doe",
  "usual_full_name": "John Doe",
  "displayname": "John Doe",
  "image": {
    "link": "https://cdn.intra.42.fr/users/jdoe.jpg",
    "versions": { "medium": "...", "small": "..." }
  },
  "staff?": false,
  "correction_point": 15,
  "wallet": 1250,
  "cursus_users": [{ "cursus_id": 21, "level": 8.42, ... }],
  // ...más campos
}
```

---

**[PASO 24]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `response.json() as Promise<FtApiUserResponse>`
- **Input (Argumentos):** HTTP Response body
- **Acción:** Parsea el JSON de la respuesta de 42.
- **Output (Return):** `FtApiUserResponse` objeto tipado con todos los campos de 42.
- **➡ Siguiente paso:** Retorna al Controller → siguiente llamada `transformFtUser()`.

---

**[PASO 25]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback()` — Línea interna 3
- **Input (Argumentos):** `ftUserRaw: FtApiUserResponse`
- **Acción:** Almacena datos crudos y llama a transformación.
- **Output (Return):** Control flow interno.
- **➡ Siguiente paso:** Llama a `AuthService.transformFtUser()`.

```typescript
// 3. Transformar datos a nuestro formato
const ftUserData = this.authService.transformFtUser(ftUserRaw);
```

---

**[PASO 26]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `transformFtUser(raw: FtApiUserResponse): FtUserData`
- **Input (Argumentos):**
  - `raw`: `FtApiUserResponse` — Datos crudos completos de 42 API
- **Acción:** Extrae y transforma los campos relevantes al formato interno `FtUserData`.
- **Output (Return):** `FtUserData` — Objeto simplificado con datos del usuario.
- **➡ Siguiente paso:** Retorna al Controller → siguiente llamada `findOrCreateUser()`.

```typescript
transformFtUser(raw: FtApiUserResponse): FtUserData {
  // Encontrar el cursus principal (42cursus, id: 21)
  const mainCursus = raw.cursus_users.find((c) => c.cursus_id === 21);
  const cursusLevel = mainCursus?.level ?? 0;

  return {
    id: raw.id,
    login: raw.login,
    email: raw.email,
    firstName: raw.first_name,
    lastName: raw.last_name,
    displayName: raw.usual_full_name ?? raw.displayname,
    imageUrl: raw.image?.versions?.medium ?? raw.image?.link ?? null,
    poolYear: raw.pool_year,
    poolMonth: raw.pool_month,
    wallet: raw.wallet,
    correctionPoints: raw.correction_point,
    cursusLevel,
    isStaff: raw["staff?"],
  };
}
```

**Output ejemplo:**
```typescript
{
  id: 12345,
  login: "jdoe",
  email: "jdoe@student.42.fr",
  firstName: "John",
  lastName: "Doe",
  displayName: "John Doe",
  imageUrl: "https://cdn.intra.42.fr/users/medium_jdoe.jpg",
  poolYear: "2023",
  poolMonth: "july",
  wallet: 1250,
  correctionPoints: 15,
  cursusLevel: 8.42,
  isStaff: false
}
```

---

**[PASO 27]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback()` — Línea interna 4
- **Input (Argumentos):** `ftUserData: FtUserData`
- **Acción:** Almacena datos transformados y llama a creación de usuario.
- **Output (Return):** Control flow interno.
- **➡ Siguiente paso:** Llama a `AuthService.findOrCreateUser()`.

```typescript
// 4. Crear o actualizar usuario en nuestra BD
const user = await this.authService.findOrCreateUser(ftUserData);
```

---

**[PASO 28]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `findOrCreateUser(ftData: FtUserData): Promise<User>`
- **Input (Argumentos):**
  - `ftData`: `FtUserData` — Datos transformados del usuario de 42
- **Acción:** Busca o crea usuario en la base de datos (actualmente mock en memoria).
- **Output (Return):** `Promise<User>` — Usuario completo del sistema.
- **➡ Siguiente paso:** Llama internamente a `calculateInitialRpgStats()`.

```typescript
async findOrCreateUser(ftData: FtUserData): Promise<User> {
  const now = new Date();
  const rpgStats = this.calculateInitialRpgStats(ftData);
  // ...
}
```

---

**[PASO 29]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `calculateInitialRpgStats(ftData: FtUserData): RpgStats` *(método privado)*
- **Input (Argumentos):**
  - `ftData`: `FtUserData` — Datos de 42 para derivar stats
- **Acción:** Calcula stats del RPG basados en datos de 42 (correctionPoints → strength, cursusLevel → intelligence, wallet → charisma).
- **Output (Return):** `RpgStats` — Stats iniciales del RPG.
- **➡ Siguiente paso:** Retorna a `findOrCreateUser()`.

```typescript
calculateInitialRpgStats(ftData: FtUserData): RpgStats {
  const baseStrength = Math.min(20, Math.floor(ftData.correctionPoints / 5) + 5);
  const baseIntelligence = Math.min(20, Math.floor(ftData.cursusLevel * 1.5) + 5);
  const baseCharisma = Math.min(20, Math.floor(ftData.wallet / 100) + 5);
  const baseLuck = Math.floor(Math.random() * 10) + 5;

  return {
    strength: baseStrength,      // ej: 8
    intelligence: baseIntelligence, // ej: 17
    charisma: baseCharisma,      // ej: 17
    luck: baseLuck,              // ej: 9
    experience: 0,
    level: 1,
  };
}
```

---

**[PASO 30]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `findOrCreateUser()` — Continuación (creación de User)
- **Input (Argumentos):** `ftData`, `rpgStats` calculados
- **Acción:** Construye el objeto `User` completo con UUID y timestamps.
- **Output (Return):** `User` — Usuario del sistema listo para JWT.
- **➡ Siguiente paso:** Retorna al Controller → siguiente llamada `generateJwt()`.

```typescript
const user: User = {
  id: crypto.randomUUID(),          // "550e8400-e29b-41d4-a716-446655440000"
  ftId: ftData.id,                  // 12345
  login: ftData.login,              // "jdoe"
  email: ftData.email,
  displayName: ftData.displayName,
  imageUrl: ftData.imageUrl,
  role: ftData.isStaff ? UserRole.ADMIN : UserRole.PLAYER,
  rpgStats,
  ftData,
  createdAt: now,
  updatedAt: now,
  lastLoginAt: now,
};
```

---

**[PASO 31]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback()` — Línea interna 5
- **Input (Argumentos):** `user: User`
- **Acción:** Almacena el usuario y llama a generación de JWT.
- **Output (Return):** Control flow interno.
- **➡ Siguiente paso:** Llama a `AuthService.generateJwt()`.

```typescript
// 5. Generar JWT interno
const accessToken = this.authService.generateJwt(user);
```

---

**[PASO 32]** 📍 **Ubicación:** `Auth Service :: auth.service.ts`

- **Método/Función:** `generateJwt(user: User): string`
- **Input (Argumentos):**
  - `user`: `User` — Usuario completo del sistema
- **Acción:** Construye el payload JWT y firma con JwtService.
- **Output (Return):** `string` — JWT firmado (ej: `eyJhbGciOiJIUzI1NiIs...`).
- **➡ Siguiente paso:** Llama a `JwtService.sign()`.

```typescript
generateJwt(user: User): string {
  const payload: JwtPayload = {
    sub: user.id,
    login: user.login,
    role: user.role,
    displayName: user.displayName,
    imageUrl: user.imageUrl,
    rpgStats: user.rpgStats,
    ftData: user.ftData,
  };

  return this.jwtService.sign(payload);
}
```

---

**[PASO 33]** 📍 **Ubicación:** `Auth Service :: JwtService (@nestjs/jwt)`

- **Método/Función:** `jwtService.sign(payload: JwtPayload): string`
- **Input (Argumentos):**
  - `payload`: `JwtPayload` — Datos a incluir en el token
  - `secret`: `string` — Desde config (`authConfig.jwt.secret`)
  - `options`: `{ expiresIn: "7d" }`
- **Acción:** Firma el payload con el algoritmo HS256 y genera el JWT.
- **Output (Return):** `string` — JWT completo (`header.payload.signature`).
- **➡ Siguiente paso:** Retorna a `generateJwt()` → Controller.

```
JWT generado (estructura):
Header:  { "alg": "HS256", "typ": "JWT" }
Payload: { "sub": "uuid", "login": "jdoe", "role": "PLAYER", ..., "iat": 1706745600, "exp": 1707350400 }
Signature: HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)
```

---

**[PASO 34]** 📍 **Ubicación:** `Auth Service :: auth.controller.ts`

- **Método/Función:** `callback()` — Línea interna 6 (Final)
- **Input (Argumentos):** `accessToken: string`
- **Acción:** Construye URL de redirección con el token y ejecuta redirect.
- **Output (Return):** `void` — Ejecuta `res.redirect()`.
- **➡ Siguiente paso:** Response HTTP 302 enviado.

```typescript
// 6. Redirigir al frontend con el token
const redirectUrl = new URL("/auth/success", authConfig.frontendUrl);
redirectUrl.searchParams.set("token", accessToken);

res.redirect(redirectUrl.toString());
// Redirect a: https://localhost:8443/auth/success?token=eyJhbGciOiJIUzI1NiIs...
```

---

## ✅ FASE 4: Resolución (Response → Token Storage)

---

**[PASO 35]** 📍 **Ubicación:** `Auth Service → Gateway → Browser`

- **Método/Función:** HTTP Response Chain
- **Input (Argumentos):** Redirect response del Auth Controller
- **Acción:** Response 302 viaja por Gateway hacia el navegador.
- **Output (Return):** HTTP 302 Found con `Location` header.
- **➡ Siguiente paso:** Navegador procesa redirect.

```
📡 CRUCE DE RED: Auth Service → Gateway → Browser
Response: HTTP 302 Found
Location: https://localhost:8443/auth/success?token=eyJhbGciOiJIUzI1NiIs...
```

---

**[PASO 36]** 📍 **Ubicación:** `Browser :: Navigation Engine`

- **Método/Función:** `HTTP Redirect Handler`
- **Input (Argumentos):** HTTP 302 con `Location` header
- **Acción:** Sigue el redirect hacia la ruta del frontend.
- **Output (Return):** HTTP GET Request a `/auth/success?token=...`
- **➡ Siguiente paso:** React Router carga el componente.

---

**[PASO 37]** 📍 **Ubicación:** `Frontend :: React Router`

- **Método/Función:** `Route Matching`
- **Input (Argumentos):** URL: `/auth/success?token=eyJhbGci...`
- **Acción:** Matchea la ruta con el componente `AuthSuccess`.
- **Output (Return):** Renderiza `<AuthSuccess />`.
- **➡ Siguiente paso:** useEffect del componente se ejecuta.

---

**[PASO 38]** 📍 **Ubicación:** `Frontend :: AuthSuccess.tsx`

- **Método/Función:** `useEffect(() => { ... }, [searchParams, navigate])`
- **Input (Argumentos):** Hook dependencies: `searchParams`, `navigate`
- **Acción:** Extrae el token de los query params y lo procesa.
- **Output (Return):** `void` — Side effect.
- **➡ Siguiente paso:** Extrae token con `useSearchParams`.

```typescript
useEffect(() => {
  const token = searchParams.get("token");
  
  if (token) {
    // Guardar token en localStorage
    localStorage.setItem("access_token", token);
    
    // Redirigir al home
    navigate("/home");
  } else {
    navigate("/auth/error?error=no_token");
  }
}, [searchParams, navigate]);
```

---

**[PASO 39]** 📍 **Ubicación:** `Frontend :: AuthSuccess.tsx`

- **Método/Función:** `searchParams.get("token")`
- **Input (Argumentos):** Key: `"token"`
- **Acción:** Extrae el valor del query param `token`.
- **Output (Return):** `string | null` — El JWT o null si no existe.
- **➡ Siguiente paso:** Almacenar en localStorage.

---

**[PASO 40]** 📍 **Ubicación:** `Browser :: localStorage API`

- **Método/Función:** `localStorage.setItem("access_token", token)`
- **Input (Argumentos):**
  - Key: `"access_token"`
  - Value: `"eyJhbGciOiJIUzI1NiIs..."` (JWT completo)
- **Acción:** Almacena el token en el localStorage del navegador.
- **Output (Return):** `void`
- **➡ Siguiente paso:** Navegación al Home.

```
📦 TOKEN ALMACENADO EN LOCALSTORAGE
Key: "access_token"
Value: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJsb2dpbiI6Impkb2UiLC..."
```

---

**[PASO 41]** 📍 **Ubicación:** `Frontend :: AuthSuccess.tsx`

- **Método/Función:** `navigate("/home")`
- **Input (Argumentos):** Path: `"/home"`
- **Acción:** Navega al usuario a la página principal de la aplicación.
- **Output (Return):** `void` — Cambia la ruta de React Router.
- **➡ Siguiente paso:** Usuario autenticado ve la aplicación.

---

**[PASO 42]** 📍 **Ubicación:** `Frontend :: Home.tsx (y subsecuentes)`

- **Método/Función:** Cualquier petición autenticada usando `getAuthHeaders()`
- **Input (Argumentos):** Ninguno
- **Acción:** Lee el token de localStorage y lo incluye en el header Authorization.
- **Output (Return):** `HeadersInit` — `{ Authorization: "Bearer eyJhbGci..." }`
- **➡ Siguiente paso:** Peticiones autenticadas al backend.

```typescript
// lib/auth.ts
export function getAuthHeaders(): HeadersInit {
  const token = getToken(); // lee de localStorage
  return token ? { Authorization: `Bearer ${token}` } : {};
}
```

---

## 🔒 FLUJO EXTRA: Validación de Token en Rutas Protegidas

Cuando el usuario accede a rutas protegidas (ej: `/api/auth/me`):

---

**[EXTRA-1]** 📍 **Ubicación:** `Auth Service :: jwt-auth.guard.ts`

- **Método/Función:** `canActivate(context: ExecutionContext)`
- **Input (Argumentos):** `context`: ExecutionContext de NestJS
- **Acción:** Delega la validación al parent `AuthGuard("jwt")`.
- **Output (Return):** `boolean | Promise<boolean>` — true si autorizado.
- **➡ Siguiente paso:** Passport extrae y verifica el token.

```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
  // ...
}
```

---

**[EXTRA-2]** 📍 **Ubicación:** `Auth Service :: jwt.strategy.ts`

- **Método/Función:** `ExtractJwt.fromAuthHeaderAsBearerToken()`
- **Input (Argumentos):** Request HTTP
- **Acción:** Extrae el token del header `Authorization: Bearer <token>`.
- **Output (Return):** `string | null` — Token extraído.
- **➡ Siguiente paso:** Verificar firma del JWT.

---

**[EXTRA-3]** 📍 **Ubicación:** `Auth Service :: jwt.strategy.ts (Passport)`

- **Método/Función:** `JWT Verification (interno de passport-jwt)`
- **Input (Argumentos):** Token string, secret key
- **Acción:** Verifica firma y expiración del JWT.
- **Output (Return):** `JwtPayload` decodificado o error.
- **➡ Siguiente paso:** Llama a `JwtStrategy.validate()`.

---

**[EXTRA-4]** 📍 **Ubicación:** `Auth Service :: jwt.strategy.ts`

- **Método/Función:** `validate(payload: JwtPayload)`
- **Input (Argumentos):** `payload`: `JwtPayload` — Datos decodificados del JWT
- **Acción:** Valida que el payload tenga los campos requeridos y reconstruye el usuario.
- **Output (Return):** `User` parcial — Se adjunta a `req.user`.
- **➡ Siguiente paso:** Continúa al Controller con usuario en request.

```typescript
async validate(payload: JwtPayload) {
  if (!payload.sub || !payload.login) {
    throw new UnauthorizedException("Invalid token payload");
  }

  return {
    id: payload.sub,
    login: payload.login,
    role: payload.role,
    displayName: payload.displayName,
    imageUrl: payload.imageUrl,
    rpgStats: payload.rpgStats,
    ftData: payload.ftData,
  };
}
```

---

**[EXTRA-5]** 📍 **Ubicación:** `Auth Service :: jwt-auth.guard.ts`

- **Método/Función:** `handleRequest(err, user, info)`
- **Input (Argumentos):** 
  - `err`: Error si hubo problema
  - `user`: Usuario validado o null
  - `info`: Información adicional (ej: TokenExpiredError)
- **Acción:** Procesa el resultado de la validación y lanza excepciones apropiadas.
- **Output (Return):** `User` — Si todo OK, o lanza `UnauthorizedException`.
- **➡ Siguiente paso:** Controller recibe el request con `req.user` poblado.

```typescript
handleRequest(err: any, user: any, info: any) {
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
  
  return user;
}
```

---

## 📋 Resumen de Cruces de Red

| # | Origen | Destino | Protocolo | Endpoint |
|---|--------|---------|-----------|----------|
| 1 | Browser | Gateway | HTTPS | `GET /api/auth/login` |
| 2 | Gateway | Auth Service | HTTP | `GET /login` |
| 3 | Auth Service | Browser | HTTPS | `302 → 42 OAuth` |
| 4 | Browser | 42 API | HTTPS | `GET /oauth/authorize` |
| 5 | 42 API | Browser | HTTPS | `302 → /api/auth/callback` |
| 6 | Browser | Gateway | HTTPS | `GET /api/auth/callback?code=...` |
| 7 | Gateway | Auth Service | HTTP | `GET /callback?code=...` |
| 8 | Auth Service | 42 API | HTTPS | `POST /oauth/token` |
| 9 | Auth Service | 42 API | HTTPS | `GET /v2/me` |
| 10 | Auth Service | Browser | HTTPS | `302 → /auth/success?token=...` |

---

## 📁 Archivos Involucrados

### Frontend
- `frontend/src/components/LoginButton/LoginButton.tsx`
- `frontend/src/pages/auth/AuthSuccess.tsx`
- `frontend/src/lib/auth.ts`

### Gateway
- `backend/gateway/src/routes/proxy.route.ts`

### Auth Service
- `backend/services/auth/src/main.ts`
- `backend/services/auth/src/auth.module.ts`
- `backend/services/auth/src/auth.controller.ts`
- `backend/services/auth/src/auth.service.ts`
- `backend/services/auth/src/config/auth.config.ts`
- `backend/services/auth/src/dto/auth-callback.dto.ts`
- `backend/services/auth/src/guards/jwt-auth.guard.ts`
- `backend/services/auth/src/strategies/jwt.strategy.ts`
- `backend/services/auth/src/interfaces/ft-user.interface.ts`
- `backend/services/auth/src/interfaces/jwt-payload.interface.ts`

### Shared
- `shared/types.ts`

---

*Documento generado para el proyecto Transcendance - Febrero 2026*

# El Flujo de una Petición de Login

---

## Tabla de Contenidos

1. [Introducción: ¿Por qué es tan complicado?](#introducción-por-qué-es-tan-complicado)
2. [Los Componentes del Proceso](#1-los-componentes-del-proceso)
3. [El Flujo Paso a Paso](#2-el-flujo-paso-a-paso)
   - [Acto 1: El Click del Usuario](#acto-1-el-click-del-usuario)
   - [Acto 2: El Regreso (Callback)](#acto-2-el-regreso-callback)
   - [Acto 3: El Intercambio Secreto](#acto-3-el-intercambio-secreto-server-to-server)
   - [Acto 4: Conversión de Datos](#acto-4-conversión-de-datos-rpg)
   - [Acto 5: El Pasaporte Final (JWT)](#acto-5-el-pasaporte-final-jwt)
4. [Seguridad: Los Guardianes](#3-seguridad-los-guardianes)
5. [Resumen Visual](#resumen-visual-del-flujo-completo)

---

### OAuth2

OAuth2 es un **protocolo de autorización** que funciona así:

1. Tú (el usuario) quieres entrar a nuestra app
2. Nosotros te mandamos a la página OFICIAL de 42
3. Tú le dices a 42: "Sí, confío en esta app, déjales ver mis datos"
4. 42 nos da un "pase temporal" para acceder SOLO a lo que autorizaste
5. **Nunca vemos tu contraseña**

Es como cuando en un hotel te dan una tarjeta de habitación. El hotel (42) te identifica, y te da una tarjeta (token) que solo abre ciertas puertas (tus datos públicos), no la caja fuerte del hotel.

---

## 1. Los Componentes del Proceso

Antes de ver la historia, conozcamos a los personajes. Cada archivo en nuestro código tiene un **rol específico**:

### Los Archivos

```
backend/services/auth/src/
├── auth.controller.ts      → 🚪 El Recepcionista
├── auth.service.ts         → 🧠 El Cerebro
├── dto/
│   └── auth-callback.dto.ts → 📋 El Formulario Oficial
├── guards/
│   └── jwt-auth.guard.ts   → 💂 El Guardia de Seguridad
├── strategies/
│   └── jwt.strategy.ts     → 🔍 El Detective de Identidad
├── interfaces/
│   ├── ft-user.interface.ts → 📜 El Contrato con 42
│   └── jwt-payload.interface.ts → 🎫 El Contenido del Pasaporte
└── config/
    └── auth.config.ts      → ⚙️ Los Ajustes Secretos
```

### 🚪 El Controller (Recepcionista)

**Archivo**: `auth.controller.ts`

**¿Qué es?** Es el punto de entrada. Cuando llega una petición HTTP, el Controller es quien la recibe.

**Analogía**: Imagina el recepcionista de un hotel. Cuando llegas, él:
- Te saluda (recibe la petición)
- Te pregunta qué necesitas (lee los parámetros)
- Llama al departamento correcto (delega al servicio)
- Te da la respuesta (envía la respuesta HTTP)

**¿Por qué NO ponemos la lógica aquí?**

```typescript
// ❌ MAL: Lógica de negocio en el Controller
@Get("login")
login(@Res() res: Response) {
  // Aquí NO deberías tener 50 líneas calculando tokens,
  // llamando a APIs externas, guardando en base de datos...
}

// ✅ BIEN: Controller delega al Service
@Get("login")
login(@Res() res: Response) {
  const authUrl = this.authService.getAuthorizationUrl();
  res.redirect(authUrl);
}
```

**Razones para separar:**
1. **Testing**: Es más fácil testear lógica aislada en el Service
2. **Reutilización**: Varios endpoints pueden usar el mismo Service
3. **Mantenimiento**: Si cambia la lógica, solo tocas el Service
4. **Single Responsibility**: Cada clase hace UNA cosa bien

---

### 🧠 El Service (El Cerebro)

**Archivo**: `auth.service.ts`

**¿Qué es?** Contiene toda la **lógica de negocio**. Aquí vive la inteligencia de la aplicación.

**Analogía**: Es como el chef en la cocina del hotel. El recepcionista no cocina; le dice al chef qué necesita el huésped, y el chef prepara el plato.

**En nuestro caso, el AuthService:**
- Construye la URL para ir a 42
- Intercambia códigos por tokens (habla con la API de 42)
- Transforma datos de 42 a datos de nuestro juego ❌❌❌
- Genera los JWT (pasaportes digitales)

---

### 📋 El DTO (El Formulario Oficial)

**Archivo**: `auth-callback.dto.ts`

**¿Qué es DTO?** Data Transfer Object. Es una clase que define EXACTAMENTE qué datos esperamos recibir.

```typescript
import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class AuthCallbackDto {
  @IsString()
  @IsNotEmpty()
  code!: string;      // Obligatorio, debe ser string no vacío

  @IsOptional()
  @IsString()
  state?: string;     // Opcional
}
```

**¿Por qué si no uso DTOs mi app es insegura?**

Sin DTO, cualquiera podría mandarte cualquier cosa:

```typescript
// ❌ SIN DTO - Peligroso
@Get("callback")
async callback(@Query() query: any) {
  // query podría ser: { code: 123 } (número, no string)
  // query podría ser: { code: "<script>alert('hacked')</script>" }
  // query podría ser: { code: null, hackField: "malicious" }
  
  // Tu código explota o es vulnerable
  const token = await this.exchangeCode(query.code);
}

// ✅ CON DTO - Seguro
@Get("callback")
async callback(@Query() query: AuthCallbackDto) {
  // NestJS automáticamente:
  // 1. Valida que 'code' existe y es string no vacío
  // 2. Elimina campos no declarados (hackField desaparece)
  // 3. Si la validación falla, devuelve 400 Bad Request
  
  const token = await this.exchangeCode(query.code); // Seguro
}
```

**Los decoradores de `class-validator` son tu armadura:**
- `@IsString()` → Debe ser texto
- `@IsNotEmpty()` → No puede estar vacío
- `@IsOptional()` → Puede no venir
- `@IsEmail()` → Debe ser email válido
- `@MinLength(8)` → Mínimo 8 caracteres

---

### 📜 Las Interfaces (El Contrato)

**Archivos**: `ft-user.interface.ts`, `jwt-payload.interface.ts`

**¿Qué es una Interface?** Es un "contrato" que define la forma de los datos. No tiene lógica, solo dice "estos datos DEBEN tener esta estructura".

```typescript
// Esto es un CONTRATO: "Todo FtTokenResponse debe tener estos campos"
export interface FtTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  created_at: number;
}
```

**¿Para qué sirve?**

1. **Autocompletado**: Tu IDE sabe qué campos existen
2. **Errores en tiempo de compilación**: Si escribes `response.acces_token` (sin la 's'), TypeScript te avisa ANTES de ejecutar
3. **Documentación viva**: Cualquiera que lea la interface sabe qué datos hay
4. **Refactoring seguro**: Si cambias la interface, TypeScript te dice TODOS los lugares que debes actualizar

**Interface vs DTO: ¿Cuál uso?**

| Concepto | Interface | DTO (Class) |
|----------|-----------|-------------|
| Para | Datos internos, respuestas de APIs | Datos que RECIBIMOS de usuarios |
| Validación en runtime | ❌ No | ✅ Sí (con class-validator) |
| Existe en JavaScript | ❌ No (solo TypeScript) | ✅ Sí |
| Uso típico | Tipar variables, retornos | Validar @Body(), @Query() |

---

### 💂 El Guard (El Guardia de Seguridad)

**Archivo**: `jwt-auth.guard.ts`

**¿Qué es?** Un Guard decide si una petición puede CONTINUAR o debe ser BLOQUEADA.

**Analogía**: Es el guardia de seguridad en la entrada del club VIP. Antes de que entres, te revisa. Si no tienes la pulsera correcta (token válido), no pasas.

```typescript
// Así se usa (en auth.controller.ts):
@Get("me")
@UseGuards(JwtAuthGuard)  // 👈 "Guardia, revisa a esta persona antes de dejarla pasar"
async getMe(@Req() req: Request) {
  // Si llegas aquí, el Guard ya verificó que tienes token válido
}
```

---

### 🔍 La Strategy (El Detective de Identidad)

**Archivo**: `jwt.strategy.ts`

**¿Qué es?** Define CÓMO verificar la identidad. El Guard dice "hay que verificar", la Strategy dice "así es como lo hago".

**Analogía**: El Guard es el que pide tu ID en la puerta. La Strategy es el protocolo que sigue para verificar que el ID es real (revisar hologramas, comparar foto, etc.).

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // ¿De dónde saco el token? Del header "Authorization: Bearer xxx"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // ¿Acepto tokens expirados? NO
      ignoreExpiration: false,
      
      // ¿Con qué clave verifico la firma? Con nuestro secreto
      secretOrKey: authConfig.jwt.secret,
    });
  }

  // Si el token es válido, ¿qué datos extraigo?
  async validate(payload: JwtPayload) {
    return {
      id: payload.sub,
      login: payload.login,
      role: payload.role,
    };
  }
}
```

---

## 2. El Flujo Paso a Paso

## Acto 1: El Click del Usuario

### El Usuario Quiere Entrar (hace click en Login with 42)

### Paso 1.1: El Frontend Inicia la Redirección

**¿Qué hace el Frontend?**

El Frontend **NO** manda datos de usuario. Simplemente redirige el navegador a nuestro backend:

```javascript
// En el Frontend (React)
const handleLogin = () => {
  // No es fetch, no es POST, es una REDIRECCIÓN del navegador
  window.location.href = "https://localhost:8443/api/auth/login";
};
```

**📦 ¿Qué viaja en esta petición?**

```
Método: GET
URL: https://localhost:8443/api/auth/login
Headers: (los normales del navegador)
Body: ❌ VACÍO (GET no tiene body)
Query Params: ❌ Ninguno (opcionalmente podría llevar ?state=xxx)
```

### Paso 1.2: El Proxy Nginx Enruta al Gateway

**¿Qué es el Proxy?**

Nginx es como la recepción principal del edificio. Ve que la URL empieza con `/api/` y sabe: "Esto va para el backend".

**Archivo**: `nginx.conf`
```nginx
location /api/ {
    proxy_pass http://gateway:3000;  # Redirige al Gateway
}
```

### Paso 1.3: El Gateway Enruta al Auth Service

**¿Qué es el Gateway?**

El Gateway es el "distribuidor" de peticiones. Es como el operador telefónico que conecta tu llamada con el departamento correcto.

**Archivo**: `registry.ts`
```typescript
{
  key: "auth",
  basePath: "/api/auth",                    // Si la URL empieza con esto...
  target: "http://auth:3000",               // ...mándala a este servicio
}
```

**¿Por qué tener un Gateway?**

1. **Punto único de entrada**: Solo el Gateway está expuesto al mundo
2. **Enrutamiento inteligente**: `/api/auth` → Auth Service, `/api/game` → Game Service
3. **Seguridad centralizada**: Puedes poner rate-limiting, logging, etc. en un solo lugar
4. **Los servicios no se conocen entre sí**: Auth no sabe dónde vive Game, solo sabe hablar con el Gateway

### Paso 1.4: El Auth Controller Recibe la Petición

**Archivo**: `auth.controller.ts`

```typescript
@Get("login")
login(@Res() res: Response, @Query("state") state?: string) {
  // 1. Pedimos al Service que construya la URL de 42
  const authUrl = this.authService.getAuthorizationUrl(state);
  
  // 2. Mandamos una REDIRECCIÓN al navegador
  res.redirect(authUrl);
}
```

**Decoradores explicados:**
- `@Get("login")` → Este método maneja peticiones GET a `/login`
- `@Res() res` → Dame acceso al objeto Response de Express
- `@Query("state")` → Si viene `?state=algo`, ponlo en esta variable

### Paso 1.5: El Auth Service Construye la URL de 42

**Archivo**: `auth.service.ts`

```typescript
getAuthorizationUrl(state?: string): string {
  const params = new URLSearchParams({
    client_id: authConfig.ft.clientId,           // "Soy la app ft_transcendence"
    redirect_uri: authConfig.ft.redirectUri,      // "Cuando termines, manda al usuario aquí"
    response_type: "code",                        // "Quiero un código de autorización"
    scope: "public",                              // "Solo necesito datos públicos"
  });

  if (state) {
    params.set("state", state);  // Valor anti-CSRF (seguridad extra)
  }

  return `https://api.intra.42.fr/oauth/authorize?${params.toString()}`;
}
```

**La URL generada se ve así:**
```
https://api.intra.42.fr/oauth/authorize
  ?client_id=u-s4t2ud-abc123...
  &redirect_uri=https://localhost:8443/api/auth/callback
  &response_type=code
  &scope=public
```

### Paso 1.6: La Respuesta - HTTP 302 Redirect

**📦 ¿Qué devuelve el Auth Service al navegador?**

```http
HTTP/1.1 302 Found
Location: https://api.intra.42.fr/oauth/authorize?client_id=...&redirect_uri=...
```

**¿Qué significa esto?**

El código `302` es especial. Le dice al navegador: "No tengo contenido para ti. Ve a esta otra dirección (Location)".

El navegador automáticamente:
1. Lee el header `Location`
2. Navega a esa URL (la de 42)
3. El usuario ve la página de login de 42

```
┌───────────────────────────────────────────────────────────────────────────┐
│  NAVEGADOR (ahora en api.intra.42.fr)                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                    🔐 42 Intra - Autorización                       │  │
│  │                                                                     │  │
│  │  La aplicación "ft_transcendence" quiere acceder a:                 │  │
│  │    ✓ Tu información pública                                         │  │
│  │                                                                     │  │
│  │                 [Autorizar]     [Cancelar]                          │  │
│  │                                                                     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## Acto 2: El Regreso (Callback)

### 42 Devuelve al Usuario

El usuario hizo click en "Autorizar". Ahora 42 va a mandarlo de vuelta a NOSOTROS, pero con un regalo: un **código de autorización**.

### Paso 2.1: 42 Redirige al Callback

42 genera otra redirección:

```http
HTTP/1.1 302 Found
Location: https://localhost:8443/api/auth/callback?code=abc123xyz789
```

**📦 ¿Qué viaja ahora?**

```
Método: GET
URL: https://localhost:8443/api/auth/callback
Query Params: 
  - code=abc123xyz789     ← ¡EL CÓDIGO MÁGICO!
  - state=xxx             ← (si lo mandamos antes, 42 lo devuelve igual)
Headers: (los normales)
Body: ❌ VACÍO
```

### Paso 2.2: El DTO Valida los Datos

**Archivo**: `auth-callback.dto.ts`

```typescript
export class AuthCallbackDto {
  @IsString()
  @IsNotEmpty()
  code!: string;      // El código que nos da 42

  @IsOptional()
  @IsString()
  state?: string;     // Valor de seguridad (opcional)
}
```

**¿Qué pasa si alguien intenta hackear?**

```
❌ GET /api/auth/callback
   → Error 400: "code must not be empty"

❌ GET /api/auth/callback?code=
   → Error 400: "code must not be empty"

❌ GET /api/auth/callback?code=123&malicious=true
   → El campo "malicious" es IGNORADO silenciosamente

✅ GET /api/auth/callback?code=abc123xyz789
   → Pasa la validación
```

### Paso 2.3: El Controller Recibe el Callback

**Archivo**: `auth.controller.ts`

```typescript
@Get("callback")
async callback(
  @Query() query: AuthCallbackDto,  // NestJS valida automáticamente
  @Res() res: Response,
) {
  try {
    // Los siguientes pasos ocurren aquí...
  } catch (error) {
    // Si algo falla, mandamos al usuario a una página de error
    const errorUrl = new URL("/auth/error", authConfig.frontendUrl);
    errorUrl.searchParams.set("error", "authentication_failed");
    res.redirect(errorUrl.toString());
  }
}
```

**Importante**: En este punto, `query.code` contiene `"abc123xyz789"`. Pero este código **NO ES** un token de acceso. Es solo una "ficha de canjeo".

---

## Acto 3: El Intercambio Secreto (Server-to-Server)

Aquí viene la parte que el usuario NUNCA ve. Nuestro servidor va a hablar DIRECTAMENTE con el servidor de 42, sin pasar por el navegador.

### ¿Por qué este paso existe?

El `code` que recibimos es como un "ticket de reclamo". 42 no nos da el acceso directamente en la URL porque:

1. **La URL se ve en el navegador**: Cualquiera podría copiarla
2. **La URL queda en el historial**: Inseguro
3. **El verdadero token es sensible**: Solo debe viajar server-to-server

### Paso 3.1: Intercambio del Código por Token

**Archivo**: `auth.service.ts`

```typescript
async exchangeCodeForToken(code: string): Promise<FtTokenResponse> {
  // Construimos los datos para enviar a 42
  const body = new URLSearchParams({
    grant_type: "authorization_code",           // "Quiero canjear un código"
    client_id: authConfig.ft.clientId,          // "Soy ft_transcendence"
    client_secret: authConfig.ft.clientSecret,  // "Esta es mi contraseña secreta"
    code,                                        // "Este es el código a canjear"
    redirect_uri: authConfig.ft.redirectUri,    // "El callback original"
  });

  // Hacemos la petición POST a 42
  const response = await fetch("https://api.intra.42.fr/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new UnauthorizedException({
      code: AuthErrorCode.TOKEN_EXCHANGE_FAILED,
      message: "Failed to exchange authorization code for token",
    });
  }

  return response.json();
}
```

**📦 ¿Qué viaja de NUESTRO servidor a 42?**

```
Método: POST
URL: https://api.intra.42.fr/oauth/token
Headers:
  Content-Type: application/x-www-form-urlencoded
Body (form-urlencoded, NO JSON):
  grant_type=authorization_code
  &client_id=u-s4t2ud-abc123...
  &client_secret=s-s4t2ud-SECRET_MUY_SECRETO...  ← ¡Solo el servidor lo tiene!
  &code=abc123xyz789
  &redirect_uri=https://localhost:8443/api/auth/callback
```

**📦 ¿Qué nos responde 42?**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 7200,
  "refresh_token": "def456...",
  "scope": "public",
  "created_at": 1706371200
}
```

**🔐 Seguridad crítica**: El `client_secret` es como la contraseña de nuestra aplicación. Si alguien lo roba, puede hacerse pasar por nosotros. Por eso:
- NUNCA va en el código fuente
- Se guarda en variables de entorno (`.env`)
- El archivo `.env` está en `.gitignore`

### Paso 3.2: Obtener Datos del Usuario de 42

Ahora que tenemos el `access_token` de 42, podemos pedir los datos del usuario:

**Archivo**: `auth.service.ts`

```typescript
async fetchUserFromFt(accessToken: string): Promise<FtApiUserResponse> {
  const response = await fetch("https://api.intra.42.fr/v2/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,  // "Tengo permiso, aquí está mi token"
    },
  });

  if (!response.ok) {
    throw new InternalServerErrorException({
      code: AuthErrorCode.USER_DATA_FETCH_FAILED,
      message: "Failed to fetch user data from 42 API",
    });
  }

  return response.json();
}
```

**📦 ¿Qué viaja?**

```
Método: GET
URL: https://api.intra.42.fr/v2/me
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Body: ❌ VACÍO (es GET)
```

**📦 ¿Qué nos responde 42?**

```json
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
    "versions": {
      "large": "...",
      "medium": "...",
      "small": "...",
      "micro": "..."
    }
  },
  "staff?": false,
  "correction_point": 15,
  "pool_month": "july",
  "pool_year": "2023",
  "wallet": 1250,
  "cursus_users": [
    {
      "cursus_id": 21,
      "level": 4.21,
      "skills": [...]
    }
  ]
}
```

### Paso 3.3: Transformar Datos de 42 a Nuestro Formato

Los datos de 42 vienen con nombres como `first_name`, `correction_point`, `cursus_users`. Nosotros queremos nombres más limpios.

**Archivo**: `auth.service.ts`

```typescript
transformFtUser(raw: FtApiUserResponse): FtUserData {
  // Encontrar el cursus principal (42cursus, id: 21)
  const mainCursus = raw.cursus_users.find((c) => c.cursus_id === 21);
  const cursusLevel = mainCursus?.level ?? 0;

  return {
    id: raw.id,
    login: raw.login,
    email: raw.email,
    firstName: raw.first_name,          // snake_case → camelCase
    lastName: raw.last_name,
    displayName: raw.usual_full_name ?? raw.displayname,
    imageUrl: raw.image?.versions?.medium ?? raw.image?.link ?? null,
    poolYear: raw.pool_year,
    poolMonth: raw.pool_month,
    wallet: raw.wallet,
    correctionPoints: raw.correction_point,
    cursusLevel,                         // Nivel extraído del cursus
    isStaff: raw["staff?"],
  };
}
```

**¿Por qué transformamos?**

1. **Consistencia**: Todo nuestro código usa camelCase
2. **Simplificación**: No necesitamos TODOS los datos de 42
3. **Aislamiento**: Si 42 cambia su API, solo tocamos este método
4. **Tipado fuerte**: Nuestra interface `FtUserData` define exactamente qué campos tenemos

---

## Acto 4: Conversión de Datos (RPG)

Aquí es donde los datos académicos de 42 se convierten en stats de videojuego. Tomar solo como referencia, depende de la lógica del juego

### Paso 4.1: Calcular Stats RPG

**Archivo**: `auth.service.ts`

```typescript
calculateInitialRpgStats(ftData: FtUserData): RpgStats {
  // ═══════════════════════════════════════════════════════════════════════
  //  FÓRMULAS DE CONVERSIÓN: DATOS DE 42 → STATS DE RPG
  // ═══════════════════════════════════════════════════════════════════════
  
  const baseStrength = Math.min(20, Math.floor(ftData.correctionPoints / 5) + 5);
  const baseIntelligence = Math.min(20, Math.floor(ftData.cursusLevel * 1.5) + 5);
  const baseCharisma = Math.min(20, Math.floor(ftData.wallet / 100) + 5);
  const baseLuck = Math.floor(Math.random() * 10) + 5;

  return {
    strength: baseStrength,
    intelligence: baseIntelligence,
    charisma: baseCharisma,
    luck: baseLuck,
    experience: 0,    // Empieza desde cero en el juego
    level: 1,         // Nivel 1 del RPG (no el de 42)
  };
}
```

### Paso 4.2: Crear o Actualizar Usuario

**Archivo**: `auth.service.ts`

```typescript
async findOrCreateUser(ftData: FtUserData): Promise<User> {
  const now = new Date();
  const rpgStats = this.calculateInitialRpgStats(ftData);
  
  const user: User = {
    id: crypto.randomUUID(),                              // UUID único para NUESTRO sistema
    ftId: ftData.id,                                      // ID de 42 (para vincular)
    login: ftData.login,                                  // Login de 42
    email: ftData.email,
    displayName: ftData.displayName,
    imageUrl: ftData.imageUrl,
    role: ftData.isStaff ? UserRole.ADMIN : UserRole.PLAYER,  // Staff de 42 → Admin
    rpgStats,                                             // ¡Los stats calculados!
    ftData,                                               // Guardamos snapshot de 42
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };

  // TODO: Cuando el Users Service esté listo:
  // const existingUser = await this.usersClient.findByFtId(ftData.id);
  // if (existingUser) {
  //   return this.usersClient.updateLastLogin(existingUser.id, ftData);
  // }
  // return this.usersClient.create(user);

  console.log(`[auth] User authenticated: ${user.login} (${user.id})`);
  return user;
}
```

### Ejemplo de Usuario Creado

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "ftId": 12345,
  "login": "jdoe",
  "email": "jdoe@student.42.fr",
  "displayName": "John Doe",
  "imageUrl": "https://cdn.intra.42.fr/users/medium_jdoe.jpg",
  "role": "PLAYER",
  "rpgStats": {
    "strength": 8,
    "intelligence": 11,
    "charisma": 17,
    "luck": 9,
    "experience": 0,
    "level": 1
  },
  "ftData": { ... },
  "createdAt": "2026-01-27T12:00:00.000Z",
  "updatedAt": "2026-01-27T12:00:00.000Z",
  "lastLoginAt": "2026-01-27T12:00:00.000Z"
}
```

---

## Acto 5: El Pasaporte Final (JWT)

### ¿Qué es un JWT?

**JWT** = JSON Web Token. Es un "pasaporte digital" que el usuario llevará consigo en cada petición.

**Analogía**: Imagina que vas a un parque de atracciones. En la entrada te ponen una pulsera. Esa pulsera tiene un código que dice quién eres y qué atracciones puedes usar. No necesitas volver a mostrar tu ID cada vez; solo muestras la pulsera.

### Estructura de un JWT

Un JWT tiene tres partes separadas por puntos:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJsb2dpbiI6Impkb2UiLCJyb2xlIjoiUExBWUVSIiwiaWF0IjoxNzA2MzU2ODAwLCJleHAiOjE3MDY5NjE2MDB9.firma_secreta_aqui
│                                      │                                                                                                                                          │
└──────────────┬───────────────────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┬─────────────────────┘
               │                                                                                                                                                                     │
          HEADER                                                              PAYLOAD                                                                                            SIGNATURE
    (Cómo está firmado)                                               (Los datos del usuario)                                                                              (La firma que garantiza
                                                                                                                                                                              que no fue alterado)
```

### Paso 5.1: Generar el JWT

**Archivo**: `auth.service.ts`

```typescript
generateJwt(user: User): string {
  // El payload es lo que va DENTRO del token
  const payload: JwtPayload = {
    sub: user.id,        // "subject" - ID del usuario
    login: user.login,   // Login de 42
    role: user.role,     // ADMIN, PLAYER, GUEST
  };

  // jwtService.sign() hace la magia:
  // 1. Convierte el payload a Base64
  // 2. Crea un header con el algoritmo
  // 3. Firma todo con JWT_SECRET
  return this.jwtService.sign(payload);
}
```

**La interface `JwtPayload`:**

```typescript
// Archivo: jwt-payload.interface.ts
export interface JwtPayload {
  sub: string;      // "subject" - Quién es (ID)
  login: string;    // Login de 42
  role: UserRole;   // Qué permisos tiene
  iat?: number;     // "issued at" - Cuándo se creó (automático)
  exp?: number;     // "expiration" - Cuándo expira (automático)
}
```

### Paso 5.2: Entregar el Token al Usuario

**Archivo**: `auth.controller.ts`

```typescript
// Después de crear el usuario y generar el JWT...
const accessToken = this.authService.generateJwt(user);

// Opción A: Query parameter (desarrollo)
const redirectUrl = new URL("/auth/success", authConfig.frontendUrl);
redirectUrl.searchParams.set("token", accessToken);
res.redirect(redirectUrl.toString());

// Opción B: Cookie HttpOnly (producción - más seguro)
// res.cookie("access_token", accessToken, {
//   httpOnly: true,    // JavaScript no puede leerla
//   secure: true,      // Solo HTTPS
//   sameSite: "strict", // Protección CSRF
//   maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
// });
// res.redirect(`${authConfig.frontendUrl}/auth/success`);
```

**📦 ¿Qué recibe el navegador del usuario?**

```http
HTTP/1.1 302 Found
Location: https://localhost:8443/auth/success?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Paso 5.3: El Frontend Guarda el Token

En el frontend (que lo hace otro equipo), harían algo así:

```javascript
// Página /auth/success
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  
  if (token) {
    // Guardar en localStorage
    localStorage.setItem("access_token", token);
    
    // Limpiar la URL (por seguridad, que no quede visible)
    window.history.replaceState({}, "", "/auth/success");
    
    // Redirigir al home
    navigate("/");
  }
}, []);
```

### ¿Por qué NO guardamos la contraseña de 42?

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🔐 QUÉ GUARDAMOS VS QUÉ NO                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ❌ NO GUARDAMOS:                 ✅ SÍ GUARDAMOS:                         │
│   ─────────────────               ──────────────────                        │
│   • Contraseña de 42              • ID interno (UUID)                       │
│   • access_token de 42            • Login de 42                             │
│   • refresh_token de 42           • Email                                   │
│   • client_secret                 • Stats del RPG                           │
│                                   • Nuestro JWT firmado                     │
│                                                                             │
│   Los tokens de 42 son            El JWT lo firmamos nosotros               │
│   temporales y SOLO para          con NUESTRA clave secreta.                │
│   pedir datos a la Intra.         Es nuestro "pasaporte interno".           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Seguridad: Los Guardianes

Ahora que el usuario tiene su token, ¿cómo verificamos que es válido cuando intenta hacer algo?

### El Flujo de una Petición Protegida

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Usuario quiere ver su perfil: GET /api/auth/me                              │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  Frontend envía petición con el token en el header:                          │
│                                                                              │
│  GET /api/auth/me                                                            │
│  Headers:                                                                    │
│    Authorization: Bearer eyJhbGciOiJIUzI1NiIs...                             │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  💂 JwtAuthGuard: "Alto ahí. Voy a verificar tu pulsera."                    │
│                                                                              │
│  Llama a JwtStrategy para que haga la verificación real.                     │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  🔍 JwtStrategy: Proceso de verificación                                     │
│                                                                              │
│  1. Extraer token del header "Authorization: Bearer xxx"                     │
│  2. Decodificar el JWT (Base64)                                              │
│  3. Verificar la FIRMA con JWT_SECRET                                        │
│  4. Verificar que NO ha EXPIRADO                                             │
│  5. Extraer el payload (sub, login, role)                                    │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
              ✅ VÁLIDO                        ❌ INVÁLIDO
                    │                               │
                    ▼                               ▼
┌───────────────────────────────┐   ┌─────────────────────────────────────────┐
│  validate() retorna:          │   │  Guard lanza UnauthorizedException:     │
│  {                            │   │                                         │
│    id: "550e8400...",         │   │  {                                      │
│    login: "jdoe",             │   │    code: "INVALID_TOKEN",               │
│    role: "PLAYER"             │   │    message: "Invalid or expired token"  │
│  }                            │   │  }                                      │
│                               │   │                                         │
│  Estos datos se ponen en      │   │  HTTP 401 Unauthorized                  │
│  req.user                     │   │                                         │
└───────────────────────────────┘   └─────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  🚪 Controller: Ahora sí puede continuar                                     │
│                                                                              │
│  @Get("me")                                                                  │
│  @UseGuards(JwtAuthGuard)                                                    │
│  async getMe(@Req() req: Request) {                                          │
│    const user = req.user;  // ← Los datos del token están aquí               │
│    return { authenticated: true, user };                                     │
│  }                                                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

### El Código del Guard

**Archivo**: `jwt-auth.guard.ts`

```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  // canActivate decide si la petición puede continuar
  canActivate(context: ExecutionContext) {
    // Delega a Passport (que usa JwtStrategy)
    return super.canActivate(context);
  }

  // handleRequest se llama después de que Passport verifica
  handleRequest(err: any, user: any, info: any) {
    // Si hubo error o no hay usuario...
    if (err || !user) {
      // ¿El token expiró?
      if (info?.name === "TokenExpiredError") {
        throw new UnauthorizedException({
          code: AuthErrorCode.TOKEN_EXPIRED,
          message: "Token has expired",
        });
      }
      
      // Token inválido o no presente
      throw new UnauthorizedException({
        code: AuthErrorCode.INVALID_TOKEN,
        message: info?.message ?? "Invalid token",
      });
    }
    
    // Todo bien, devuelve el usuario
    return user;
  }
}
```

### El Código de la Strategy

**Archivo**: `jwt.strategy.ts`

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      // ¿De dónde extraigo el token?
      // Del header "Authorization: Bearer xxxxx"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      
      // ¿Acepto tokens expirados? NO
      ignoreExpiration: false,
      
      // ¿Con qué clave verifico la firma?
      // Con la misma clave que usamos para firmar
      secretOrKey: authConfig.jwt.secret,
    });
  }

  // Este método se llama SOLO si el token es válido
  async validate(payload: JwtPayload) {
    // Verificamos que el payload tenga los campos necesarios
    if (!payload.sub || !payload.login) {
      throw new UnauthorizedException("Invalid token payload");
    }

    // Retornamos los datos que queremos en req.user
    return {
      id: payload.sub,
      login: payload.login,
      role: payload.role,
    };
  }
}
```

### ¿Qué pasa si alguien falsifica un token?

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🦹 Atacante intenta crear un token falso                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  El atacante puede ver la ESTRUCTURA de un JWT                              │
│  (header y payload son solo Base64, no encriptados)                         │
│                                                                             │
│  Puede intentar crear:                                                      │
│  {                                                                          │
│    "sub": "admin-id",                                                       │
│    "login": "admin",                                                        │
│    "role": "ADMIN"        ← "¡Soy admin!"                                   │
│  }                                                                          │
│                                                                             │
│  PERO... no puede crear la FIRMA correcta porque:                           │
│  🔐 No tiene el JWT_SECRET (solo está en el servidor)                       │
│                                                                             │
│  Cuando nuestro servidor verifica el token:                                 │
│  ❌ La firma NO coincide → Token rechazado                                  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Resumen Visual del Flujo Completo

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    🎮 EL VIAJE COMPLETO DEL LOGIN                           │
└─────────────────────────────────────────────────────────────────────────────┘

    FRONTEND              GATEWAY/AUTH                 42 API
        │                      │                          │
   [1]  │ ─── GET /api/auth/login ──────────────────────▶ │
        │                      │                          │
   [2]  │ ◀── 302 Redirect to 42 ─────────────────────-── │
        │                      │                          │
   [3]  │ ══════════════════════════════════════════════▶ │
        │     Usuario en página de 42                     │
        │     (introduce credenciales en 42)              │
        │ ◀══════════════════════════════════════════════ │
        │                      │                          │
   [4]  │ ─── GET /callback?code=XXX ─────────────────▶   │
        │                      │                          │
        │                      │ ─── POST /oauth/token ──▶│
   [5]  │                      │ ◀── { access_token } ────│
        │                      │                          │
        │                      │ ─── GET /v2/me ─────────▶│
   [6]  │                      │ ◀── { user_data } ───────│
        │                      │                          │
   [7]  │                      │ 🎮 Crear usuario RPG     │
        │                      │    (calcular stats)      │
        │                      │                          │
   [8]  │                      │ 🔐 Generar JWT interno   │
        │                      │                          │
   [9]  │ ◀── 302 Redirect ────┤                          │
        │     /auth/success    │                          │
        │     ?token=JWT       │                          │
        │                      │                          │
  [10]  │ Guardar token        │                          │
        │ en localStorage      │                          │
        │                      │                          │
        │ ✅ ¡LOGUEADO!        │                          │
        │                      │                          │
  [11]  │ ─── GET /api/auth/me ─────────────────────────▶ │
        │     Authorization: Bearer JWT                   │
        │                      │                          │
  [12]  │ ◀── { user, stats } ──────────────────────────  │
        │                      │                          │
```

### Leyenda de Pasos

| # | Acción | Tipo de Petición | Datos que viajan |
|---|--------|------------------|------------------|
| 1 | Click en Login | GET, vacío | (ninguno) |
| 2 | Redirección | HTTP 302 | Location header |
| 3 | Usuario en 42 | (Fuera de nuestro control) | - |
| 4 | Callback | GET | ?code=XXX en URL |
| 5 | Canjear código | POST, form-urlencoded | code + client_secret |
| 6 | Pedir datos | GET | Authorization header |
| 7 | Crear usuario | (Interno) | Objeto User |
| 8 | Generar JWT | (Interno) | JwtPayload |
| 9 | Entregar token | HTTP 302 | ?token=JWT en URL |
| 10 | Guardar token | (Frontend) | localStorage |
| 11 | Petición autenticada | GET | Authorization: Bearer JWT |
| 12 | Respuesta | JSON | { user, stats } |

---

> **Próximos pasos**: Cuando el Users Service esté listo, el método `findOrCreateUser` debe conectarse a él para persistir los usuarios en la base de datos real.

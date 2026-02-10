# 🔐 Auth Flow: Diagrama de Secuencia

> Representación visual completa del flujo de autenticación OAuth2 con 42.

```mermaid
sequenceDiagram
    %%─────────────────────────────────────────────────────────────────────────
    %% PARTICIPANTES
    %%─────────────────────────────────────────────────────────────────────────
    participant User as 👤 User
    participant Frontend as 🖥️ Frontend<br/>(React/Browser)
    participant Gateway as 🚪 Gateway<br/>(Proxy)
    participant AuthGuard as 🛡️ AuthGuard<br/>(ValidationPipe)
    participant AuthController as 📋 AuthController
    participant AuthService as ⚙️ AuthService
    participant FT_API as 🏫 42 API<br/>(OAuth2)
    participant DB as 🗄️ DB<br/>(Users)

    %%═════════════════════════════════════════════════════════════════════════
    %% FASE 1: REDIRECCIÓN INICIAL
    %%═════════════════════════════════════════════════════════════════════════
    rect rgba(100, 149, 237, 0.1)
        Note over User, FT_API: 📍 FASE 1: Redirección Inicial (Login Trigger)
        
        User->>Frontend: Click "Login with 42"
        activate Frontend
        Frontend->>Frontend: handleLogin()
        Frontend->>Gateway: GET /api/auth/login
        deactivate Frontend
        
        activate Gateway
        Gateway->>Gateway: proxyRequest(req, res, "http://auth:3000", "/api/auth")
        Gateway->>AuthController: GET /login
        deactivate Gateway
        
        activate AuthController
        AuthController->>AuthService: getAuthorizationUrl(state?)
        activate AuthService
        
        Note right of AuthService: 🔧 Construye URL OAuth2:<br/>client_id + redirect_uri +<br/>response_type=code + scope=public
        
        AuthService-->>AuthController: return "https://api.intra.42.fr/oauth/authorize?..."
        deactivate AuthService
        
        AuthController->>Frontend: HTTP 302 Redirect
        deactivate AuthController
        
        activate Frontend
        Frontend->>FT_API: GET /oauth/authorize?client_id=...&redirect_uri=...
        deactivate Frontend
        
        activate FT_API
        FT_API-->>User: Mostrar página de login 42
        
        User->>FT_API: Introduce credenciales + Autoriza
        FT_API->>FT_API: Validar credenciales & generar code
        FT_API-->>Frontend: HTTP 302 → /api/auth/callback?code=ABC123
        deactivate FT_API
    end

    %%═════════════════════════════════════════════════════════════════════════
    %% FASE 2: CALLBACK & TOKEN EXCHANGE
    %%═════════════════════════════════════════════════════════════════════════
    rect rgba(50, 205, 50, 0.1)
        Note over Frontend, FT_API: 📍 FASE 2: Callback & Token Exchange
        
        activate Frontend
        Frontend->>Gateway: GET /api/auth/callback?code=ABC123
        deactivate Frontend
        
        activate Gateway
        Gateway->>Gateway: proxyRequest(req, res, baseUrl, basePath)
        Gateway->>AuthGuard: GET /callback?code=ABC123
        deactivate Gateway
        
        activate AuthGuard
        Note right of AuthGuard: ✅ ValidationPipe actúa:<br/>1. whitelist: true<br/>2. forbidNonWhitelisted: true<br/>3. transform: true<br/>➡️ Valida AuthCallbackDto
        AuthGuard->>AuthGuard: ValidationPipe.transform(query)
        AuthGuard->>AuthGuard: class-validator: @IsString() @IsNotEmpty() code
        AuthGuard-->>AuthController: AuthCallbackDto { code: "ABC123" }
        deactivate AuthGuard
        
        activate AuthController
        Note right of AuthController: 📋 callback(@Query() query, @Res() res)<br/>Orquesta el flujo completo
        
        AuthController->>AuthService: exchangeCodeForToken(code)
        activate AuthService
        
        AuthService->>FT_API: HTTP POST /oauth/token
        activate FT_API
        Note right of FT_API: Body (x-www-form-urlencoded):<br/>grant_type=authorization_code<br/>client_id=XXX<br/>client_secret=XXX<br/>code=ABC123<br/>redirect_uri=XXX
        
        FT_API->>FT_API: Validar code & generar tokens
        FT_API-->>AuthService: { access_token, refresh_token, expires_in }
        deactivate FT_API
        
        AuthService-->>AuthController: return FtTokenResponse
        deactivate AuthService
        
        AuthController->>AuthService: fetchUserFromFt(access_token)
        activate AuthService
        
        AuthService->>FT_API: HTTP GET /v2/me
        activate FT_API
        Note right of FT_API: Headers:<br/>Authorization: Bearer ft_token_xxx
        
        FT_API-->>AuthService: FtApiUserResponse (datos completos del usuario)
        deactivate FT_API
        
        AuthService-->>AuthController: return FtApiUserResponse
        deactivate AuthService
    end

    %%═════════════════════════════════════════════════════════════════════════
    %% FASE 3: CREACIÓN DE USUARIO & STATS RPG
    %%═════════════════════════════════════════════════════════════════════════
    rect rgba(255, 165, 0, 0.1)
        Note over AuthController, DB: 📍 FASE 3: Creación de Usuario & Stats RPG
        
        AuthController->>AuthService: transformFtUser(ftUserRaw)
        activate AuthService
        
        Note right of AuthService: 🔄 Transformación de datos:<br/>• Extrae cursus principal (id: 21)<br/>• Mapea campos a FtUserData<br/>• Normaliza imageUrl
        
        AuthService->>AuthService: cursus_users.find(c => c.cursus_id === 21)
        AuthService-->>AuthController: return FtUserData
        deactivate AuthService
        
        AuthController->>AuthService: findOrCreateUser(ftUserData)
        activate AuthService
        
        AuthService->>AuthService: calculateInitialRpgStats(ftData)
        activate AuthService
        
        Note right of AuthService: 🎮 ALQUIMIA RPG - Cálculo de Stats:<br/>━━━━━━━━━━━━━━━━━━━━━━━━━━<br/>💪 STR = min(20, correctionPoints/5 + 5)<br/>🧠 INT = min(20, cursusLevel*1.5 + 5)<br/>✨ CHA = min(20, wallet/100 + 5)<br/>🍀 LCK = random(5-14)<br/>━━━━━━━━━━━━━━━━━━━━━━━━━━<br/>XP = 0, Level = 1
        
        AuthService-->>AuthService: return RpgStats
        deactivate AuthService
        
        AuthService->>DB: findByFtId(ftData.id) [TODO: Users Service]
        activate DB
        
        alt Usuario existe
            DB-->>AuthService: return existingUser
            AuthService->>DB: updateLastLogin(user.id, ftData)
            DB-->>AuthService: return updatedUser
        else Usuario nuevo
            AuthService->>AuthService: crypto.randomUUID()
            AuthService->>DB: create(newUser)
            DB-->>AuthService: return createdUser
        end
        deactivate DB
        
        Note right of AuthService: 👤 User Entity creada:<br/>{ id: UUID, ftId, login,<br/>role: PLAYER/ADMIN,<br/>rpgStats, ftData, timestamps }
        
        AuthService-->>AuthController: return User
        deactivate AuthService
    end

    %%═════════════════════════════════════════════════════════════════════════
    %% FASE 4: JWT & FINALIZACIÓN
    %%═════════════════════════════════════════════════════════════════════════
    rect rgba(147, 112, 219, 0.1)
        Note over AuthController, User: 📍 FASE 4: Generación JWT & Finalización
        
        AuthController->>AuthService: generateJwt(user)
        activate AuthService
        
        AuthService->>AuthService: Construir JwtPayload
        Note right of AuthService: 🔑 JWT Payload:<br/>{ sub: user.id,<br/>  login: user.login,<br/>  role: user.role,<br/>  displayName,<br/>  imageUrl,<br/>  rpgStats,<br/>  ftData }
        
        AuthService->>AuthService: jwtService.sign(payload)
        Note right of AuthService: 🔐 JWT Firmado:<br/>Algorithm: HS256<br/>Secret: JWT_SECRET<br/>Expiration: 7d<br/>━━━━━━━━━━━━━━━━━<br/>eyJhbGciOiJIUzI1NiIs...
        
        AuthService-->>AuthController: return accessToken (JWT string)
        deactivate AuthService
        
        AuthController->>AuthController: new URL("/auth/success", frontendUrl)
        AuthController->>AuthController: redirectUrl.searchParams.set("token", jwt)
        
        AuthController->>Gateway: HTTP 302 → /auth/success?token=eyJ...
        deactivate AuthController
        
        activate Gateway
        Gateway->>Frontend: HTTP 302 Redirect
        deactivate Gateway
        
        activate Frontend
        Frontend->>Frontend: React Router: match "/auth/success"
        Frontend->>Frontend: AuthSuccess.tsx: useEffect()
        Frontend->>Frontend: searchParams.get("token")
        Frontend->>Frontend: localStorage.setItem("access_token", jwt)
        
        Note right of Frontend: 💾 Token almacenado:<br/>localStorage["access_token"]<br/>= "eyJhbGciOiJIUzI1NiIs..."
        
        Frontend->>Frontend: navigate("/home")
        Frontend-->>User: Mostrar Home (Usuario autenticado)
        deactivate Frontend
    end
```

> Flujo de peticiones autenticadas
```mermaid
sequenceDiagram
    %%═════════════════════════════════════════════════════════════════════════
    %% FLUJO EXTRA: PETICIÓN AUTENTICADA
    %%═════════════════════════════════════════════════════════════════════════
    participant User as 👤 User
    participant Frontend as 🖥️ Frontend<br/>(React/Browser)
    participant Gateway as 🚪 Gateway<br/>(Proxy)
    participant AuthGuard as 🛡️ AuthGuard<br/>(ValidationPipe)
    participant AuthController as 📋 AuthController
    participant AuthService as ⚙️ AuthService

    rect rgba(220, 220, 220, 0.2)
        Note over User, AuthService: 📍 EXTRA: Petición Autenticada (ej: GET /api/auth/me)
        
        User->>Frontend: Accede a ruta protegida
        activate Frontend
        Frontend->>Frontend: getAuthHeaders()
        Frontend->>Gateway: GET /api/auth/me<br/>Authorization: Bearer eyJ...
        deactivate Frontend
        
        activate Gateway
        Gateway->>AuthGuard: GET /me + Bearer Token
        deactivate Gateway
        
        activate AuthGuard
        AuthGuard->>AuthGuard: JwtAuthGuard.canActivate(context)
        AuthGuard->>AuthGuard: ExtractJwt.fromAuthHeaderAsBearerToken()
        
        Note right of AuthGuard: 🔍 Extrae token del header:<br/>"Bearer eyJhbG..." → "eyJhbG..."
        
        AuthGuard->>AuthService: JwtStrategy: verify(token, secret)
        activate AuthService
        
        alt Token válido
            AuthService->>AuthService: Decodificar payload
            AuthService-->>AuthGuard: return JwtPayload
            deactivate AuthService
            
            AuthGuard->>AuthGuard: JwtStrategy.validate(payload)
            
            Note right of AuthGuard: ✅ Reconstruye User desde payload<br/>y lo adjunta a req.user
            
            AuthGuard-->>AuthController: req.user = User
            %% ELIMINADO: deactivate AuthGuard (Lo haremos al final)
            
            activate AuthController
            AuthController->>AuthController: getMe(@Req() req)
            AuthController->>AuthService: toPublicUser(req.user)
            activate AuthService
            AuthService-->>AuthController: return UserPublic
            deactivate AuthService
            AuthController-->>Frontend: { authenticated: true, user: UserPublic }
            deactivate AuthController
        else Token inválido/expirado
            AuthService-->>AuthGuard: throw TokenExpiredError
            %% deactivate AuthService (Ya desactivado por el flujo lineal o manejado implícitamente)
            
            AuthGuard->>AuthGuard: handleRequest(err, null, info)
            AuthGuard-->>Frontend: HTTP 401 { code: "TOKEN_EXPIRED", message: "..." }
            %% ELIMINADO: deactivate AuthGuard (Lo haremos al final)
        end
        
        deactivate AuthGuard
    end
```

---

## 📊 Leyenda de Colores

| Color | Fase | Descripción |
|-------|------|-------------|
| 🔵 Azul claro | Fase 1 | Redirección inicial al OAuth de 42 |
| 🟢 Verde claro | Fase 2 | Callback y exchange de tokens |
| 🟠 Naranja claro | Fase 3 | Creación de usuario y cálculo de stats RPG |
| 🟣 Púrpura claro | Fase 4 | Generación de JWT y finalización |
| ⚪ Gris claro | Extra | Flujo de peticiones autenticadas |

---

## 🔑 Símbolos Utilizados

| Símbolo | Significado |
|---------|-------------|
| `─────>>` | Llamada síncrona (request) |
| `─ ─ ─>>` | Respuesta (return) |
| `activate/deactivate` | Período de procesamiento activo |
| `Note right of` | Explicación técnica del paso |
| `alt/else/end` | Flujo condicional |
| `rect rgba(...)` | Agrupación visual por fase |

---

## 📁 Referencia de Archivos

```
Frontend
├── LoginButton.tsx      → handleLogin()
├── AuthSuccess.tsx      → useEffect(), localStorage.setItem()
└── lib/auth.ts          → getAuthHeaders(), getToken()

Backend (Auth Service)
├── main.ts              → ValidationPipe (global)
├── auth.controller.ts   → login(), callback(), getMe()
├── auth.service.ts      → getAuthorizationUrl(), exchangeCodeForToken(),
│                          fetchUserFromFt(), transformFtUser(),
│                          findOrCreateUser(), calculateInitialRpgStats(),
│                          generateJwt(), toPublicUser()
├── guards/
│   └── jwt-auth.guard.ts → canActivate(), handleRequest()
├── strategies/
│   └── jwt.strategy.ts   → validate()
└── dto/
    └── auth-callback.dto.ts → @IsString() @IsNotEmpty() code
```

---

*Diagrama generado para el proyecto Transcendance - Febrero 2026*

# 📊 Análisis del Estado Actual - OAuth 42

**Fecha:** 28 de Enero de 2026  
**Contexto:** Post-merge de rama develop  
**Estado:** 🟡 Parcialmente implementado

---

## 📋 Índice

1. [Resumen Ejecutivo](#resumen-ejecutivo)
2. [Estado Actual del Backend](#estado-actual-del-backend)
3. [Errores de Compilación Detectados](#errores-de-compilación-detectados)
4. [Adaptaciones Necesarias Post-Merge](#adaptaciones-necesarias-post-merge)
5. [Requisitos del Frontend para Testing](#requisitos-del-frontend-para-testing)
6. [Configuración de la API de 42](#configuración-de-la-api-de-42)
7. [Pasos Siguientes](#pasos-siguientes)
8. [Checklist de Verificación](#checklist-de-verificación)

---

## 🎯 Resumen Ejecutivo

El servicio de autenticación OAuth tiene una **estructura sólida** con:
- ✅ Flujo OAuth2 completo implementado
- ✅ Transformación de datos de 42 a formato RPG
- ✅ Generación y validación de JWT interno
- ✅ Guards y estrategias de Passport configuradas
- ✅ Tipos compartidos en `shared/types.ts`

**Problemas críticos:**
- ❌ Node modules no instalados (errores de imports)
- ❌ Problema de `rootDir` con `shared/types.ts`
- ❌ LoginButton del frontend no conecta con OAuth
- ⚠️ Falta página de callback en frontend

---

## 🔧 Estado Actual del Backend

### Arquitectura del Servicio Auth

```
backend/services/auth/
├── src/
│   ├── main.ts                 # Punto de entrada NestJS
│   ├── auth.module.ts          # Módulo principal
│   ├── auth.controller.ts      # Endpoints OAuth
│   ├── auth.service.ts         # Lógica de negocio
│   ├── config/
│   │   └── auth.config.ts      # Configuración (env vars)
│   ├── dto/
│   │   ├── auth-callback.dto.ts
│   │   └── token-response.dto.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts   # Guard para proteger rutas
│   ├── interfaces/
│   │   ├── ft-user.interface.ts    # Tipos de API 42
│   │   └── jwt-payload.interface.ts
│   └── strategies/
│       └── jwt.strategy.ts     # Estrategia Passport JWT
```

### Endpoints Implementados

| Método | Ruta | Estado | Descripción |
|--------|------|--------|-------------|
| GET | `/health` | ✅ | Health check del servicio |
| GET | `/login` | ✅ | Inicia flujo OAuth → Redirige a 42 |
| GET | `/callback` | ✅ | Recibe código de 42, genera JWT |
| GET | `/me` | ✅ | Datos del usuario actual (protegido) |
| POST | `/logout` | ✅ | Cierra sesión |
| POST | `/refresh` | ✅ | Renueva token JWT (protegido) |
| GET | `/verify` | ✅ | Verifica validez del token |

### Flujo OAuth Actual

```
┌──────────┐     ┌─────────────┐     ┌────────────┐      ┌──────────┐
│ Frontend │     │   Gateway   │     │   Auth     │      │  42 API  │
└────┬─────┘     └──────┬──────┘     └─────┬──────┘      └────┬─────┘
     │                  │                  │                  │
     │ 1. Click Login   │                  │                  │
     ├─────────────────►│                  │                  │
     │                  │ 2. /api/auth/login                  │
     │                  ├─────────────────►│                  │
     │                  │                  │ 3. Redirect 302  │
     │◄─────────────────┼──────────────────┼─────────────────►│
     │                  │                  │                  │
     │ 4. User authorizes on 42 Intra      │                  │
     │───────────────────────────────────────────────────────►│
     │                  │                  │                  │
     │ 5. 42 redirects to callback with code                  │
     │◄───────────────────────────────────────────────────────│
     │                  │                  │                  │
     │ 6. /api/auth/callback?code=xxx      │                  │
     ├─────────────────►├─────────────────►│                  │
     │                  │                  │ 7. Exchange code │
     │                  │                  ├─────────────────►│
     │                  │                  │◄─────────────────┤
     │                  │                  │ 8. Fetch user    │
     │                  │                  ├─────────────────►│
     │                  │                  │◄─────────────────┤
     │                  │                  │                  │
     │ 9. Redirect to frontend with JWT    │                  │
     │◄─────────────────┼──────────────────┤                  │
     │                  │                  │                  │
```

---

## ❌ Errores de Compilación Detectados

### 1. Módulos No Instalados
Los contenedores Docker instalan dependencias, pero localmente faltan:

```bash
# En backend/services/auth/
Cannot find module '@nestjs/common'
Cannot find module '@nestjs/jwt'
Cannot find module '@nestjs/passport'
Cannot find module 'express'
Cannot find module 'passport-jwt'
Cannot find module 'class-validator'
```

**Solución:**
```bash
cd backend/services/auth
npm install
```

### 2. Problema de rootDir con shared/types.ts

```typescript
// Error en auth.service.ts línea 13
File 'shared/types.ts' is not under 'rootDir' 'backend/services/auth/src'
```

**Causa:** El `tsconfig.json` tiene `rootDir: "src"` pero importamos de `../../../../shared/types`.

**Solución propuesta:** Modificar `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "outDir": "dist",
    "rootDir": ".",           // Cambiar de "src" a "."
    "baseUrl": ".",
    "paths": {
      "@shared/*": ["../../../../shared/*"]
    },
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src", "../../../../shared"],
  "exclude": ["node_modules", "dist"]
}
```

**Alternativa más limpia:** Copiar tipos al servicio o crear un paquete npm compartido.

### 3. Gateway: Tipos Node.js
```bash
Cannot find name 'process'
Cannot find name 'URL'
```

**Solución:** El `tsconfig.json` del gateway tiene `"types": ["node"]` pero falta instalar:
```bash
cd backend/gateway
npm install
```

---

## 🔄 Adaptaciones Necesarias Post-Merge

### 1. Frontend: LoginButton.tsx
**Problema actual:**
```tsx
// frontend/src/components/LoginButton/LoginButton.tsx
const handleLogin = () => {
  window.location.href = "http://localhost:8080/home";  // ❌ Incorrecto
};
```

**Debe ser:**
```tsx
const handleLogin = () => {
  window.location.href = "/api/auth/login";  // ✅ Correcto
};
```

### 2. Frontend: Crear Páginas de Auth
Necesitas crear:
- `/auth/success` - Recibe el token de la URL
- `/auth/error` - Muestra errores de autenticación

### 3. Docker Compose: Redes
El servicio `auth` está en `backend-net` pero necesita conectar con `gateway`:

```yaml
auth:
  networks:
    - backend-net
    - service-net  # Añadir para comunicación con gateway
```

### 4. Gateway Registry
Verificar que el auth service está registrado:
```typescript
// backend/gateway/src/config/services/registry.ts
{
  key: "auth",
  basePath: "/api/auth",
  target: env.AUTH_SERVICE_URL ?? "http://auth:3000",
}
```
✅ **Ya está configurado correctamente.**

---

## 🖥️ Requisitos del Frontend para Testing

### Cambios Mínimos Necesarios

#### 1. Modificar LoginButton.tsx
```tsx
// frontend/src/components/LoginButton/LoginButton.tsx
import "./LoginButton.css";

export default function LoginButton() {
  const handleLogin = () => {
    // Redirigir al endpoint de login del backend
    window.location.href = "/api/auth/login";
  };

  return (
    <button className="btn-enter" onClick={handleLogin}>
      Login with 42
    </button>
  );
}
```

#### 2. Crear AuthSuccess.tsx
```tsx
// frontend/src/pages/auth/AuthSuccess.tsx
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    
    if (token) {
      // Guardar token en localStorage
      localStorage.setItem("access_token", token);
      
      // Redirigir al home
      navigate("/home");
    } else {
      // Si no hay token, redirigir a error
      navigate("/auth/error?error=no_token");
    }
  }, [searchParams, navigate]);

  return (
    <div className="auth-loading">
      <p>Autenticando...</p>
    </div>
  );
}
```

#### 3. Crear AuthError.tsx
```tsx
// frontend/src/pages/auth/AuthError.tsx
import { useSearchParams, Link } from "react-router-dom";

export default function AuthError() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error") ?? "unknown_error";

  const errorMessages: Record<string, string> = {
    authentication_failed: "La autenticación falló. Por favor, intenta de nuevo.",
    no_token: "No se recibió el token de acceso.",
    unknown_error: "Ocurrió un error desconocido.",
  };

  return (
    <div className="auth-error">
      <h1>Error de Autenticación</h1>
      <p>{errorMessages[error]}</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  );
}
```

#### 4. Actualizar App.tsx
```tsx
// frontend/src/App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home/Home";
import Landing from "./pages/Landing/Landing";
import AuthSuccess from "./pages/auth/AuthSuccess";
import AuthError from "./pages/auth/AuthError";
// ... otros imports

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/auth/success" element={<AuthSuccess />} />
        <Route path="/auth/error" element={<AuthError />} />
        {/* ... otras rutas */}
      </Routes>
    </Router>
  );
}
```

#### 5. Crear lib/auth.ts (utilidades)
```typescript
// frontend/src/lib/auth.ts
import { buildUrl } from "./api";

const TOKEN_KEY = "access_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

// Headers con Authorization para peticiones autenticadas
export function getAuthHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Obtener datos del usuario actual
export async function getCurrentUser() {
  const token = getToken();
  if (!token) return null;

  const res = await fetch(buildUrl("/api/auth/me"), {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    if (res.status === 401) {
      removeToken(); // Token inválido o expirado
    }
    return null;
  }

  const data = await res.json();
  return data.authenticated ? data.user : null;
}

// Logout
export async function logout(): Promise<void> {
  await fetch(buildUrl("/api/auth/logout"), {
    method: "POST",
    headers: getAuthHeaders(),
  });
  removeToken();
}
```

---

## ⚙️ Configuración de la API de 42

### Paso 1: Acceder al Portal de Aplicaciones
1. Ve a: https://profile.intra.42.fr/oauth/applications
2. Haz clic en "Register a new application" o selecciona tu aplicación existente

### Paso 2: Configurar la Aplicación

| Campo | Valor |
|-------|-------|
| **Name** | ft_transcendence (o el nombre que prefieras) |
| **Redirect URI** | `https://localhost:8443/api/auth/callback` |
| **Scopes** | `public` (mínimo necesario) |

### Paso 3: Obtener Credenciales
Después de crear/editar la aplicación, copia:
- **UID (Client ID)**: `u-s4t2ud-xxxxx...`
- **Secret**: `s-s4t2ud-xxxxx...`

### Paso 4: Configurar .env

```bash
# /home/jmondon/Documents/Git Personal/Rank6/Transcendance/.env

# ═══════════════════════════════════════════════════════════════
# CONFIGURACIÓN DE LA API DE 42
# ═══════════════════════════════════════════════════════════════

# Copia aquí tu UID de la aplicación 42
FT_CLIENT_ID=u-s4t2ud-tu-client-id-real-aqui

# Copia aquí tu Secret de la aplicación 42
FT_CLIENT_SECRET=s-s4t2ud-tu-client-secret-real-aqui

# URI de callback - DEBE coincidir exactamente con la configurada en 42
FT_REDIRECT_URI=https://localhost:8443/api/auth/callback

# ═══════════════════════════════════════════════════════════════
# JWT (Token interno del proyecto)
# ═══════════════════════════════════════════════════════════════

# Genera un secret seguro con:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=tu-jwt-secret-de-al-menos-64-caracteres-generado-con-crypto

JWT_EXPIRATION=7d

# ═══════════════════════════════════════════════════════════════
# URLS
# ═══════════════════════════════════════════════════════════════

FRONTEND_URL=https://localhost:8443
```

### Paso 5: Generar JWT_SECRET

```bash
# Ejecuta esto en tu terminal:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Resultado ejemplo:
# 3a4f8b9c2d1e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b
```

### Validación de Configuración

El servicio auth valida la configuración al iniciar. Si falta algo, verás:
```
[auth] Missing required environment variables: FT_CLIENT_ID, FT_CLIENT_SECRET
```

---

## 📝 Pasos Siguientes

### Fase 1: Corregir Errores (Prioridad Alta)

1. **Instalar dependencias localmente** (para desarrollo/IDE)
   ```bash
   cd backend/services/auth && npm install
   cd ../../../backend/gateway && npm install
   ```

2. **Actualizar LoginButton.tsx**
   - Cambiar redirección a `/api/auth/login`

3. **Crear páginas de auth en frontend**
   - `/auth/success`
   - `/auth/error`

4. **Configurar .env con credenciales reales de 42**

### Fase 2: Testing del Flujo (Prioridad Alta)

5. **Levantar servicios**
   ```bash
   make all  # o docker compose up --build
   ```

6. **Probar flujo completo**
   - Ir a `https://localhost:8443`
   - Click en "Login with 42"
   - Autorizar en la Intra
   - Verificar redirección a `/auth/success`
   - Verificar token en localStorage

7. **Probar endpoints protegidos**
   ```bash
   # Con el token obtenido:
   curl -H "Authorization: Bearer <token>" https://localhost:8443/api/auth/me
   ```

### Fase 3: Mejoras (Prioridad Media)

8. **Implementar Users Service**
   - Persistir usuarios en base de datos
   - Comunicación auth → users

9. **Mejorar seguridad del token**
   - Considerar HttpOnly cookies en producción
   - Implementar refresh token con rotación

10. **Añadir estado CSRF**
    - Generar state aleatorio antes de login
    - Verificar en callback

### Fase 4: Integración (Prioridad Baja)

11. **Context de autenticación en React**
    ```tsx
    const AuthContext = createContext<AuthContextType>(null);
    export const useAuth = () => useContext(AuthContext);
    ```

12. **Proteger rutas del frontend**
    ```tsx
    <Route path="/home" element={
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    } />
    ```

---

## ✅ Checklist de Verificación

### Configuración
- [ ] `.env` tiene `FT_CLIENT_ID` real
- [ ] `.env` tiene `FT_CLIENT_SECRET` real
- [ ] `.env` tiene `JWT_SECRET` de al menos 64 caracteres
- [ ] `FT_REDIRECT_URI` coincide **exactamente** con la configurada en 42

### Backend
- [ ] `npm install` ejecutado en `backend/services/auth`
- [ ] Servicio auth arranca sin errores
- [ ] Endpoint `/api/auth/health` responde
- [ ] Endpoint `/api/auth/login` redirige a 42

### Frontend
- [ ] LoginButton redirige a `/api/auth/login`
- [ ] Página `/auth/success` existe y guarda token
- [ ] Página `/auth/error` existe y muestra errores
- [ ] `lib/auth.ts` tiene funciones de utilidad

### Flujo Completo
- [ ] Click en Login → Redirige a 42
- [ ] Autorizar en 42 → Redirige a callback
- [ ] Callback procesa → Redirige a frontend con token
- [ ] Token se guarda en localStorage
- [ ] `/api/auth/me` devuelve datos del usuario

### Docker
- [ ] Servicio auth está en red correcta
- [ ] Variables de entorno se pasan al contenedor
- [ ] Gateway tiene el auth service en registry

---

## 🔗 Referencias

- [42 API Documentation](https://api.intra.42.fr/apidoc)
- [OAuth 2.0 RFC](https://datatracker.ietf.org/doc/html/rfc6749)
- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [Passport.js JWT Strategy](http://www.passportjs.org/packages/passport-jwt/)

---

## 📞 Troubleshooting

### "Invalid redirect_uri"
- Verifica que `FT_REDIRECT_URI` en `.env` coincida **exactamente** con la URI configurada en la app de 42
- Incluye el protocolo (`https://`)
- No añadas trailing slash si no lo tiene en 42

### "Token exchange failed"
- Verifica `FT_CLIENT_SECRET`
- El código de autorización solo se puede usar una vez
- El código expira en 10 minutos

### "CORS error"
- El flujo OAuth usa redirecciones, no peticiones AJAX
- Asegúrate de usar `window.location.href`, no `fetch`

### "JWT expired"
- El token expira según `JWT_EXPIRATION` (default: 7d)
- Usa `/api/auth/refresh` antes de que expire
- El frontend debe manejar 401 y re-autenticar

---

*Documento generado automáticamente - Actualizado: 28 Enero 2026*

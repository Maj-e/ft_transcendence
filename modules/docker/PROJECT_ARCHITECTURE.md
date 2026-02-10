# 🏗️ Arquitectura del Proyecto ft_transcendence

> **Nivel:** 0 (sin experiencia previa)
> **Prerequisito:** Haber leído los otros documentos de Docker en esta carpeta
> **Objetivo:** Entender la arquitectura completa del proyecto y el rol de cada contenedor.

---

## Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Diagrama de Arquitectura](#diagrama-de-arquitectura)
3. [Cada Contenedor Explicado](#cada-contenedor-explicado)
4. [Flujo de una Petición](#flujo-de-una-petición)
5. [Producción vs Desarrollo](#producción-vs-desarrollo)
6. [SSL/TLS en el Proxy](#ssltls-en-el-proxy)
7. [¿Por qué Microservicios?](#por-qué-microservicios)
8. [Estructura de Archivos](#estructura-de-archivos)
9. [Cómo Añadir un Nuevo Servicio](#cómo-añadir-un-nuevo-servicio)
10. [Resumen Final](#resumen-final)

---

## Visión General

ft_transcendence es una aplicación web que usa una **arquitectura de microservicios**. Esto significa que en vez de tener un solo servidor gigante, tenemos **múltiples servicios pequeños**, cada uno en su propio contenedor Docker, cada uno haciendo UNA cosa bien.

```
Monolito (tradicional):              Microservicios (nuestro proyecto):
┌──────────────────────┐            ┌──────┐ ┌──────┐ ┌──────┐
│                      │            │Front │ │Gate  │ │Health│
│  TODO en un solo     │            │end   │ │way   │ │      │
│  servidor             │     vs     └──────┘ └──────┘ └──────┘
│                      │            ┌──────┐ ┌──────┐ ┌──────┐
│  Frontend + Backend  │            │Proxy │ │Moni  │ │Prue  │
│  + APIs + DB + ...   │            │      │ │tor   │ │ba    │
│                      │            └──────┘ └──────┘ └──────┘
└──────────────────────┘
```

---

## Diagrama de Arquitectura

```
                         INTERNET / BROWSER
                               │
                               │ https://localhost:8443
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                     PROXY (Nginx)                              │  │
│  │                                                                │  │
│  │  • Punto de entrada ÚNICO                                     │  │
│  │  • SSL/TLS (HTTPS en puerto 8443)                             │  │
│  │  • Reverse proxy                                              │  │
│  │  • Enruta por URL:                                            │  │
│  │      /          → frontend:80                                 │  │
│  │      /api/*     → gateway:3000                                │  │
│  │      /socket.io → gateway:3000                                │  │
│  │                                                                │  │
│  └──────┬──────────────────────────────────┬─────────────────────┘  │
│         │                                  │                         │
│         │ frontend-net                     │ backend-net              │
│         ▼                                  ▼                         │
│  ┌──────────────┐                  ┌──────────────┐                  │
│  │              │                  │              │                  │
│  │   FRONTEND   │                  │   GATEWAY    │                  │
│  │              │                  │  (API Gate)  │                  │
│  │  • React     │                  │              │                  │
│  │  • Vite      │                  │  • Express   │                  │
│  │  • TypeScript│                  │  • Socket.io │                  │
│  │  • SPA       │                  │  • Routing   │                  │
│  │  • Puerto 80 │                  │  • Puerto    │                  │
│  │              │                  │    3000      │                  │
│  └──────────────┘                  └─────┬───────┘                  │
│                                          │                           │
│                                          │ service-net               │
│                                ┌─────────┼─────────┐                │
│                                ▼         ▼         ▼                │
│                         ┌──────────┐┌──────────┐┌──────────┐        │
│                         │          ││          ││          │        │
│                         │  HEALTH  ││ MONITOR  ││ PRUEBA   │        │
│                         │          ││          ││          │        │
│                         │ Estado   ││ Sistema  ││ Testing  │        │
│                         │ de salud ││ monitor  ││ service  │        │
│                         │ :3000    ││ :3000    ││ :3000    │        │
│                         │          ││          ││          │        │
│                         └──────────┘└──────────┘└──────────┘        │
│                                                                      │
│  REDES:                                                              │
│  ═══ frontend-net: proxy ↔ frontend                                  │
│  ─── backend-net:  proxy ↔ gateway ↔ health                         │
│  ··· service-net:  gateway ↔ monitor ↔ prueba                       │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Cada Contenedor Explicado

### 1. 🛡️ Proxy (Nginx Reverse Proxy)

| | |
|---|---|
| **Imagen base** | `nginx:alpine` |
| **Puerto externo** | `8443` (HTTPS) |
| **Puerto interno** | `8443` |
| **Redes** | `frontend-net`, `backend-net` |
| **Dockerfile** | `backend/proxy/Dockerfile` |
| **Config** | `backend/proxy/nginx.conf` |

**¿Qué hace?**
- Es el **único servicio accesible desde tu navegador**
- Recibe TODAS las peticiones HTTPS
- Descifra SSL/TLS ("SSL termination")
- Mira la URL y decide a dónde enviar la petición:
  - `/` → Frontend (servir la app React)
  - `/api/*` → Gateway (peticiones API)
  - `/socket.io/*` → Gateway (WebSockets)
- Genera un certificado SSL auto-firmado durante el build

**¿Por qué Nginx?**
- Ultra-rápido y eficiente
- Excelente como reverse proxy
- Maneja miles de conexiones simultáneas
- Configuración simple pero potente

---

### 2. 🎨 Frontend (React + Vite + TypeScript)

| | |
|---|---|
| **Imagen base** | `node:20-alpine` (dev) / `nginx:alpine` (prod) |
| **Puerto** | `80` (interno, no expuesto) |
| **Red** | `frontend-net` |
| **Dockerfile.dev** | `frontend/Dockerfile.dev` |
| **Dockerfile** | `frontend/Dockerfile` |

**¿Qué hace?**
- Sirve la interfaz de usuario (lo que ves en el navegador)
- App React de una página (SPA — Single Page Application)
- En desarrollo: servidor Vite con hot-reload
- En producción: archivos estáticos servidos por Nginx

**¿Por qué tiene 2 Dockerfiles?**

```
DESARROLLO (Dockerfile.dev):
┌──────────────────────────┐
│  Node.js + Vite          │
│  ┌─────────────────────┐ │
│  │ npm run dev          │ │
│  │ Hot Module Replace   │ │  ← Cambias código, se actualiza al instante
│  │ Source maps          │ │  ← Debug fácil
│  │ Error overlay        │ │  ← Errores en pantalla
│  └─────────────────────┘ │
│  Puerto 80               │
└──────────────────────────┘

PRODUCCIÓN (Dockerfile):
┌──────────────────────────┐
│  Etapa 1: Build          │
│  ┌─────────────────────┐ │
│  │ npm run build        │ │  ← Compila todo a HTML/CSS/JS
│  │ → genera /dist       │ │     optimizados y minificados
│  └─────────────────────┘ │
│                          │
│  Etapa 2: Servir         │
│  ┌─────────────────────┐ │
│  │ Nginx sirve /dist    │ │  ← Solo archivos estáticos
│  │ Ultra-ligero          │ │  ← No necesita Node.js
│  │ try_files (SPA)      │ │  ← Todas las rutas → index.html
│  └─────────────────────┘ │
│  Puerto 80               │
└──────────────────────────┘
```

En **desarrollo** necesitas:
- Hot-reload (ver cambios al instante)
- Source maps (para debuggear)
- Mensajes de error detallados

En **producción** necesitas:
- Velocidad (archivos estáticos son ultra-rápidos)
- Tamaño mínimo (imagen pequeña)
- Seguridad (no exponer código fuente)

---

### 3. 🚪 Gateway (API Gateway)

| | |
|---|---|
| **Imagen base** | `node:20-alpine` |
| **Puerto** | `3000` (interno) |
| **Redes** | `backend-net`, `service-net` |
| **Dockerfile.dev** | `backend/gateway/Dockerfile.dev` |
| **Dockerfile** | `backend/gateway/Dockerfile` |

**¿Qué hace?**
- Es el **punto de entrada a toda la API**
- Recibe peticiones del proxy (`/api/*`)
- Decide a qué microservicio enviar cada petición
- Maneja WebSockets (Socket.io) para comunicación en tiempo real
- Puede hacer autenticación, rate limiting, logging, etc.

**¿Por qué un API Gateway?**

```
Sin Gateway:                  Con Gateway:
Proxy → health                Proxy → Gateway → health
Proxy → monitor                              → monitor
Proxy → prueba                               → prueba
Proxy → servicio_futuro                      → servicio_futuro

Problema: El proxy tiene    Ventaja: Solo el gateway
que conocer TODOS los       conoce los servicios.
servicios y reconfigurar    Añadir uno nuevo es fácil.
Nginx cada vez.
```

El gateway es: **un solo punto de contacto para toda la API, que internamente distribuye las peticiones**.

---

### 4. ❤️ Health (Servicio de Salud)

| | |
|---|---|
| **Imagen base** | `node:20-alpine` |
| **Puerto** | `3000` (interno) |
| **Red** | `backend-net` |
| **Dockerfile.dev** | `backend/services/health/Dockerfile.dev` |

**¿Qué hace?**
- Endpoint para verificar que el sistema está vivo
- Responde a peticiones tipo `GET /api/health` con el estado
- Útil para monitoreo y health checks

---

### 5. 📊 Monitor (Servicio de Monitoreo)

| | |
|---|---|
| **Imagen base** | `node:20-slim` |
| **Puerto** | `3000` (interno) |
| **Red** | `service-net` |
| **Dockerfile.dev** | `backend/services/monitor/Dockerfile.dev` |

**¿Qué hace?**
- Monitorea el estado de los servicios
- Recopila métricas y estadísticas
- Puede ser consultado a través del gateway

> **Nota:** Usa `node:20-slim` en vez de `alpine`. Slim es más grande pero tiene más librerías de sistema disponibles.

---

### 6. 🧪 Prueba (Servicio de Test)

| | |
|---|---|
| **Imagen base** | `node:20-alpine` |
| **Puerto** | `3000` (interno) |
| **Red** | `service-net` |
| **Dockerfile.dev** | `backend/services/prueba/Dockerfile.dev` |

**¿Qué hace?**
- Servicio de prueba/testing
- Sirve como plantilla para crear nuevos microservicios
- Demuestra el patrón de microservicio básico

---

## Flujo de una Petición

### Ejemplo: El usuario abre la página

```
1. Navegador    → GET https://localhost:8443/
                                │
2. Proxy        ← Recibe la petición HTTPS
                  Descifra SSL
                  URL = "/" → Va a frontend
                                │
3. Frontend     ← proxy_pass http://frontend:80
                  Devuelve index.html + bundle.js + styles.css
                                │
4. Navegador    ← Recibe los archivos
                  React se ejecuta
                  Renderiza la interfaz
```

### Ejemplo: La app React hace una llamada API

```
1. React (browser)  → fetch('/api/health')
                                │
2. Proxy            ← URL empieza con /api/
                      proxy_pass http://gateway:3000
                                │
3. Gateway          ← Recibe GET /api/health
                      Decide: ruta /health → servicio health
                                │
4. Health           ← Recibe la petición
                      Procesa y devuelve { status: "ok" }
                                │
5. Gateway          ← Recibe respuesta de health
                      La devuelve al proxy
                                │
6. Proxy            ← Devuelve al navegador (re-cifra con SSL)
                                │
7. React (browser)  ← Recibe { status: "ok" }
                      Actualiza la interfaz
```

### Ejemplo: WebSocket para juego en tiempo real

```
1. React            → Conectar ws://localhost:8443/socket.io/
                                │
2. Proxy            ← Detecta Upgrade: websocket
                      proxy_pass a gateway:3000/socket.io/
                                │
3. Gateway          ← Acepta conexión WebSocket
                      Registra al jugador
                                │
                      ═══════════════════════════
                      Conexión bidireccional abierta
                      ═══════════════════════════
                                │
4. Servidor envía   → { event: "player_moved", data: { x: 10, y: 20 } }
                                │
5. Servidor envía   → { event: "score_update", data: { p1: 3, p2: 1 } }
                                │
6. Cliente envía    ← { event: "key_press", data: { key: "ArrowUp" } }
```

---

## Producción vs Desarrollo

### Tabla Comparativa

| Aspecto | Desarrollo | Producción |
|---|---|---|
| **Dockerfiles** | `Dockerfile.dev` | `Dockerfile` |
| **Hot-reload** | ✅ Sí (volúmenes) | ❌ No |
| **Source maps** | ✅ Sí | ❌ No |
| **node_modules** | Todas las deps | Solo producción |
| **Build** | No compila | Multi-stage build |
| **Tamaño imagen** | Grande (~300MB) | Pequeño (~80MB) |
| **Velocidad startup** | Lento (npm install) | Rápido |
| **Debug** | Fácil | Difícil |
| **Seguridad** | Baja | Alta |
| **SSL** | Auto-firmado | Certificado real |

### En el docker-compose.yml

Actualmente usamos **desarrollo** (observa los `Dockerfile.dev`):

```yaml
frontend:
  build:
    dockerfile: Dockerfile.dev     # ← Desarrollo
  volumes:
    - ./frontend:/app              # ← Hot-reload
```

Para producción, cambiaríamos a:

```yaml
frontend:
  build:
    dockerfile: Dockerfile         # ← Producción
  # Sin volúmenes (no hay hot-reload en producción)
```

Normalmente se tienen **dos archivos compose**: `docker-compose.yml` (desarrollo) y `docker-compose.prod.yml` (producción).

---

## SSL/TLS en el Proxy

### ¿Qué es SSL/TLS?

**SSL/TLS** cifra la comunicación entre el navegador y el servidor. Sin él, cualquiera que intercepte el tráfico puede leer los datos (contraseñas, tokens, etc.).

```
Sin SSL:
  Navegador ──── "contraseña123" ────► Servidor
  Hacker: "¡La vi! Es contraseña123" 👀

Con SSL (HTTPS):
  Navegador ──── "x8f#k2@mP..." ────► Servidor
  Hacker: "No entiendo nada" 🤷
```

### Cómo lo implementamos

En el `Dockerfile` del proxy:

```dockerfile
# Generar certificado auto-firmado para desarrollo
RUN openssl req -x509 -nodes -days 365 \
    -subj "/CN=localhost" \
    -newkey rsa:2048 \
    -keyout /etc/ssl/privkey.pem \      # Clave privada
    -out /etc/ssl/fullchain.pem          # Certificado público
```

En `nginx.conf`:

```nginx
server {
    listen 8443 ssl;                          # Escuchar en 8443 con SSL
    ssl_certificate /etc/ssl/fullchain.pem;   # Certificado
    ssl_certificate_key /etc/ssl/privkey.pem;  # Clave privada
    ssl_protocols TLSv1.2 TLSv1.3;           # Solo protocolos modernos
    ssl_ciphers HIGH:!aNULL:!MD5;             # Cifrados fuertes
}
```

### Auto-firmado vs Certificado Real

| | Auto-firmado (desarrollo) | Certificado Real (producción) |
|---|---|---|
| **Gratis** | ✅ | ✅ (Let's Encrypt) |
| **Navegador confía** | ❌ (advertencia) | ✅ |
| **Cifrado** | ✅ Igual de seguro | ✅ |
| **Uso** | Desarrollo local | Producción |

> Al acceder a `https://localhost:8443`, tu navegador mostrará "Esta conexión no es segura". Es normal en desarrollo. Haz click en "Avanzado" → "Continuar".

---

## ¿Por qué Microservicios?

### Ventajas

```
1. INDEPENDENCIA
   Cada servicio se puede:
   - Desarrollar independientemente
   - Desplegar independientemente  
   - Escalar independientemente
   
   Si "monitor" necesita más recursos, escalamos solo monitor.

2. TECNOLOGÍA FLEXIBLE
   Cada servicio puede usar:
   - Diferente lenguaje (Node, Python, Go...)
   - Diferentes dependencias
   - Diferente versión de Node
   
   prueba usa node:20-alpine, monitor usa node:20-slim.

3. RESILIENCIA
   Si "prueba" se cae:
   - El frontend sigue funcionando
   - La API sigue respondiendo
   - Solo "prueba" está caído
   
   En un monolito, si algo falla, TODO falla.

4. EQUIPOS
   Varios desarrolladores pueden trabajar en
   servicios diferentes SIN interferir.
```

### Desventajas

```
1. COMPLEJIDAD
   - Más archivos de configuración
   - Networking entre servicios
   - Debugging más difícil (logs distribuidos)

2. OVERHEAD
   - Cada contenedor consume memoria
   - Comunicación por red (más lento que llamada local)
   - Más infraestructura que mantener
```

### ¿Cuándo usar microservicios?

```
✅ Proyecto grande con múltiples funcionalidades
✅ Equipo grande (varios desarrolladores)
✅ Necesidad de escalar partes independientemente
✅ Proyecto educativo como ft_transcendence 😉

❌ Proyecto pequeño (usa un monolito)
❌ Equipo de 1-2 personas
❌ MVP o prototipo rápido
```

---

## Estructura de Archivos

```
ft_transcendence/
├── docker-compose.yml          # ← Orquestación de TODOS los contenedores
├── Makefile                    # ← Comandos simplificados
│
├── frontend/                   # ← CONTENEDOR: Frontend
│   ├── Dockerfile              #    Build de producción (multi-stage → Nginx)
│   ├── Dockerfile.dev          #    Build de desarrollo (Vite hot-reload)
│   ├── package.json            #    Dependencias
│   ├── vite.config.ts          #    Config de Vite
│   ├── tsconfig.json           #    Config de TypeScript
│   └── src/                    #    Código fuente React
│       ├── App.tsx
│       ├── main.tsx
│       ├── components/
│       ├── pages/
│       └── lib/
│
├── backend/
│   ├── proxy/                  # ← CONTENEDOR: Proxy
│   │   ├── Dockerfile          #    Nginx + SSL
│   │   └── nginx.conf          #    Configuración de enrutamiento
│   │
│   ├── gateway/                # ← CONTENEDOR: Gateway
│   │   ├── Dockerfile          #    Build producción
│   │   ├── Dockerfile.dev      #    Build desarrollo
│   │   ├── package.json
│   │   └── src/
│   │       ├── config/         #    Configuración (main.ts)
│   │       └── routes/         #    Rutas de la API
│   │
│   └── services/
│       ├── health/             # ← CONTENEDOR: Health
│       │   ├── Dockerfile
│       │   ├── Dockerfile.dev
│       │   ├── package.json
│       │   └── src/
│       │
│       ├── monitor/            # ← CONTENEDOR: Monitor
│       │   ├── Dockerfile
│       │   ├── Dockerfile.dev
│       │   ├── package.json
│       │   └── src/
│       │
│       └── prueba/             # ← CONTENEDOR: Prueba
│           ├── Dockerfile
│           ├── Dockerfile.dev
│           ├── package.json
│           └── src/
│
└── shared/                     # Tipos compartidos entre servicios
    └── types.ts
```

---

## Cómo Añadir un Nuevo Servicio

Supongamos que quieres añadir un servicio llamado `auth` (autenticación):

### 1. Crear la carpeta del servicio

```bash
mkdir -p backend/services/auth/src
```

### 2. Crear package.json

```json
{
  "name": "auth-service",
  "version": "1.0.0",
  "scripts": {
    "dev": "tsx watch src/main.ts",
    "build": "tsc",
    "start": "node dist/main.js"
  },
  "dependencies": {
    "express": "^4.18.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "tsx": "^4.0.0"
  }
}
```

### 3. Crear Dockerfile.dev

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npm install && npm run dev"]
```

### 4. Crear Dockerfile (producción)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist /app/dist
COPY package*.json ./
RUN npm install --omit=dev
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### 5. Crear src/main.ts

```typescript
import express from 'express';

const app = express();
const PORT = 3000;

app.get('/health', (req, res) => {
  res.json({ service: 'auth', status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`);
});
```

### 6. Añadir al docker-compose.yml

```yaml
services:
  # ... servicios existentes ...
  
  auth:
    build:
      context: ./backend/services/auth
      dockerfile: Dockerfile.dev
    container_name: auth
    volumes:
      - ./backend/services/auth:/app
      - /app/node_modules
    networks:
      - service-net            # O la red que necesite
```

### 7. Levantar

```bash
make all
# O:
docker compose up --build -d
```

### 8. Verificar

```bash
docker compose ps              # Ver que auth está running
docker compose logs auth       # Ver los logs
docker exec gateway curl http://auth:3000/health  # Probar desde gateway
```

---

## Resumen Final

```
┌──────────────────────────────────────────────────────────┐
│                   ft_transcendence                        │
│                                                          │
│  6 contenedores Docker orquestados con Docker Compose    │
│                                                          │
│  ENTRADA:  Proxy (Nginx + HTTPS + SSL)                   │
│  UI:       Frontend (React + Vite + TypeScript)          │
│  API:      Gateway (Express + Socket.io)                 │
│  SALUD:    Health (estado del sistema)                   │
│  MÉTRICAS: Monitor (monitoreo de servicios)              │
│  TEST:     Prueba (servicio de prueba)                   │
│                                                          │
│  3 redes aisladas para seguridad:                        │
│    frontend-net → proxy ↔ frontend                       │
│    backend-net  → proxy ↔ gateway ↔ health               │
│    service-net  → gateway ↔ monitor ↔ prueba             │
│                                                          │
│  Hot-reload en desarrollo con volúmenes                  │
│  Multi-stage builds para producción optimizada           │
│                                                          │
│  Un comando para todo: make all                          │
│  Un comando para limpiar: make fclean                    │
└──────────────────────────────────────────────────────────┘
```

### Documentación Relacionada

| Documento | Contenido |
|---|---|
| [README.md](./README.md) | Docker básico, Dockerfiles, comandos |
| [DOCKER_COMPOSE.md](./DOCKER_COMPOSE.md) | Docker Compose, yml, Makefile |
| [EXERCISES.md](./EXERCISES.md) | Ejercicios prácticos |
| [NETWORKING.md](./NETWORKING.md) | Redes Docker, proxy, puertos |
| **PROJECT_ARCHITECTURE.md** | Este archivo — Arquitectura completa |

### Documentación del Proyecto General

| Documento | Contenido |
|---|---|
| `docs/DOCKER.md` | Docker específico del proyecto |
| `docs/PROXY.md` | Configuración del proxy |
| `docs/MICROSERVICES.md` | Detalles de microservicios |
| `docs/GATEWAY.md` | API Gateway |
| `docs/WEBSOCKET.md` | WebSockets |
| `docs/SEGURIDAD.md` | Seguridad |

---

> **¡Felicidades!** Si has leído toda esta documentación, ya entiendes la arquitectura Docker de ft_transcendence. Ahora ve a [EXERCISES.md](./EXERCISES.md) y practica.

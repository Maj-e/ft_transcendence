# 🌐 Docker Networking — Guía Completa

> **Nivel:** 0 (sin experiencia previa)
> **Prerequisito:** Haber leído [README.md](./README.md) y [DOCKER_COMPOSE.md](./DOCKER_COMPOSE.md)
> **Objetivo:** Entender cómo los contenedores se comunican entre sí y con el mundo exterior.

---

## Tabla de Contenidos

1. [¿Cómo se Comunican los Contenedores?](#cómo-se-comunican-los-contenedores)
2. [Tipos de Redes en Docker](#tipos-de-redes-en-docker)
3. [DNS Interno de Docker](#dns-interno-de-docker)
4. [Port Mapping (Mapeo de Puertos)](#port-mapping-mapeo-de-puertos)
5. [Redes en Nuestro Proyecto](#redes-en-nuestro-proyecto)
6. [Flujo Completo de una Petición](#flujo-completo-de-una-petición)
7. [Proxy Inverso (Reverse Proxy)](#proxy-inverso-reverse-proxy)
8. [WebSockets](#websockets)
9. [Comandos de Networking](#comandos-de-networking)
10. [Seguridad de Red](#seguridad-de-red)
11. [Troubleshooting de Red](#troubleshooting-de-red)

---

## ¿Cómo se Comunican los Contenedores?

Por defecto, cada contenedor está **aislado**. No puede hablar con otros contenedores ni con tu máquina. Para que se comuniquen, necesitamos **redes Docker**.

### Analogía

Piensa en los contenedores como **edificios** en una ciudad:

```
Sin redes:
  Cada edificio está en una isla separada. No hay puentes.
  
Con redes:
  Los puentes (redes) conectan edificios específicos.
  Solo los edificios conectados por el mismo puente pueden verse.
```

---

## Tipos de Redes en Docker

### 1. Bridge (Puente) — La que más usamos

```
┌──────────────────────────────────────────┐
│           Red Bridge "mi-red"            │
│                                          │
│  ┌──────────┐       ┌──────────┐        │
│  │Container │ ←───→ │Container │        │
│  │    A     │       │    B     │        │
│  │ 172.18.  │       │ 172.18.  │        │
│  │  0.2     │       │  0.3     │        │
│  └──────────┘       └──────────┘        │
│                                          │
│         Docker asigna IPs               │
│         automáticamente                 │
└──────────────────────────────────────────┘
```

- **Qué es:** Red virtual interna de Docker
- **Cuándo usar:** Cuando contenedores necesitan hablar entre sí (99% de los casos)
- **Nuestro proyecto:** Todas nuestras redes son bridge
- **DNS:** Los contenedores se encuentran por nombre (no por IP)

```yaml
# En docker-compose.yml
networks:
  frontend-net:
    driver: bridge      # ← Este es el tipo
```

### 2. Host

```
┌─────────────────────────────────┐
│         Tu máquina (host)        │
│                                  │
│  ┌──────────┐                    │
│  │Container │ usa la misma IP    │
│  │    A     │ que tu máquina     │
│  │ (tu IP)  │                    │
│  └──────────┘                    │
│                                  │
└─────────────────────────────────┘
```

- **Qué es:** El contenedor usa la red de tu máquina directamente
- **Cuándo usar:** Cuando necesitas máximo rendimiento de red (raro)
- **Limitación:** No hay aislamiento. El contenedor es como un programa más en tu máquina
- **Nuestro proyecto:** No la usamos

```bash
docker run --network host mi-app
```

### 3. None (Ninguna)

```
┌──────────┐
│Container │  Sin conexión de red
│    A     │  Solo localhost
│ (aislado)│
└──────────┘
```

- **Qué es:** Sin red. El contenedor no tiene ninguna conexión de red.
- **Cuándo usar:** Por seguridad extrema o para procesamiento offline
- **Nuestro proyecto:** No la usamos

```bash
docker run --network none mi-app
```

### Comparación

| Tipo | Aislamiento | Comunicación | Rendimiento | Uso típico |
|---|---|---|---|---|
| **bridge** | ✅ Alto | Entre contenedores | Bueno | Microservicios |
| **host** | ❌ Ninguno | Con el host | Máximo | Debugging, rendimiento |
| **none** | ✅ Total | Ninguna | N/A | Seguridad, batch jobs |

---

## DNS Interno de Docker

### El Problema
Cada contenedor recibe una IP aleatoria (172.18.0.2, 172.18.0.3, etc.). Las IPs pueden cambiar cada vez que reinicias. ¿Cómo encontrarse?

### La Solución: DNS Automático
Docker tiene un **servidor DNS interno** que resuelve nombres de contenedores a IPs:

```
"frontend"  →  172.18.0.2
"gateway"   →  172.19.0.3
"health"    →  172.19.0.4
```

### ¿Cómo funciona?

```yaml
# docker-compose.yml
services:
  frontend:            # ← Este NOMBRE es el hostname DNS
    container_name: frontend
    ...
  gateway:             # ← Este NOMBRE es el hostname DNS
    container_name: gateway
    ...
```

Dentro de un contenedor, puedes usar el nombre del servicio como si fuera un dominio:

```bash
# Dentro del contenedor "proxy":
curl http://frontend:80      # Funciona! Docker resuelve "frontend" a su IP
curl http://gateway:3000     # Funciona! Docker resuelve "gateway" a su IP
```

### En nuestro nginx.conf:

```nginx
# El proxy usa nombres de servicio, no IPs:
location / {
    proxy_pass http://frontend:80;       # "frontend" se resuelve automáticamente
}

location /api/ {
    proxy_pass http://gateway:3000;      # "gateway" se resuelve automáticamente
}
```

### ⚠️ Importante: Solo funciona dentro de la misma red

```
frontend-net:  frontend, proxy     → pueden verse por nombre
backend-net:   proxy, gateway      → pueden verse por nombre
service-net:   gateway, monitor    → pueden verse por nombre

frontend → gateway?  ❌ No están en la misma red
monitor → frontend?  ❌ No están en la misma red
```

---

## Port Mapping (Mapeo de Puertos)

### El Concepto

Los contenedores tienen sus propios puertos **internos**. Para acceder desde tu navegador (fuera de Docker), necesitas **mapear** un puerto del host a un puerto del contenedor.

```
Tu navegador
     │
     │ https://localhost:8443
     ▼
┌─────────┐
│  HOST    │     Puerto 8443 del host
│ (tu PC)  │────────────────────┐
└─────────┘                     │
                                ▼
                    ┌───────────────────┐
                    │  proxy container  │
                    │  Puerto 8443      │
                    └───────────────────┘
```

### Sintaxis

```yaml
ports:
  - "HOST:CONTENEDOR"
  - "8443:8443"        # Puerto 8443 en tu PC → Puerto 8443 en el contenedor
  - "8080:80"          # Puerto 8080 en tu PC → Puerto 80 en el contenedor
  - "3001:3000"        # Puerto 3001 en tu PC → Puerto 3000 en el contenedor
```

### En Nuestro Proyecto

```yaml
proxy:
  ports:
    - "8443:8443"      # El ÚNICO puerto expuesto al exterior
```

**Solo el proxy tiene `ports`!** Los demás servicios NO son accesibles directamente desde tu navegador:

```
Tu navegador → ✅ proxy:8443  (tiene port mapping)
Tu navegador → ❌ frontend:80  (NO tiene port mapping)
Tu navegador → ❌ gateway:3000 (NO tiene port mapping)
Tu navegador → ❌ health:3000  (NO tiene port mapping)
```

### ¿Por qué solo el proxy?

**Seguridad.** El proxy es la **puerta de entrada controlada**:
- Maneja HTTPS (cifrado SSL/TLS)
- Decide qué tráfico va a dónde
- Puede añadir headers de seguridad
- Un solo punto de entrada = más fácil de proteger

---

## Redes en Nuestro Proyecto

### Las 3 Redes

```yaml
networks:
  frontend-net:        # Red del frontend
    driver: bridge
  backend-net:         # Red del backend
    driver: bridge
  service-net:         # Red de microservicios
    driver: bridge
```

### Diagrama de Redes

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│   INTERNET (tu navegador)                                        │
│         │                                                        │
│         │ :8443 (HTTPS)                                          │
│         ▼                                                        │
│   ┌──────────┐                                                   │
│   │  PROXY   │ ← Punto de entrada único                         │
│   │ (nginx)  │                                                   │
│   └───┬──┬───┘                                                   │
│       │  │                                                       │
│ ......│..│..............  ......│..│..............                │
│ : frontend-net  :        : backend-net   :                       │
│ :     │  :               :     │         :                       │
│ :     ▼  :               :     ▼         :                       │
│ : ┌──────────┐ :         : ┌──────────┐  :                      │
│ : │ FRONTEND │ :         : │ GATEWAY  │  :                      │
│ : │ (React)  │ :         : │ (Node)   │  :                      │
│ : └──────────┘ :         : └────┬─────┘  :                      │
│ :              :         :      │        :                       │
│ :...............:        : ┌────┴─────┐  :                      │
│                          : │ HEALTH   │  :                      │
│                          : └──────────┘  :                      │
│                          :...............:                       │
│                                │                                 │
│                          ......│.............                    │
│                          : service-net      :                   │
│                          :     │            :                   │
│                          :     ▼            :                   │
│                          : ┌──────────┐    :                    │
│                          : │ GATEWAY  │    :                    │
│                          : │ (también):    :                    │
│                          : └────┬─────┘    :                    │
│                          :   ┌──┴──┐       :                    │
│                          :   ▼     ▼       :                    │
│                          : ┌────┐┌──────┐  :                   │
│                          : │MON.││PRUEBA│  :                   │
│                          : └────┘└──────┘  :                   │
│                          :.................:                    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Tabla de Conectividad

| Desde \ Hacia | frontend | proxy | gateway | health | monitor | prueba |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **frontend** | - | ✅ | ❌ | ❌ | ❌ | ❌ |
| **proxy** | ✅ | - | ✅ | ✅ | ❌ | ❌ |
| **gateway** | ❌ | ✅ | - | ✅ | ✅ | ✅ |
| **health** | ❌ | ✅ | ✅ | - | ❌ | ❌ |
| **monitor** | ❌ | ❌ | ✅ | ❌ | - | ✅ |
| **prueba** | ❌ | ❌ | ✅ | ❌ | ✅ | - |

### ¿Por qué esta separación?

```
Principio: MÍNIMO PRIVILEGIO
─────────────────────────────
Cada servicio solo puede acceder a lo que NECESITA.

✅ El proxy necesita hablar con frontend y gateway → 2 redes
✅ El gateway necesita hablar con microservicios → 2 redes
❌ El frontend NO necesita hablar con monitor → redes separadas
❌ Prueba NO necesita acceder al frontend → redes separadas

Si un atacante compromete "prueba", solo puede alcanzar
servicios en service-net, NO el frontend ni el proxy.
```

---

## Flujo Completo de una Petición

### 1. Cargar la Página Web

```
Navegador                  Proxy                Frontend
    │                        │                      │
    │ GET https://localhost:8443/                    │
    │───────────────────────►│                      │
    │                        │ SSL termination       │
    │                        │ proxy_pass http://frontend:80
    │                        │─────────────────────►│
    │                        │                      │ Devuelve index.html
    │                        │◄─────────────────────│ + JS + CSS
    │◄───────────────────────│                      │
    │                        │                      │
    │ Renderiza React app    │                      │
```

### 2. Llamada a la API

```
Navegador      Proxy           Gateway          Health
    │            │                │                │
    │ GET /api/health             │                │
    │───────────►│                │                │
    │            │ proxy_pass http://gateway:3000   │
    │            │───────────────►│                │
    │            │                │ Procesa la     │
    │            │                │ petición       │
    │            │                │───────────────►│
    │            │                │◄───────────────│
    │            │◄───────────────│                │
    │◄───────────│                │                │
    │            │                │                │
    │ { "status": "ok" }         │                │
```

### 3. WebSocket (Tiempo Real)

```
Navegador      Proxy              Gateway
    │            │                    │
    │ WS /socket.io/                 │
    │───────────►│                   │
    │            │ Upgrade: websocket│
    │            │──────────────────►│
    │            │◄──────────────────│
    │◄───────────│                   │
    │            │                   │
    │ ◄═══════ Conexión bidireccional persistente ═══════►
    │            │                   │
    │ Eventos en tiempo real         │
    │ ◄──────────────────────────────│
```

---

## Proxy Inverso (Reverse Proxy)

### ¿Qué es?

Un servidor que **recibe todas las peticiones** y las redirige al servicio correcto.

```
Sin proxy:
  Navegador → frontend:80       (múltiples puntos de entrada)
  Navegador → gateway:3000      (inseguro, sin HTTPS)
  Navegador → health:3000       (expuesto directamente)

Con proxy:
  Navegador → proxy:8443 → frontend:80     (un solo punto de entrada)
                         → gateway:3000    (HTTPS, seguro)
                                           (health no es accesible directamente)
```

### Nuestro nginx.conf

```nginx
events { }

http {
    # Soporte para WebSocket upgrade
    map $http_upgrade $connection_upgrade {
        default upgrade;
        '' close;
    }
    
    server {
        listen 8443 ssl;                          # Puerto HTTPS
        server_name localhost;

        # Certificados SSL (auto-firmados para desarrollo)
        ssl_certificate /etc/ssl/fullchain.pem;
        ssl_certificate_key /etc/ssl/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;           # Protocolos seguros
        ssl_ciphers HIGH:!aNULL:!MD5;             # Cifrados fuertes

        # Ruta / → Frontend (React)
        location / {
            proxy_pass http://frontend:80;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ruta /api/ → Gateway (API Node.js)
        location /api/ {
            proxy_pass http://gateway:3000;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection $connection_upgrade;
            proxy_buffering off;
        }

        # WebSockets → Gateway
        location /socket.io/ {
            proxy_pass http://gateway:3000/socket.io/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "Upgrade";
            proxy_set_header Host $host;
        }
    }
}
```

### Reglas de Enrutamiento

| URL en el navegador | Dónde va | Por qué |
|---|---|---|
| `https://localhost:8443/` | `frontend:80` | Servir la app React |
| `https://localhost:8443/about` | `frontend:80` | SPA, siempre devuelve index.html |
| `https://localhost:8443/api/health` | `gateway:3000` | Petición API |
| `https://localhost:8443/api/users` | `gateway:3000` | Petición API |
| `https://localhost:8443/socket.io/` | `gateway:3000` | WebSocket |

### SSL/TLS

```
Tu navegador  ══════ HTTPS (cifrado) ══════  Proxy
                                              │
Proxy  ─────────── HTTP (sin cifrar) ─────── Frontend
Proxy  ─────────── HTTP (sin cifrar) ─────── Gateway
```

- El navegador **siempre** habla con HTTPS (cifrado)
- Dentro de Docker, los servicios hablan HTTP (es seguro porque están en una red privada Docker)
- El proxy hace "SSL termination": descifra HTTPS y reenvía como HTTP
- Los certificados son auto-firmados (tu navegador mostrará una advertencia, es normal en desarrollo)

---

## WebSockets

### ¿Qué son?

Una conexión **persistente y bidireccional** entre navegador y servidor. A diferencia de HTTP (pregunta → respuesta), WebSockets permiten que el servidor **envíe datos al navegador en cualquier momento**.

```
HTTP Normal:         WebSocket:
Cliente → Servidor   Cliente ←→ Servidor
Cliente ← Servidor   (conexión abierta permanente)
(conexión cierra)    Servidor puede enviar cuando quiera
```

### ¿Para qué en nuestro proyecto?

- **Juego en tiempo real:** Posiciones de jugadores, disparos, etc.
- **Monitor:** Actualizaciones de estado de servicios en vivo
- **Chat** (si se implementa): Mensajes instantáneos

### Configuración en el Proxy

```nginx
location /socket.io/ {
    proxy_pass http://gateway:3000/socket.io/;
    proxy_http_version 1.1;                    # HTTP/1.1 necesario para upgrade
    proxy_set_header Upgrade $http_upgrade;     # Header para "upgrade" a WebSocket
    proxy_set_header Connection "Upgrade";      # Confirmar el upgrade
    proxy_set_header Host $host;
}
```

El flujo es:
1. Navegador envía petición HTTP con header `Upgrade: websocket`
2. Proxy pasa el upgrade al gateway
3. Gateway acepta y "upgradea" la conexión
4. Ahora es una conexión WebSocket bidireccional

---

## Comandos de Networking

### Ver Redes

```bash
# Listar todas las redes Docker
docker network ls

# Resultado típico de nuestro proyecto:
# NETWORK ID     NAME            DRIVER
# a1b2c3d4e5f6   frontend-net    bridge
# f6e5d4c3b2a1   backend-net     bridge
# 1a2b3c4d5e6f   service-net     bridge
```

### Inspeccionar una Red

```bash
# Ver detalles de una red (qué contenedores están conectados)
docker network inspect frontend-net
```

```json
{
    "Name": "frontend-net",
    "Driver": "bridge",
    "Containers": {
        "abc123...": {
            "Name": "frontend",
            "IPv4Address": "172.18.0.2/16"
        },
        "def456...": {
            "Name": "proxy",
            "IPv4Address": "172.18.0.3/16"
        }
    }
}
```

### Probar Conectividad

```bash
# Hacer ping entre contenedores
docker exec proxy ping -c 2 frontend        # ✅ Misma red
docker exec proxy ping -c 2 gateway          # ✅ Misma red
docker exec frontend ping -c 2 gateway       # ❌ Redes diferentes

# Ver la IP de un contenedor
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' frontend

# Ver las redes de un contenedor
docker inspect -f '{{range $net, $config := .NetworkSettings.Networks}}{{$net}} {{end}}' gateway
# Resultado: backend-net service-net

# Probar conexión HTTP
docker exec proxy curl -s http://frontend:80
docker exec gateway curl -s http://health:3000/api/health
```

### Crear y Gestionar Redes Manualmente

```bash
# Crear una red
docker network create mi-red

# Conectar un contenedor a una red
docker network connect mi-red mi-contenedor

# Desconectar
docker network disconnect mi-red mi-contenedor

# Eliminar red
docker network rm mi-red

# Eliminar redes sin usar
docker network prune
```

---

## Seguridad de Red

### Principios Aplicados en Nuestro Proyecto

#### 1. Mínimo Privilegio

```
✅ Cada contenedor solo accede a las redes que necesita
✅ monitor y prueba NO pueden acceder al frontend
✅ frontend NO puede acceder directamente a la base de datos
```

#### 2. Punto de Entrada Único

```
✅ Solo el proxy tiene puertos expuestos (8443)
✅ Todos los demás servicios son inaccesibles desde fuera
✅ Todo el tráfico pasa por el proxy → fácil de auditar y filtrar
```

#### 3. SSL/TLS

```
✅ Toda comunicación externa va por HTTPS
✅ Certificados SSL en el proxy
✅ Protocolos modernos (TLSv1.2, TLSv1.3)
```

#### 4. Headers de Seguridad

```nginx
# El proxy añade headers informativos:
proxy_set_header X-Real-IP $remote_addr;           # IP real del cliente
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;  # Cadena de proxies
proxy_set_header X-Forwarded-Proto $scheme;         # HTTP o HTTPS
```

### Si un Atacante Compromete un Servicio

```
Escenario: Atacante controla "prueba"

Lo que PUEDE hacer:
  ✅ Hablar con gateway (misma service-net)
  ✅ Hablar con monitor (misma service-net)

Lo que NO puede hacer:
  ❌ Acceder al frontend (red diferente)
  ❌ Acceder al proxy (red diferente)
  ❌ Salir a internet directamente (no tiene port mapping)

→ El daño está CONTENIDO en service-net
```

---

## Troubleshooting de Red

### "Connection refused" entre contenedores

```bash
# 1. Verificar que ambos están en la misma red
docker network inspect nombre-red

# 2. Verificar que el servicio destino está corriendo
docker compose ps

# 3. Verificar que escucha en el puerto correcto
docker exec contenedor-destino netstat -tlnp
# O:
docker exec contenedor-destino ss -tlnp

# 4. Probar conexión desde dentro
docker exec contenedor-origen curl -v http://contenedor-destino:puerto/
```

### "Name resolution failed"

```bash
# Los contenedores se encuentran por nombre SOLO en la misma red
# Verificar en qué redes está cada contenedor:
docker inspect gateway --format '{{json .NetworkSettings.Networks}}' | python3 -m json.tool
```

### "Port already allocated"

```bash
# Otro proceso usa el puerto en tu host
lsof -i :8443
# Matar el proceso o cambiar el puerto en docker-compose.yml
```

### Ver todo el tráfico de red (avanzado)

```bash
# Instalar tcpdump dentro del contenedor
docker exec -it proxy sh -c "apk add tcpdump && tcpdump -i any -n"
```

---

## Resumen Visual

```
                    ┌─────────────────────────┐
                    │     INTERNET/BROWSER     │
                    └───────────┬─────────────┘
                                │
                          :8443 (HTTPS)
                                │
                    ┌───────────▼─────────────┐
                    │       PROXY (nginx)      │
                    │  SSL termination         │
                    │  Enruta por URL path     │
                    └───┬────────────────┬────┘
                        │                │
              /         │        /api/*  │  /socket.io/*
                        │                │
         ┌──────────────▼──┐   ┌────────▼──────────┐
         │   FRONTEND      │   │    GATEWAY         │
         │   (React/Vite)  │   │    (Node.js/API)   │
         │   Puerto 80     │   │    Puerto 3000     │
         └─────────────────┘   └────┬──────┬───────┘
                                    │      │
                              ┌─────▼──┐ ┌─▼────────┐
                              │MONITOR │ │  PRUEBA   │
                              │ :3000  │ │  :3000    │
                              └────────┘ └──────────┘
                              
         También:
         ┌──────────┐
         │ HEALTH   │ (en backend-net, accesible desde proxy/gateway)
         │ :3000    │
         └──────────┘

REDES:
  ━━━ frontend-net: proxy ↔ frontend
  ─── backend-net:  proxy ↔ gateway ↔ health  
  ··· service-net:  gateway ↔ monitor ↔ prueba
```

---

> **Siguiente:** Lee [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md) para ver la arquitectura completa del proyecto.

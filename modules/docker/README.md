# 🐳 Docker — Guía Completa desde Cero

> **Nivel:** 0 (sin experiencia previa)
> **Objetivo:** Entender qué es Docker, por qué existe, y cómo se usa en nuestro proyecto ft_transcendence.

---

## Tabla de Contenidos

1. [¿Qué es Docker?](#qué-es-docker)
2. [Contenedores vs Máquinas Virtuales](#contenedores-vs-máquinas-virtuales)
3. [¿Por qué existe Docker?](#por-qué-existe-docker)
4. [Conceptos Clave](#conceptos-clave)
5. [Instalación](#instalación)
6. [Comandos Esenciales (Cheat Sheet)](#comandos-esenciales-cheat-sheet)
7. [Dockerfile — La Receta](#dockerfile--la-receta)
8. [Nuestros Dockerfiles del Proyecto](#nuestros-dockerfiles-del-proyecto)
9. [Dockerfile vs Dockerfile.dev](#dockerfile-vs-dockerfiledev)
10. [Buenas Prácticas](#buenas-prácticas)
11. [Recursos de Aprendizaje](#recursos-de-aprendizaje)

---

## ¿Qué es Docker?

Docker es una plataforma que permite **empaquetar una aplicación junto con todo lo que necesita para funcionar** (código, librerías, configuración, sistema operativo base) en una unidad llamada **contenedor**.

### Analogía Simple

Imagina que cocinas una receta en tu casa y queda perfecta. Ahora quieres que tu amigo la haga exactamente igual en la suya. En vez de enviarle solo la receta (el código), le envías **toda la cocina** con los ingredientes ya medidos, los utensilios, y el horno configurado. Eso es un contenedor Docker.

```
Sin Docker:
  "En mi computadora funciona" 🤷
  "En la tuya no funciona" 😭

Con Docker:
  "Si funciona en un contenedor, funciona en CUALQUIER LUGAR" ✅
```

---

## Contenedores vs Máquinas Virtuales

```
┌─────────────────────────────┐    ┌─────────────────────────────┐
│      MÁQUINA VIRTUAL        │    │        CONTENEDOR           │
├─────────────────────────────┤    ├─────────────────────────────┤
│  ┌─────┐ ┌─────┐ ┌─────┐   │    │  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │App A│ │App B│ │App C│   │    │  │App A│ │App B│ │App C│   │
│  ├─────┤ ├─────┤ ├─────┤   │    │  ├─────┤ ├─────┤ ├─────┤   │
│  │Libs │ │Libs │ │Libs │   │    │  │Libs │ │Libs │ │Libs │   │
│  ├─────┤ ├─────┤ ├─────┤   │    │  └──┬──┘ └──┬──┘ └──┬──┘   │
│  │ OS  │ │ OS  │ │ OS  │   │    │     │       │       │       │
│  │comp.│ │comp.│ │comp.│   │    │  ┌──┴───────┴───────┴──┐    │
│  └─────┘ └─────┘ └─────┘   │    │  │   Docker Engine     │    │
│  ┌─────────────────────┐    │    │  └─────────┬───────────┘    │
│  │    Hypervisor        │    │    │            │                │
│  └─────────┬───────────┘    │    │  ┌─────────┴───────────┐    │
│  ┌─────────┴───────────┐    │    │  │   Sistema Operativo  │    │
│  │   Sistema Operativo  │    │    │  │       Host           │    │
│  │       Host           │    │    │  └─────────────────────┘    │
│  └─────────────────────┘    │    │                              │
└─────────────────────────────┘    └─────────────────────────────┘
```

| Característica | Máquina Virtual | Contenedor Docker |
|---|---|---|
| **Tamaño** | GBs (incluye OS completo) | MBs (solo la app y sus deps) |
| **Arranque** | Minutos | Segundos |
| **OS** | Cada VM tiene su propio OS | Comparten OS del host |
| **Aislamiento** | Total (hardware virtual) | A nivel de proceso |
| **Rendimiento** | Menor (overhead del hypervisor) | Casi nativo |
| **Uso de RAM** | Alto | Bajo |

**Conclusión:** Los contenedores son más ligeros, rápidos y eficientes. Por eso todo nuestro proyecto corre en contenedores.

---

## ¿Por qué existe Docker?

### El Problema

```
Desarrollador: "Funciona en mi máquina" ✅
Servidor de producción: "No funciona" ❌
Otro desarrollador: "A mí tampoco me funciona" ❌
```

Esto pasa porque cada computadora tiene:
- Diferente sistema operativo (Mac, Linux, Windows)
- Diferentes versiones de Node.js, Python, etc.
- Diferentes librerías instaladas
- Diferente configuración

### La Solución

Docker empaqueta **TODO** junto:

```
Tu Dockerfile dice:
  "Usa Node.js versión 20"
  "Instala estas dependencias"
  "Copia este código"
  "Ejecuta este comando"

→ Resultado: SIEMPRE funciona igual en cualquier máquina
```

---

## Conceptos Clave

### 🖼️ Imagen (Image)

Una imagen es una **plantilla de solo lectura** con instrucciones para crear un contenedor. Piensa en ella como una **foto** de un sistema en un momento dado.

```
Imagen = Receta / Plano / Plantilla
         (no se puede modificar una vez creada)
```

### 📦 Contenedor (Container)

Un contenedor es una **instancia en ejecución** de una imagen. Es como una copia "viva" de la imagen donde tu app está corriendo.

```
Imagen    →  Contenedor
(Plantilla)  (Instancia que corre)

Es como:
Clase     →  Objeto     (en programación)
Plano     →  Casa       (en arquitectura)
Receta    →  Plato      (en cocina)
```

Puedes crear **múltiples contenedores** de la misma imagen:

```
imagen "node:20-alpine"
  ├── contenedor "frontend"    (corriendo)
  ├── contenedor "gateway"     (corriendo)
  └── contenedor "health"      (corriendo)
```

### 📋 Dockerfile

Un archivo de texto con instrucciones paso a paso para **construir una imagen**. Es la receta.

```dockerfile
FROM node:20-alpine    # Empezar desde una imagen base
WORKDIR /app           # Crear y moverse a /app
COPY package.json .    # Copiar archivos
RUN npm install        # Ejecutar comando
CMD ["node", "app.js"] # Comando por defecto al arrancar
```

### 🍰 Capas (Layers)

Cada instrucción en un Dockerfile crea una **capa**. Docker cachea las capas para ser eficiente.

```
FROM node:20-alpine      → Capa 1 (base)
WORKDIR /app             → Capa 2
COPY package.json .      → Capa 3
RUN npm install          → Capa 4 (pesada, se cachea)
COPY . .                 → Capa 5 (cambia frecuentemente)
```

**¿Por qué importa?** Si solo cambias tu código (Capa 5), Docker reutiliza las capas 1-4 del caché. ¡La build es mucho más rápida!

### 🏪 Registry (Registro)

Un almacén de imágenes Docker. El más famoso es **Docker Hub** (como el "GitHub de imágenes Docker").

```
docker pull node:20-alpine    # Descargar imagen de Docker Hub
docker push mi-app:latest     # Subir tu imagen a Docker Hub
```

Imágenes populares en Docker Hub:
- `node:20-alpine` — Node.js (la usamos nosotros)
- `nginx:alpine` — Servidor web Nginx (para proxy y frontend prod)
- `postgres:16` — Base de datos PostgreSQL
- `redis:7` — Cache Redis

---

## Instalación

### Linux (Debian/Ubuntu)

```bash
# Actualizar paquetes
sudo apt-get update

# Instalar Docker
sudo apt-get install docker.io docker-compose-plugin

# Añadir tu usuario al grupo docker (para no usar sudo)
sudo usermod -aG docker $USER

# Reiniciar sesión y verificar
docker --version
docker compose version
```

### Mac

```bash
# Descargar Docker Desktop desde:
# https://www.docker.com/products/docker-desktop/
# O con Homebrew:
brew install --cask docker
```

### Verificar instalación

```bash
docker run hello-world
```

Si ves "Hello from Docker!" — ¡funciona! 🎉

---

## Comandos Esenciales (Cheat Sheet)

### Imágenes

```bash
# Construir imagen desde Dockerfile
docker build -t mi-app .
docker build -t mi-app:v1.0 .         # con tag/versión
docker build -f Dockerfile.dev -t mi-app:dev .  # Dockerfile específico

# Ver imágenes locales
docker images

# Eliminar imagen
docker rmi mi-app
docker rmi -f mi-app                  # forzar

# Descargar imagen de Docker Hub
docker pull node:20-alpine

# Eliminar imágenes sin usar
docker image prune
```

### Contenedores

```bash
# Crear y ejecutar contenedor
docker run mi-app                      # en primer plano
docker run -d mi-app                   # en segundo plano (detached)
docker run -d --name mi-contenedor mi-app  # con nombre
docker run -d -p 8080:80 mi-app       # mapear puerto host:contenedor
docker run -it mi-app sh              # interactivo con terminal

# Ver contenedores
docker ps                             # solo los que están corriendo
docker ps -a                          # todos (incluso los parados)

# Parar contenedor
docker stop mi-contenedor
docker stop $(docker ps -q)           # parar TODOS

# Arrancar contenedor parado
docker start mi-contenedor

# Eliminar contenedor
docker rm mi-contenedor
docker rm -f mi-contenedor            # forzar (incluso si está corriendo)
docker rm $(docker ps -aq)            # eliminar TODOS

# Entrar dentro de un contenedor
docker exec -it mi-contenedor sh      # abrir shell
docker exec -it mi-contenedor bash    # si tiene bash
docker exec mi-contenedor ls /app     # ejecutar un comando

# Ver logs
docker logs mi-contenedor             # todos los logs
docker logs -f mi-contenedor          # seguir logs en tiempo real
docker logs --tail 50 mi-contenedor   # últimas 50 líneas

# Inspeccionar
docker inspect mi-contenedor          # toda la info en JSON
```

### Volúmenes

```bash
# Montar directorio local dentro del contenedor
docker run -v $(pwd):/app mi-app

# Crear volumen nombrado
docker volume create datos
docker volume ls
docker volume rm datos
```

### Limpieza

```bash
# Limpiar TODO lo que no se usa
docker system prune -a --volumes -f

# Ver uso de disco
docker system df
```

### Tabla Resumen Rápida

| Comando | Qué hace |
|---|---|
| `docker build -t nombre .` | Construir imagen |
| `docker run -d nombre` | Ejecutar contenedor |
| `docker ps` | Ver contenedores activos |
| `docker ps -a` | Ver todos los contenedores |
| `docker stop nombre` | Parar contenedor |
| `docker rm nombre` | Eliminar contenedor |
| `docker images` | Ver imágenes |
| `docker rmi nombre` | Eliminar imagen |
| `docker exec -it nombre sh` | Entrar al contenedor |
| `docker logs nombre` | Ver logs |
| `docker system prune -a` | Limpiar todo |

---

## Dockerfile — La Receta

### Instrucciones Principales

```dockerfile
# FROM — Imagen base (SIEMPRE la primera instrucción)
FROM node:20-alpine

# WORKDIR — Directorio de trabajo dentro del contenedor
WORKDIR /app

# COPY — Copiar archivos del host al contenedor
COPY package.json .
COPY . .

# RUN — Ejecutar comando DURANTE la build (construir la imagen)
RUN npm install
RUN apt-get update && apt-get install -y curl

# EXPOSE — Documentar qué puerto usará la app (informativo)
EXPOSE 3000

# ENV — Variable de entorno
ENV NODE_ENV=production

# CMD — Comando por defecto al ARRANCAR el contenedor
CMD ["node", "server.js"]

# ENTRYPOINT — Similar a CMD pero no se sobreescribe fácilmente
ENTRYPOINT ["node"]
```

### ⚠️ RUN vs CMD

```dockerfile
RUN npm install       # Se ejecuta DURANTE la build (crear imagen)
CMD ["node", "app"]   # Se ejecuta CUANDO arranca el contenedor
```

```
docker build ...  →  RUN se ejecuta aquí (build time)
docker run ...    →  CMD se ejecuta aquí (run time)
```

### Multi-stage Build

Técnica para crear imágenes más pequeñas. Se usan múltiples `FROM`:

```dockerfile
# ETAPA 1: Compilar (imagen grande con herramientas de build)
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build         # Genera /app/dist

# ETAPA 2: Producción (imagen pequeña, solo lo necesario)
FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist     # Solo copiar el resultado
COPY package.json .
RUN npm install --omit=dev             # Solo dependencias de producción
CMD ["node", "dist/main.js"]
```

**Resultado:** La imagen final solo tiene el código compilado y las dependencias de producción. Todo lo de la etapa de build (TypeScript, devDependencies, etc.) se descarta.

---

## Nuestros Dockerfiles del Proyecto

En nuestro proyecto, **cada servicio tiene 2 Dockerfiles:**

| Servicio | Dockerfile (producción) | Dockerfile.dev (desarrollo) |
|---|---|---|
| **frontend** | Multi-stage: build + Nginx | Vite dev server con hot-reload |
| **gateway** | Multi-stage: build + Node | ts-node/tsx con hot-reload |
| **health** | Multi-stage: build + Node | ts-node/tsx con hot-reload |
| **monitor** | Multi-stage: build + Node | ts-node/tsx con hot-reload |
| **prueba** | Multi-stage: build + Node | ts-node/tsx con hot-reload |
| **proxy** | Nginx + SSL | (solo tiene uno) |

### Frontend — Producción (`frontend/Dockerfile`)

```dockerfile
# Etapa 1: Compilar React/Vite
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build                    # Genera HTML/CSS/JS estáticos en /dist

# Etapa 2: Servir con Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# SPA fallback: todas las rutas devuelven index.html
RUN printf 'server {\n  listen 80;\n  location / {\n    root /usr/share/nginx/html;\n    try_files $uri $uri/ /index.html;\n  }\n}\n' > /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**¿Qué hace?**
1. Compila la app React con Vite → genera archivos estáticos
2. Copia esos archivos a Nginx (servidor web ultraligero)
3. Configura Nginx para SPA (Single Page Application): cualquier ruta devuelve `index.html`
4. Resultado: Imagen pequeña que solo sirve archivos HTML/CSS/JS

### Frontend — Desarrollo (`frontend/Dockerfile.dev`)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 80
CMD ["sh", "-c", "npm install && npm run dev -- --host 0.0.0.0 --port 80"]
```

**¿Qué hace?**
1. Arranca el servidor de desarrollo de Vite
2. `--host 0.0.0.0` — Acepta conexiones desde fuera del contenedor
3. `--port 80` — Escucha en puerto 80
4. Con volúmenes: los cambios en tu código se reflejan al instante (hot-reload)

### Gateway — Producción (`backend/gateway/Dockerfile`)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build                    # Compila TypeScript a JavaScript

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist /app/dist
COPY package*.json ./
RUN npm install --omit=dev           # Solo dependencias de producción
EXPOSE 3000
CMD ["node", "dist/config/main.js"]
```

### Gateway — Desarrollo (`backend/gateway/Dockerfile.dev`)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npm install && npm run dev"]
```

### Proxy (`backend/proxy/Dockerfile`)

```dockerfile
FROM nginx:alpine

# Crear carpeta para certificados SSL
RUN mkdir -p /etc/ssl

# Generar certificado auto-firmado para desarrollo (HTTPS)
RUN set -eux; \
    for i in 1 2 3; do \
        apk update && apk add --no-cache openssl && break; \
        echo "Retrying apk..."; \
        sleep 2; \
    done; \
    openssl req -x509 -nodes -days 365 \
        -subj "/CN=localhost" \
        -newkey rsa:2048 \
        -keyout /etc/ssl/privkey.pem \
        -out /etc/ssl/fullchain.pem

COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 8081 8443
CMD ["nginx", "-g", "daemon off;"]
```

**¿Qué hace?**
1. Usa Nginx como reverse proxy
2. Genera un certificado SSL auto-firmado para HTTPS
3. Copia la configuración de Nginx que enruta el tráfico
4. Es el **único contenedor expuesto al exterior** (puerto 8443)

### Health / Monitor / Prueba

Todos los microservicios siguen el mismo patrón del gateway:
- **Producción:** Multi-stage build → compila TypeScript → imagen pequeña solo con JS
- **Desarrollo:** Imagen con hot-reload para desarrollo rápido

> **Nota:** `monitor` y `prueba` usan `node:20-slim` en vez de `node:20-alpine` en producción.
> - `alpine` = imagen ultra-pequeña (~5MB) basada en Alpine Linux
> - `slim` = imagen reducida (~70MB) basada en Debian

---

## Dockerfile vs Dockerfile.dev

```
┌─────────────────────────────────────────────────────────┐
│                    PRODUCCIÓN                            │
│                                                          │
│  Dockerfile                                              │
│  ├── Multi-stage build (2 etapas)                        │
│  ├── Compila TypeScript → JavaScript                     │
│  ├── Solo instala dependencias de producción              │
│  ├── Imagen PEQUEÑA y optimizada                         │
│  └── No tiene herramientas de desarrollo                 │
│                                                          │
│  Resultado: Imagen ligera para desplegar                 │
├─────────────────────────────────────────────────────────┤
│                    DESARROLLO                            │
│                                                          │
│  Dockerfile.dev                                          │
│  ├── Una sola etapa                                      │
│  ├── Todas las dependencias (incluido devDependencies)   │
│  ├── Hot-reload (cambios al instante)                    │
│  ├── Volúmenes montan el código local                    │
│  └── Imagen más grande pero más cómoda                   │
│                                                          │
│  Resultado: Desarrollo rápido e interactivo              │
└─────────────────────────────────────────────────────────┘
```

**En nuestro proyecto usamos `Dockerfile.dev`** porque estamos en fase de desarrollo (ver `docker-compose.yml`).

---

## Buenas Prácticas

### 1. Ordenar instrucciones para aprovechar caché

```dockerfile
# ✅ BIEN — package.json cambia poco, se cachea npm install
COPY package*.json ./
RUN npm install
COPY . .

# ❌ MAL — Cualquier cambio en código invalida el caché de npm install
COPY . .
RUN npm install
```

### 2. Usar `.dockerignore`

Crear un archivo `.dockerignore` para no copiar archivos innecesarios:

```
node_modules
dist
.git
.env
*.md
```

### 3. Usar imágenes Alpine

```dockerfile
FROM node:20-alpine    # ~50MB
# en vez de
FROM node:20           # ~350MB
```

### 4. Un proceso por contenedor

```
✅ Un contenedor = un servicio (frontend, gateway, health, etc.)
❌ Un contenedor con frontend + backend + base de datos
```

### 5. No correr como root

```dockerfile
# Crear usuario sin privilegios
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
```

---

## Recursos de Aprendizaje

### 📖 Documentación Oficial
- [Docker Docs](https://docs.docker.com/) — Documentación oficial
- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/) — Referencia completa de instrucciones
- [Docker Hub](https://hub.docker.com/) — Registro de imágenes

### 🎥 Videos (YouTube)
- **TechWorld with Nana** — [Docker Tutorial for Beginners](https://www.youtube.com/watch?v=3c-iBn73dDE) (3h, completo)
- **NetworkChuck** — [you need to learn Docker RIGHT NOW!!](https://www.youtube.com/watch?v=eGz9DS-aIeY) (entretenido y práctico)
- **Fireship** — [Docker in 100 Seconds](https://www.youtube.com/watch?v=Gjnup-PuquQ) (resumen ultra-rápido)
- **Pelado Nerd** — [Docker en 10 minutos](https://www.youtube.com/watch?v=CV_Uf3Dq-EU) (en español)

### 🎮 Práctica
- [Play with Docker](https://labs.play-with-docker.com/) — Docker en el navegador, sin instalar nada
- [Docker Getting Started Tutorial](https://docs.docker.com/get-started/)

---

## Archivos Relacionados del Proyecto

| Archivo | Descripción |
|---|---|
| `docker-compose.yml` | Orquestación de todos los contenedores |
| `Makefile` | Comandos simplificados (`make all`, `make fclean`) |
| `frontend/Dockerfile` | Build de producción del frontend |
| `frontend/Dockerfile.dev` | Build de desarrollo del frontend |
| `backend/proxy/Dockerfile` | Nginx reverse proxy con SSL |
| `backend/proxy/nginx.conf` | Configuración de enrutamiento |
| `backend/gateway/Dockerfile` | Build producción del API gateway |
| `backend/gateway/Dockerfile.dev` | Build desarrollo del API gateway |
| `backend/services/*/Dockerfile` | Build producción de cada microservicio |
| `backend/services/*/Dockerfile.dev` | Build desarrollo de cada microservicio |

---

> **Siguiente:** Lee [DOCKER_COMPOSE.md](./DOCKER_COMPOSE.md) para entender cómo orquestamos todos estos contenedores juntos.

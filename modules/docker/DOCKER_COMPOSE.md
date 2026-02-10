# 🎼 Docker Compose — Orquestación de Contenedores

> **Nivel:** 0 (sin experiencia previa)
> **Prerequisito:** Haber leído [README.md](./README.md) (Docker básico)
> **Objetivo:** Entender cómo Docker Compose levanta todos los servicios de nuestro proyecto juntos.

---

## Tabla de Contenidos

1. [¿Qué es Docker Compose?](#qué-es-docker-compose)
2. [¿Por qué lo necesitamos?](#por-qué-lo-necesitamos)
3. [Sintaxis de docker-compose.yml](#sintaxis-de-docker-composeyml)
4. [Nuestro docker-compose.yml Línea por Línea](#nuestro-docker-composeyml-línea-por-línea)
5. [Redes (Networks)](#redes-networks)
6. [Volúmenes para Hot-Reload](#volúmenes-para-hot-reload)
7. [Comandos de Docker Compose](#comandos-de-docker-compose)
8. [El Makefile del Proyecto](#el-makefile-del-proyecto)
9. [Troubleshooting](#troubleshooting)

---

## ¿Qué es Docker Compose?

Docker Compose es una herramienta para **definir y ejecutar aplicaciones multi-contenedor**. En vez de ejecutar `docker run` seis veces (una por cada servicio), escribes un archivo YAML y con **un solo comando** levantas todo.

### Analogía

```
Sin Docker Compose:
  docker run frontend...
  docker run gateway...
  docker run health...
  docker run proxy...
  docker run monitor...
  docker run prueba...
  + configurar redes manualmente
  + configurar volúmenes manualmente
  = 😰 Mucho trabajo y fácil equivocarse

Con Docker Compose:
  docker compose up
  = 😎 Todo levantado, conectado y funcionando
```

Es como un **director de orquesta**: cada músico (contenedor) toca su instrumento, pero el director (Compose) los coordina para que suenen juntos.

---

## ¿Por qué lo necesitamos?

Nuestro proyecto tiene **6 servicios** que necesitan:

1. **Construirse** desde diferentes Dockerfiles
2. **Conectarse** entre ellos por redes específicas
3. **Compartir archivos** con el host para desarrollo
4. **Mapear puertos** para acceder desde el navegador
5. **Configurar variables** de entorno

Docker Compose gestiona **todo esto** en un solo archivo: `docker-compose.yml`.

---

## Sintaxis de docker-compose.yml

### Estructura General

```yaml
services:          # Define los contenedores
  nombre-servicio:
    build:         # Cómo construir la imagen
    container_name: # Nombre del contenedor
    ports:         # Puertos expuestos
    volumes:       # Archivos compartidos
    environment:   # Variables de entorno
    networks:      # Redes a las que conectarse

networks:          # Define las redes
  nombre-red:
    driver: bridge
```

### Propiedades de un Servicio

| Propiedad | Descripción | Ejemplo |
|---|---|---|
| `build.context` | Directorio con el Dockerfile | `./frontend` |
| `build.dockerfile` | Qué Dockerfile usar | `Dockerfile.dev` |
| `container_name` | Nombre fijo del contenedor | `frontend` |
| `ports` | Mapear puerto host:contenedor | `"8443:8443"` |
| `volumes` | Montar directorios del host | `./frontend:/app` |
| `environment` | Variables de entorno | `NODE_ENV=development` |
| `networks` | Redes del contenedor | `- frontend-net` |
| `depends_on` | Orden de arranque | `- database` |
| `restart` | Política de reinicio | `unless-stopped` |

---

## Nuestro docker-compose.yml Línea por Línea

Aquí está nuestro archivo completo con explicaciones:

```yaml
services:
```
> Sección principal: aquí definimos todos los contenedores.

---

### Servicio: Frontend

```yaml
  frontend:
    build:
      context: ./frontend           # Busca el Dockerfile aquí
      dockerfile: Dockerfile.dev    # Usa la versión de DESARROLLO
    container_name: frontend        # Nombre fijo: "frontend"
    volumes:
      - ./frontend:/app             # ① Monta código local → hot-reload
      - /app/node_modules           # ② Protege node_modules del contenedor
    environment:
      - CHOKIDAR_USEPOLLING=true    # Detectar cambios en archivos (Docker)
    networks:
      - frontend-net                # Solo red del frontend
```

**Explicación detallada:**

- `context: ./frontend` → Docker busca el Dockerfile en la carpeta `frontend/`
- `dockerfile: Dockerfile.dev` → Usa `Dockerfile.dev` (no el de producción)
- `volumes`:
  - `./frontend:/app` → Tu carpeta local `frontend/` se sincroniza con `/app` dentro del contenedor. Cuando editas un archivo, el contenedor lo ve al instante.
  - `/app/node_modules` → Volumen anónimo que **protege** el `node_modules` del contenedor. Sin esto, tu `node_modules` local (que puede tener dependencias de Mac) sobreescribiría el del contenedor (Linux).
- `CHOKIDAR_USEPOLLING=true` → Necesario para que el file-watcher funcione dentro de Docker
- `frontend-net` → Solo puede comunicarse con servicios en esta red (proxy)

---

### Servicio: Gateway (API Gateway)

```yaml
  gateway:
    build:
      context: ./backend/gateway
      dockerfile: Dockerfile.dev
    container_name: gateway
    volumes:
      - ./backend/gateway:/app
      - /app/node_modules
    networks:
      - backend-net                 # Comunicación con proxy
      - service-net                 # Comunicación con microservicios
```

**¿Por qué tiene 2 redes?** El gateway es el intermediario:
- `backend-net` → Recibe peticiones del proxy
- `service-net` → Envía peticiones a los microservicios (monitor, prueba)

---

### Servicio: Health

```yaml
  health:
    build:
      context: ./backend/services/health
      dockerfile: Dockerfile.dev
    container_name: health
    volumes:
      - ./backend/services/health:/app
      - /app/node_modules
    networks:
      - backend-net                 # Accesible desde proxy/gateway
```

---

### Servicio: Proxy (Nginx Reverse Proxy)

```yaml
  proxy:
    build:
      context: ./backend/proxy
      dockerfile: Dockerfile        # ⚠️ Usa Dockerfile normal (no .dev)
    container_name: proxy
    ports:
      - "8443:8443"                 # ⭐ ÚNICO puerto expuesto al exterior
    networks:
      - frontend-net                # Puede hablar con frontend
      - backend-net                 # Puede hablar con gateway/health
```

**Puntos clave:**
- Es el **ÚNICO servicio con `ports`** → Es la puerta de entrada
- `"8443:8443"` → Puerto 8443 de tu máquina = Puerto 8443 del contenedor
- Usa `Dockerfile` normal porque no necesita hot-reload (es solo Nginx config)
- Tiene acceso a 2 redes: puede enrutar tráfico del frontend **y** del backend

---

### Servicio: Monitor

```yaml
  monitor:
    build:
      context: ./backend/services/monitor
      dockerfile: Dockerfile.dev
    container_name: monitor
    volumes:
      - ./backend/services/monitor:/app
      - /app/node_modules
    networks:
      - service-net                 # Solo accesible desde gateway
```

---

### Servicio: Prueba

```yaml
  prueba:
    build:
      context: ./backend/services/prueba
      dockerfile: Dockerfile.dev
    container_name: prueba
    volumes:
      - ./backend/services/prueba:/app
      - /app/node_modules
    networks:
      - service-net                 # Solo accesible desde gateway
```

---

### Redes

```yaml
networks:
  frontend-net:
    name: frontend-net
    driver: bridge
  backend-net:
    name: backend-net
    driver: bridge
  service-net:
    name: service-net
    driver: bridge
```

---

## Redes (Networks)

### ¿Por qué separar en redes?

**Seguridad.** No todos los servicios deben poder hablar con todos.

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  frontend-net                     backend-net                │
│  ┌──────────┐                    ┌──────────┐                │
│  │ frontend │◄──── proxy ──────►│ gateway  │                │
│  └──────────┘     ┌──────┐      └────┬─────┘                │
│                   │proxy │       ┌────┴─────┐                │
│                   └──────┘       │ health   │                │
│                                  └──────────┘                │
│                                                              │
│                        service-net                           │
│                   ┌──────────┐                               │
│                   │ gateway  │ (también en service-net)       │
│                   └────┬─────┘                               │
│                   ┌────┴─────────────┐                       │
│               ┌───┴────┐      ┌──────┴──┐                    │
│               │monitor │      │ prueba  │                    │
│               └────────┘      └─────────┘                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### Tabla de Acceso

| Servicio | frontend-net | backend-net | service-net |
|---|:---:|:---:|:---:|
| **frontend** | ✅ | ❌ | ❌ |
| **proxy** | ✅ | ✅ | ❌ |
| **gateway** | ❌ | ✅ | ✅ |
| **health** | ❌ | ✅ | ❌ |
| **monitor** | ❌ | ❌ | ✅ |
| **prueba** | ❌ | ❌ | ✅ |

### ¿Qué significa esto?

- `frontend` **NO puede** hablar directamente con `gateway` (están en redes diferentes)
- `monitor` **NO puede** hablar directamente con `frontend`
- `proxy` **PUEDE** hablar con `frontend` Y con `gateway` (está en ambas redes)
- `gateway` **PUEDE** hablar con `health`, `monitor` y `prueba`

**Principio:** Cada servicio solo tiene acceso a lo que necesita. Mínimo privilegio = Máxima seguridad.

### ¿Cómo se comunican?

Dentro de una misma red Docker, los contenedores se encuentran **por nombre**:

```
# Dentro del proxy (nginx.conf):
proxy_pass http://frontend:80;      # "frontend" resuelve a la IP del contenedor
proxy_pass http://gateway:3000;     # "gateway" resuelve a la IP del contenedor
```

Docker tiene un **DNS interno** que resuelve nombres de contenedores a IPs automáticamente. No necesitas saber la IP, solo el nombre del servicio.

---

## Volúmenes para Hot-Reload

### ¿Qué es Hot-Reload?

Cuando cambias un archivo en tu editor, la app se actualiza **automáticamente** sin reiniciar nada. Es esencial para desarrollo.

### ¿Cómo funciona con Docker?

```yaml
volumes:
  - ./frontend:/app          # Sincroniza tu directorio local con el contenedor
  - /app/node_modules        # Pero NO sincroniza node_modules
```

```
Tu máquina (host)                    Contenedor
┌─────────────────┐                 ┌─────────────────┐
│ ./frontend/     │ ←── sync ────→ │ /app/            │
│   src/          │                 │   src/           │
│   package.json  │                 │   package.json   │
│   node_modules/ │ ←── NO sync    │   node_modules/  │ (del contenedor)
└─────────────────┘                 └─────────────────┘
```

### ¿Por qué excluir node_modules?

```yaml
- /app/node_modules    # Volumen anónimo (no se sincroniza con el host)
```

1. `node_modules` del host puede tener binarios compilados para Mac/Windows
2. `node_modules` del contenedor tiene binarios compilados para Linux
3. Si se mezclan → 💥 errores

El volumen anónimo `/app/node_modules` dice: "usa el node_modules QUE INSTALÓ el contenedor, no el del host".

### Flujo de Desarrollo

```
1. Editas src/App.tsx en VS Code
2. El volumen sincroniza el cambio al contenedor
3. Vite (dentro del contenedor) detecta el cambio
4. Vite recompila y actualiza el navegador
5. Ves el cambio al instante 🚀
```

---

## Comandos de Docker Compose

### Comandos Esenciales

```bash
# Levantar todos los servicios (construir si es necesario)
docker compose up                    # en primer plano (ves los logs)
docker compose up -d                 # en segundo plano (detached)
docker compose up --build            # forzar reconstrucción de imágenes
docker compose up --build -d         # reconstruir y en segundo plano

# Parar servicios
docker compose down                  # parar y eliminar contenedores
docker compose down -v               # + eliminar volúmenes
docker compose down --rmi all        # + eliminar imágenes

# Ver estado
docker compose ps                    # contenedores del proyecto
docker compose logs                  # logs de todos los servicios
docker compose logs frontend         # logs solo del frontend
docker compose logs -f gateway       # seguir logs del gateway en tiempo real
docker compose logs --tail 20        # últimas 20 líneas de cada servicio

# Construir imágenes sin levantar
docker compose build
docker compose build frontend        # solo reconstruir frontend

# Ejecutar comando en un servicio
docker compose exec frontend sh      # abrir shell en frontend
docker compose exec gateway ls /app  # listar archivos en gateway

# Reiniciar un servicio
docker compose restart frontend
docker compose restart               # reiniciar todos

# Escalar servicios (crear múltiples instancias)
docker compose up --scale prueba=3   # 3 instancias de prueba
```

### Tabla Resumen

| Comando | Qué hace |
|---|---|
| `docker compose up -d` | Levantar todo en segundo plano |
| `docker compose up --build -d` | Reconstruir y levantar |
| `docker compose down` | Parar y eliminar todo |
| `docker compose ps` | Ver estado de servicios |
| `docker compose logs -f gateway` | Ver logs del gateway en vivo |
| `docker compose exec frontend sh` | Entrar al contenedor frontend |
| `docker compose restart` | Reiniciar todos los servicios |
| `docker compose build` | Reconstruir imágenes |

---

## El Makefile del Proyecto

El `Makefile` simplifica los comandos de Docker Compose:

### `make all`

```makefile
all:
	docker compose -f $(COMPOSE_FILE) up --build -d
	@$(MAKE) install-local
```

**¿Qué hace?**
1. `docker compose up --build -d` → Construye imágenes y levanta todos los contenedores
2. `install-local` → Instala `node_modules` locales para que VS Code IntelliSense funcione

```makefile
install-local:
	@echo "📦 Instalando dependencias locales para VS Code..."
	@cd frontend && npm install --silent 2>/dev/null || npm install
	@cd backend/gateway && npm install --silent 2>/dev/null || npm install
	@echo "✅ Dependencias locales instaladas"
```

> **¿Por qué instalar localmente?** Los contenedores tienen sus propios `node_modules`, pero VS Code necesita los módulos en tu máquina para autocompletado, tipos TypeScript, etc.

---

### `make clean`

```makefile
clean:
	docker compose -f $(COMPOSE_FILE) down
```

Parar y eliminar contenedores. Rápido y limpio.

---

### `make fclean`

```makefile
fclean:
	# Detener y eliminar contenedores
	docker stop $(docker ps -aq)
	docker rm -f $(docker ps -aq)

	# Eliminar imágenes
	docker rmi -f $(docker images -q)

	# Eliminar volúmenes
	docker volume rm $(docker volume ls -q)

	# Limpiar sistema completo
	docker system prune -a --volumes -f
	docker builder prune -a -f

	# Bajar compose
	docker compose down --rmi all --volumes --remove-orphans

	# Ver estado
	docker system df

	# Borrar node_modules y dist locales
	rm -rf backend/node_modules frontend/node_modules
	rm -rf backend/dist frontend/dist
	rm -f backend/package-lock.json frontend/package-lock.json
```

**⚠️ CUIDADO:** `make fclean` borra **TODO** Docker de tu máquina:
- Todos los contenedores (no solo los del proyecto)
- Todas las imágenes
- Todos los volúmenes
- Todos los caches de build

Úsalo solo cuando necesites un reset completo.

---

### `make restart`

```makefile
restart: clean
	docker compose -f $(COMPOSE_FILE) up -d
```

Equivalente a parar y volver a levantar (sin reconstruir imágenes).

---

### Resumen de Comandos Make

| Comando | Cuándo usarlo |
|---|---|
| `make all` | **Primera vez** o cuando cambias Dockerfile/dependencias |
| `make clean` | Parar el proyecto sin borrar imágenes |
| `make fclean` | Reset total (borra TODO Docker) |
| `make restart` | Reiniciar rápido (sin rebuild) |

### Flujo de Trabajo Diario

```bash
# Empezar a trabajar
make all

# Ver que todo está corriendo
docker compose ps

# Ver logs de un servicio
docker compose logs -f frontend

# Editar código → hot-reload automático

# Terminar de trabajar
make clean

# Algo roto? Reset total
make fclean && make all
```

---

## Troubleshooting

### "Port already in use"

```bash
# Ver qué usa el puerto
lsof -i :8443
# O matarlo
kill -9 $(lsof -ti :8443)
# O bajar todo y volver a subir
make clean && make all
```

### "Cannot connect to the Docker daemon"

```bash
# Docker no está corriendo. Iniciarlo:
sudo systemctl start docker
# O en Mac: abrir Docker Desktop
```

### "No space left on device"

```bash
# Docker acumula caché. Limpiar:
docker system prune -a --volumes -f
# O simplemente:
make fclean
```

### "node_modules issues / Module not found"

```bash
# Eliminar y reconstruir
docker compose down -v              # -v elimina volúmenes (incluyendo node_modules)
docker compose up --build -d
```

### "Changes not reflecting (no hot-reload)"

```bash
# Verificar que los volúmenes están montados
docker compose exec frontend ls /app/src
# Debe mostrar tus archivos locales

# Verificar variable de entorno
docker compose exec frontend env | grep CHOKIDAR
# Debe mostrar CHOKIDAR_USEPOLLING=true
```

### "Container keeps restarting"

```bash
# Ver los logs para saber por qué falla
docker compose logs frontend
docker compose logs --tail 50 gateway
```

---

> **Siguiente:** Lee [NETWORKING.md](./NETWORKING.md) para profundizar en el networking de Docker.

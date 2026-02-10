# 🏋️ Docker — Ejercicios Prácticos

> **Nivel:** 0 → 1
> **Prerequisito:** Haber leído [README.md](./README.md) y [DOCKER_COMPOSE.md](./DOCKER_COMPOSE.md)
> **Objetivo:** Aprender Docker haciendo. Cada ejercicio se construye sobre el anterior.

---

## Tabla de Contenidos

- [Exercise 0: Hello Docker](#exercise-0-hello-docker)
- [Exercise 1: Build a Custom Image](#exercise-1-build-a-custom-image)
- [Exercise 2: Dockerfile for a Node.js App](#exercise-2-dockerfile-for-a-nodejs-app)
- [Exercise 3: Docker Compose with 2 Services](#exercise-3-docker-compose-with-2-services)
- [Exercise 4: Networks and Volumes](#exercise-4-networks-and-volumes)
- [Exercise 5: Debug a Container](#exercise-5-debug-a-container)
- [Bonus: Replicate the Project Architecture](#bonus-replicate-the-project-architecture)

---

## Exercise 0: Hello Docker

**Objetivo:** Verificar que Docker funciona y entender el flujo básico.

### Instrucciones

1. Abre una terminal
2. Ejecuta:

```bash
docker run hello-world
```

3. Lee la salida y responde a estas preguntas:

### Preguntas

- ¿Qué pasos hizo Docker para mostrar el mensaje?
- ¿De dónde descargó la imagen?
- ¿Qué diferencia hay entre una imagen y un contenedor?

### Resultado Esperado

```
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
...
Hello from Docker!
This message shows that your installation appears to be working correctly.
...
```

### Tareas Adicionales

```bash
# Ver que el contenedor se creó (pero ya paró)
docker ps -a

# Ver que la imagen se descargó
docker images

# Eliminar el contenedor
docker rm $(docker ps -aq --filter ancestor=hello-world)

# Ejecutar otra imagen interactiva
docker run -it alpine sh
# Dentro del contenedor:
uname -a          # ¿Qué sistema operativo ves?
cat /etc/os-release
exit
```

---

## Exercise 1: Build a Custom Image

**Objetivo:** Crear tu primera imagen Docker desde un Dockerfile.

### Instrucciones

1. Crea una carpeta para el ejercicio:

```bash
mkdir -p ~/docker-exercises/ex01
cd ~/docker-exercises/ex01
```

2. Crea un archivo `Dockerfile`:

```dockerfile
FROM alpine:latest

# Instalar cowsay (un programa divertido)
RUN apk add --no-cache perl

# Copiar nuestro script
COPY hello.sh /hello.sh
RUN chmod +x /hello.sh

# Comando por defecto
CMD ["/hello.sh"]
```

3. Crea el archivo `hello.sh`:

```bash
#!/bin/sh
echo "================================"
echo "  🐳 Hello from my first image!"
echo "  Built by: $(whoami)"
echo "  Running on: $(uname -s)"
echo "  Date: $(date)"
echo "================================"
```

4. Construye la imagen:

```bash
docker build -t my-first-image .
```

5. Ejecuta un contenedor:

```bash
docker run my-first-image
```

### Resultado Esperado

```
================================
  🐳 Hello from my first image!
  Built by: root
  Running on: Linux
  Date: Mon Feb 09 12:00:00 UTC 2026
================================
```

### Tareas Adicionales

```bash
# Ver tu imagen en la lista
docker images | grep my-first-image

# Ver las capas de la imagen
docker history my-first-image

# Ejecutar con un comando diferente
docker run my-first-image echo "Override!"

# Ejecutar interactivamente
docker run -it my-first-image sh

# Eliminar la imagen
docker rmi my-first-image
```

### Preguntas

- ¿Cuántas capas tiene tu imagen? (`docker history my-first-image`)
- ¿Qué tamaño tiene? (`docker images my-first-image`)
- ¿Qué pasa si cambias `hello.sh` y haces `docker build` otra vez? ¿Usa caché?

---

## Exercise 2: Dockerfile for a Node.js App

**Objetivo:** Crear un Dockerfile para una aplicación real de Node.js (como las de nuestro proyecto).

### Instrucciones

1. Crea la estructura:

```bash
mkdir -p ~/docker-exercises/ex02
cd ~/docker-exercises/ex02
```

2. Crea `package.json`:

```json
{
  "name": "docker-exercise",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  }
}
```

3. Crea `server.js`:

```javascript
const http = require('http');

const PORT = 3000;
const HOST = '0.0.0.0';

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: 'Hello from Docker! 🐳',
      hostname: require('os').hostname(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }));
  } else if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running at http://${HOST}:${PORT}`);
});
```

4. Crea `Dockerfile`:

```dockerfile
# Tu tarea: completa este Dockerfile
# Pistas:
#   - Usa node:20-alpine como imagen base
#   - El directorio de trabajo debe ser /app
#   - Copia package.json primero (para caché de npm install)
#   - Instala dependencias
#   - Copia el resto del código
#   - Expone el puerto 3000
#   - El comando de inicio es npm start

FROM ________
WORKDIR ________
COPY ________ ./
RUN ________
COPY ________
EXPOSE ________
CMD ________
```

5. Construye y ejecuta:

```bash
docker build -t node-app .
docker run -d -p 3000:3000 --name my-node-app node-app
```

6. Prueba:

```bash
# En otra terminal (o el navegador):
curl http://localhost:3000
curl http://localhost:3000/health
```

### Resultado Esperado

```json
{
  "message": "Hello from Docker! 🐳",
  "hostname": "a1b2c3d4e5f6",
  "uptime": 5.123,
  "timestamp": "2026-02-09T12:00:00.000Z"
}
```

### Solución del Dockerfile

<details>
<summary>👀 Ver solución (intenta primero)</summary>

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

</details>

### Tareas Adicionales

```bash
# Ver los logs del servidor
docker logs my-node-app
docker logs -f my-node-app    # En tiempo real

# Hacer varias peticiones y ver los logs
curl http://localhost:3000
curl http://localhost:3000/health
curl http://localhost:3000/nonexistent

# Entrar al contenedor y explorar
docker exec -it my-node-app sh
ls /app
cat /app/package.json
node -v
exit

# Parar y eliminar
docker stop my-node-app
docker rm my-node-app
```

---

## Exercise 3: Docker Compose with 2 Services

**Objetivo:** Orquestar múltiples contenedores con Docker Compose (como en nuestro proyecto).

### Instrucciones

1. Crea la estructura:

```bash
mkdir -p ~/docker-exercises/ex03/api
mkdir -p ~/docker-exercises/ex03/web
cd ~/docker-exercises/ex03
```

2. Crea `api/server.js`:

```javascript
const http = require('http');

const PORT = 3000;
const messages = [
  "Docker is awesome! 🐳",
  "Containers are the future! 📦",
  "Microservices rule! ⚡",
  "DevOps is fun! 🚀"
];

const server = http.createServer((req, res) => {
  res.writeHead(200, { 
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  
  const randomMsg = messages[Math.floor(Math.random() * messages.length)];
  
  res.end(JSON.stringify({
    message: randomMsg,
    service: 'api',
    container: require('os').hostname(),
    timestamp: new Date().toISOString()
  }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`📡 API running on port ${PORT}`);
});
```

3. Crea `api/package.json`:

```json
{
  "name": "api",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": { "start": "node server.js" }
}
```

4. Crea `api/Dockerfile`:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

5. Crea `web/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Docker Compose Exercise</title>
  <style>
    body { 
      font-family: sans-serif; 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      min-height: 100vh;
      background: #1a1a2e;
      color: white;
      margin: 0;
    }
    .container { text-align: center; }
    button {
      padding: 12px 24px;
      font-size: 18px;
      background: #0db7ed;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      margin: 10px;
    }
    button:hover { background: #0a9bd4; }
    #result {
      margin-top: 20px;
      padding: 20px;
      background: #16213e;
      border-radius: 8px;
      min-height: 60px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🐳 Docker Compose Exercise</h1>
    <p>Web container talking to API container</p>
    <button onclick="fetchMessage()">Get Message from API</button>
    <div id="result">Click the button!</div>
  </div>
  <script>
    async function fetchMessage() {
      try {
        // Nota: en producción usarías un proxy, aquí accedemos directo
        const res = await fetch('http://localhost:3001/');
        const data = await res.json();
        document.getElementById('result').innerHTML = `
          <p><strong>${data.message}</strong></p>
          <p>From container: ${data.container}</p>
          <p>Time: ${data.timestamp}</p>
        `;
      } catch (err) {
        document.getElementById('result').textContent = 'Error: ' + err.message;
      }
    }
  </script>
</body>
</html>
```

6. Crea `web/Dockerfile`:

```dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
EXPOSE 80
```

7. Crea `docker-compose.yml` en la raíz del ejercicio:

```yaml
services:
  web:
    build: ./web
    container_name: ex03-web
    ports:
      - "8080:80"
  
  api:
    build: ./api
    container_name: ex03-api
    ports:
      - "3001:3000"
```

8. Levanta todo:

```bash
docker compose up --build -d
```

9. Prueba:

```bash
# Abrir en el navegador:
# http://localhost:8080      (web)
# http://localhost:3001      (api directa)

# O con curl:
curl http://localhost:3001
```

### Resultado Esperado

- `http://localhost:8080` → Página web con botón
- Click en el botón → Muestra mensaje aleatorio de la API
- `http://localhost:3001` → JSON con mensaje de la API

### Limpieza

```bash
docker compose down
```

---

## Exercise 4: Networks and Volumes

**Objetivo:** Añadir redes y volúmenes al ejercicio anterior (como en nuestro proyecto real).

### Instrucciones

1. Usa la carpeta del ejercicio anterior:

```bash
cd ~/docker-exercises/ex03
```

2. Actualiza `docker-compose.yml`:

```yaml
services:
  web:
    build: ./web
    container_name: ex04-web
    ports:
      - "8080:80"
    volumes:
      - ./web:/usr/share/nginx/html    # ← Hot-reload para HTML
    networks:
      - frontend-net

  api:
    build: ./api
    container_name: ex04-api
    ports:
      - "3001:3000"
    volumes:
      - ./api:/app                     # ← Hot-reload para Node
      - /app/node_modules              # ← Proteger node_modules
    networks:
      - frontend-net
      - backend-net

  db:
    image: redis:7-alpine             # ← Imagen preexistente, sin build
    container_name: ex04-db
    networks:
      - backend-net

networks:
  frontend-net:
    name: frontend-net-ex04
    driver: bridge
  backend-net:
    name: backend-net-ex04
    driver: bridge
```

3. Modifica `api/server.js` para usar Redis (opcional, solo si quieres probar la conexión entre servicios por red):

```javascript
const http = require('http');

const PORT = 3000;
let requestCount = 0;

const server = http.createServer((req, res) => {
  requestCount++;
  
  res.writeHead(200, { 
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  
  res.end(JSON.stringify({
    message: `Request #${requestCount} 🐳`,
    service: 'api',
    container: require('os').hostname(),
    timestamp: new Date().toISOString()
  }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`📡 API running on port ${PORT}`);
});
```

4. Levanta:

```bash
docker compose up --build -d
```

5. Verifica las redes:

```bash
# Ver redes creadas
docker network ls

# Inspeccionar una red
docker network inspect frontend-net-ex04

# Ver qué contenedores están en cada red
docker network inspect frontend-net-ex04 --format '{{range .Containers}}{{.Name}} {{end}}'
docker network inspect backend-net-ex04 --format '{{range .Containers}}{{.Name}} {{end}}'
```

6. Prueba hot-reload:

```bash
# Edita web/index.html (cambia el título, por ejemplo)
# Recarga http://localhost:8080 → ¡Cambio inmediato!
```

7. Prueba el aislamiento de redes:

```bash
# Desde el contenedor web, intenta llegar a db
docker exec ex04-web ping -c 2 ex04-db
# ❌ Debería fallar (web no está en backend-net)

# Desde el contenedor api, intenta llegar a db
docker exec ex04-api ping -c 2 ex04-db
# ✅ Debería funcionar (api SÍ está en backend-net)
```

### Resultado Esperado

```bash
$ docker exec ex04-web ping -c 2 ex04-db
ping: bad address 'ex04-db'              # ❌ No puede verlo

$ docker exec ex04-api ping -c 2 ex04-db
PING ex04-db (172.x.x.x): 56 data bytes
64 bytes from 172.x.x.x: seq=0 ttl=64   # ✅ Puede verlo
```

### Preguntas

- ¿Por qué `web` no puede hacer ping a `db`?
- ¿Qué pasaría si pones `web` también en `backend-net`?
- ¿Cuál es la diferencia entre un volumen nombrado y un volumen anónimo?

### Limpieza

```bash
docker compose down -v
```

---

## Exercise 5: Debug a Container

**Objetivo:** Aprender a diagnosticar problemas en contenedores (skill esencial).

### Instrucciones

1. Crea la carpeta:

```bash
mkdir -p ~/docker-exercises/ex05
cd ~/docker-exercises/ex05
```

2. Crea un servidor con un **bug intencional** — `server.js`:

```javascript
const http = require('http');
const fs = require('fs');

const PORT = 3000;

// Bug: intentamos leer un archivo que no existe
const config = JSON.parse(
  fs.readFileSync('/app/config/settings.json', 'utf8')
);

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ config }));
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

3. Crea `package.json`:

```json
{
  "name": "debug-exercise",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": { "start": "node server.js" }
}
```

4. Crea `Dockerfile`:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

5. Construye y ejecuta:

```bash
docker build -t debug-app .
docker run -d --name buggy-container debug-app
```

6. **El contenedor fallará.** Tu misión: encontrar por qué.

### Pasos de Debugging

```bash
# Paso 1: ¿Está corriendo?
docker ps
docker ps -a     # Verlo aunque esté parado

# Paso 2: Ver logs (AQUÍ ESTÁ LA CLAVE)
docker logs buggy-container

# Paso 3: Inspeccionar el contenedor
docker inspect buggy-container | grep -A 5 "State"

# Paso 4: Si necesitas entrar al contenedor (debe estar corriendo)
# Como éste está parado, lo arrancamos con un comando diferente:
docker run -it --name debug-shell debug-app sh

# Dentro del contenedor:
ls /app/
ls /app/config/     # ← ¿Existe?
cat /app/server.js  # ← Ver el código
exit
```

### Solución

<details>
<summary>👀 Ver solución (intenta primero)</summary>

**El problema:** `server.js` intenta leer `/app/config/settings.json` pero ese archivo no existe.

**La solución:** Crear el archivo de configuración:

```bash
mkdir -p config
```

Crea `config/settings.json`:

```json
{
  "appName": "Debug Exercise",
  "version": "1.0.0",
  "debug": true
}
```

```bash
# Eliminar el contenedor fallido
docker rm buggy-container

# Reconstruir con el fix
docker build -t debug-app .
docker run -d -p 3000:3000 --name fixed-container debug-app

# Verificar
docker logs fixed-container
curl http://localhost:3000
```

</details>

### Limpieza

```bash
docker stop fixed-container buggy-container 2>/dev/null
docker rm fixed-container buggy-container debug-shell 2>/dev/null
docker rmi debug-app
```

### Comandos de Debug — Resumen

| Situación | Comando |
|---|---|
| Contenedor no arranca | `docker logs nombre` |
| Ver si está corriendo | `docker ps -a` |
| Entrar dentro | `docker exec -it nombre sh` |
| Ver configuración | `docker inspect nombre` |
| Ver consumo de recursos | `docker stats` |
| Ver procesos dentro | `docker top nombre` |
| Copiar archivo fuera | `docker cp nombre:/app/file.log .` |
| Ver eventos | `docker events` |

---

## Bonus: Replicate the Project Architecture

**Objetivo:** Crear una versión simplificada de la arquitectura de ft_transcendence.

### Arquitectura a Replicar

```
Browser → Proxy (nginx, HTTPS:8443) → Frontend (html)
                                    → API Gateway (:3000) → Service A
                                                          → Service B
```

### Instrucciones

1. Crea la estructura:

```bash
mkdir -p ~/docker-exercises/bonus/{proxy,frontend,gateway,service-a,service-b}
cd ~/docker-exercises/bonus
```

2. Crea cada servicio como un servidor HTTP simple (como en el ex02/ex03)

3. Crea un `nginx.conf` para el proxy que enrute:
   - `/` → `frontend:80`
   - `/api/` → `gateway:3000`

4. Crea un `docker-compose.yml` con las 3 redes:
   - `frontend-net` (proxy + frontend)
   - `backend-net` (proxy + gateway)
   - `service-net` (gateway + service-a + service-b)

5. Haz que gateway llame a service-a y service-b y devuelva el resultado combinado

### Tips

- Mira `backend/proxy/nginx.conf` del proyecto real como referencia
- Usa las mismas redes que el proyecto: `frontend-net`, `backend-net`, `service-net`
- El proxy es el **ÚNICO** servicio con `ports:` expuestos

### Criterios de Éxito

- [ ] `curl https://localhost:8443 -k` devuelve la página web
- [ ] `curl https://localhost:8443/api/ -k` devuelve respuesta del gateway
- [ ] `frontend` no puede llegar a `gateway` directamente
- [ ] `service-a` no puede llegar a `frontend` directamente
- [ ] Hot-reload funciona para todos los servicios

---

## Progreso

| Ejercicio | Concepto | Estado |
|---|---|---|
| Ex 0 | Docker run básico | ⬜ |
| Ex 1 | Build de imagen | ⬜ |
| Ex 2 | Dockerfile Node.js | ⬜ |
| Ex 3 | Docker Compose | ⬜ |
| Ex 4 | Redes y Volúmenes | ⬜ |
| Ex 5 | Debugging | ⬜ |
| Bonus | Arquitectura completa | ⬜ |

> Marca con ✅ cuando completes cada ejercicio.

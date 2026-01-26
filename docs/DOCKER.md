# Transcendance – Dockerización y Acceso Seguro

## Descripción

Transcendance es una aplicación web con frontend en React y backend en NestJS que permite que múltiples usuarios interactúen en tiempo real.
Esta versión está dockerizada y configurada para:

* Servir el frontend y backend en contenedores separados.
* Usar HTTPS seguro mediante un proxy Nginx.
* Soportar WebSockets (`wss`) para comunicación en tiempo real entre clientes.
* Ser accesible desde otros PCs en la misma red sin necesidad de instalar dependencias ni clonar el repositorio.

---

## Arquitectura Docker

Se implementa con **docker-compose** usando tres servicios:

| Servicio | Contenedor    | Función                                        | Puerto externo            |
| -------- | ------------- | ---------------------------------------------- | ------------------------- |
| backend  | NestJS        | API y WebSockets                               | 3000                      |
| frontend | React + Nginx | Archivos estáticos de React servidos por Nginx | 8080 (HTTP)               |
| proxy    | Nginx         | Reverse proxy HTTPS + WSS                      | 8081 (HTTP), 8443 (HTTPS) |

**Red interna:** Todos los servicios están en la misma red Docker `transcendance` para comunicación segura interna.

**HTTPS:** El contenedor `proxy` maneja TLS usando certificados (auto-firmados para desarrollo, Let’s Encrypt para producción) y enruta el tráfico seguro hacia frontend y backend.

---

## Levantar la aplicación

1. Construir y levantar contenedores:

```bash
make
```

2. Comprobar contenedores:

```bash
docker ps
```

* Deben aparecer `transcendance-backend-1`, `transcendance-frontend-1` y `transcendance-proxy-1`.

---

## Acceso a la app

### Desde la máquina host

* Frontend directo (HTTP): `http://localhost:8080`
* Proxy con HTTPS: `https://localhost:8443`
* Backend (solo pruebas): `http://localhost:3000/health`

### Desde otros PCs en la red

1. Averigua la IP de tu máquina que corre Docker (ej. `192.168.1.42`):

```bash
ip a  # Linux/macOS
ipconfig  # Windows
```

2. Accede desde cualquier navegador de la red:

* Frontend directo (HTTP): `http://192.168.x.x:8080`
* Proxy con HTTPS: `https://192.168.x.x:8443`
* Backend (solo pruebas): `http://192.168.x.x:3000/health`

> Nota: HTTPS y WebSockets (`wss`) funcionan a través del proxy en el puerto 8443.

---

## Configuración de frontend para multijugador seguro

* Archivo `src/services/socket.ts` deben apuntar al **proxy HTTPS**:

```ts
const socket = io('wss://<IP_LOCAL>:8443');
```

Esto garantiza que todas las conexiones, incluidas las de WebSockets, sean seguras y accesibles desde cualquier máquina de la red.

---

## Notas técnicas

* **Puertos ≥1024**: Se usaron puertos 8080/8081/8443 para compatibilidad con Rootless Docker (entornos sin permisos de root).
* **WebSockets sobre TLS**: `wss://` asegura comunicación en tiempo real cifrada.
* **Reverse proxy Nginx**: centraliza HTTPS y enruta tráfico HTTP interno a los contenedores correspondientes.
* **Frontend servido por Nginx**: React se compila en archivos estáticos (`dist/`) y se sirve mediante Nginx en producción, evitando exponer el Vite dev server.

---

## Limpieza

Para detener y eliminar todos los contenedores, imágenes y volúmenes:

```bash
make fclean
```

---

Este README explica claramente **qué hicimos, cómo funciona y cómo acceder**, sin exponer detalles sensibles del código ni la lógica interna del backend.

---
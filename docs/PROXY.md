# 5.4 Proxies

Un **proxy** es un intermediario entre un cliente (como un navegador) y un servidor (como tu backend).  
Su función principal es **recibir solicitudes, procesarlas o redirigirlas, y devolver la respuesta al cliente**.

---

## 5.4.1 Tipos de proxy

### 1️⃣ Proxy inverso (Reverse Proxy)

- Colocado **delante de uno o varios servidores**.
- Recibe solicitudes externas y las dirige al servicio correcto según URL, dominio o puerto.
- Ejemplos: **Nginx, Traefik**.

**Ventajas:**

| Ventaja | Explicación |
|---------|------------|
| Múltiples servicios en un solo puerto | Permite que varios servicios internos usen diferentes puertos, mientras los clientes solo ven uno (ej. 80/443) |
| HTTPS centralizado | Gestiona certificados y cifrado para todos los servicios |
| Balanceo de carga | Distribuye solicitudes entre varios servidores automáticamente |
| Caché y seguridad | Puede cachear respuestas y filtrar tráfico malicioso |

**Ejemplo Transcendence:**

| URL externa | Servicio interno |
|------------|----------------|
| `/`        | Frontend React (`frontend:3000`) |
| `/api`    | Backend Node.js (`backend:8080`) |

> Todo el tráfico entra por puerto **80** y Nginx decide a qué contenedor enviar cada petición.

---

### 2️⃣ Proxy directo / Forward Proxy

- Colocado **delante del cliente**.
- El cliente envía el tráfico al proxy, que decide si permitirlo, filtrarlo o cachearlo.
- Común en redes corporativas o escolares.

**Uso típico:**  
- Bloquear sitios web  
- Cachear contenido para acelerar la navegación  
- Ocultar la IP real del cliente

---

## 5.4.2 Conceptos clave

- **Proxy = intermediario** entre cliente y servidor  
- **Reverse proxy** → para servicios / servidores  
- **Forward proxy** → para clientes / usuarios  
- Permite **un solo punto de entrada** a múltiples servicios internos  
- Facilita la gestión de **puertos, HTTPS y balanceo de carga**

---

## 5.4.3 Mini ejemplo de Transcendence con Docker

Supongamos tienes 3 contenedores:

| Contenedor | Servicio | Puerto interno |
|------------|---------|----------------|
| frontend   | React   | 3000           |
| backend    | Node.js | 8080           |
| database   | Postgres| 5432           |

Con un **proxy inverso (Nginx)** puedes:

- Exponer **solo el puerto 80 al exterior**
- Internamente, Nginx redirige:
  - `/` → frontend React  
  - `/api` → backend Node.js  
- La base de datos no se expone al exterior, solo el backend la usa internamente

---

## 5.4.4 Resumen visual

| Concepto | Función / Explicación |
|----------|----------------------|
| Proxy    | Intermediario entre cliente y servidor |
| Reverse Proxy | Dirige solicitudes externas a servicios internos, balancea carga, gestiona HTTPS |
| Forward Proxy | Gestiona tráfico de clientes, filtra o cachea contenido |
| Ventaja principal | Permite centralizar la entrada y organizar múltiples servicios usando pocos puertos |


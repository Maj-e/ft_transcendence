# 5.3 Puertos y Redes

Cuando hablamos de infraestructura web, es clave entender **cómo los servicios se conectan**.  
Esto se hace a través de **puertos** y **redes**.

---

## 5.3.1 ¿Qué es un puerto realmente?

Un **puerto** es un “canal” de comunicación dentro de un ordenador o contenedor.

- Cada servicio tiene un puerto donde escucha solicitudes.
- Número de puerto: 0 a 65535.
- Combinado con una dirección IP → lugar exacto para hablar con un servicio.

### Ejemplo mental

- Backend Node.js corre en `localhost:3000`
  - `localhost` → dirección del contenedor o máquina
  - `3000` → puerto de escucha
- Navegador hace una petición HTTP a ese puerto → el backend responde

> Piensa en los puertos como **puertas**: cada servicio tiene su puerta y solo responde por ella.

---

## 5.3.2 Puertos comunes y libres

| Servicio                  | Puerto típico | Nota                                      |
|---------------------------|---------------|------------------------------------------|
| HTTP                      | 80            | Por convención, pero puedes usar otro    |
| HTTPS                     | 443           | Por convención                            |
| Node.js / desarrollo       | 3000, 8080    | Puertos libres para testing               |
| PostgreSQL                | 5432          | SQL estándar                              |
| MongoDB                   | 27017         | NoSQL estándar                            |

**Conceptos clave:**

- Puertos estándar existen **por convención**, no obligación.  
- Navegadores esperan HTTP en 80 y HTTPS en 443 si no se indica otro puerto.  
- Solo un servicio puede usar un puerto a la vez en la misma IP.  
- Si un puerto está ocupado → usar otro puerto o **proxy inverso** (Nginx, Traefik).

---

## 5.3.3 Cómo se conectan los servicios entre sí

Cuando tu proyecto tiene **varios servicios** (frontend, backend, base de datos, juego 2.5D), cada uno necesita comunicarse.

### 1️⃣ Red de contenedores

- Docker crea **redes virtuales internas**.
- Contenedores en la misma red pueden hablar entre ellos usando **nombres de servicio**, no IPs.
- Esto evita memorizar direcciones complicadas.

**Ejemplo:**
```text
Backend contenedor -> Database contenedor
Conexión: postgres://database:5432

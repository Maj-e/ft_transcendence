# 5.4 API Gateway

Un **API Gateway** es un **servicio que actúa como puerta de entrada única** para todas las solicitudes que van hacia tus APIs o microservicios.

---

## 5.4.1 Función principal

- Recibe solicitudes del cliente (frontend, app móvil, etc.)
- Decide **a qué microservicio o backend enviar cada petición**
- Puede realizar tareas adicionales:
  - Autenticación / autorización
  - Limitación de peticiones (rate limiting)
  - Caching de respuestas
  - Transformación de rutas o datos
  - Monitoreo y logging

> Piensa en él como un **proxy inteligente específico para APIs**.

---

## 5.4.2 Diferencia con un reverse proxy

| Concepto          | Función principal                  | Diferencias clave |
|------------------|-----------------------------------|-----------------|
| Reverse Proxy     | Redirige tráfico a servicios internos | General, no específico para APIs; no aplica lógica de negocio |
| API Gateway       | Redirige y gestiona tráfico de APIs | Aplica reglas, seguridad, caching y transformaciones de datos |

---

## 5.4.3 ¿Necesito un API Gateway para Transcendence?

Depende de tu arquitectura:

### 1️⃣ Monolito
- Todo el backend está en un solo servicio
- **No necesitas API Gateway**
- Basta un **reverse proxy** para exponer el backend al exterior

### 2️⃣ Microservicios
- Sí es muy recomendable
- Ejemplo de microservicios:
  - `auth-service` → autenticación
  - `game-service` → partidas y batallas
  - `user-service` → perfil y estadísticas
- El API Gateway se convierte en **punto único de entrada**
- El frontend **solo habla con el gateway**, sin preocuparse de qué microservicio hace qué

---

## 5.4.4 Ejemplo práctico

Supongamos que tu frontend hace una petición: GET /api/battle/start


1. La petición llega al **API Gateway**
2. El gateway decide enviarla a `game-service`
3. `game-service` procesa la solicitud y devuelve la respuesta
4. El gateway la devuelve al frontend

> El cliente **no necesita conocer la ubicación ni el puerto de cada microservicio**.

---

## 5.4.5 Ejemplos de API Gateway populares

| Herramienta         | Notas                                     |
|--------------------|------------------------------------------|
| Kong                | Open source, muy usado                    |
| Traefik             | También funciona como reverse proxy       |
| AWS API Gateway     | Solución cloud, escalable                 |
| Express Gateway     | Node.js, open source, fácil de integrar   |

---

## 5.4.6 Idea clave

1. **API Gateway = puerta única para todas las APIs**
2. Centraliza **rutas, seguridad y reglas**
3. Ideal para **microservicios**
4. Para **monolitos simples**, basta con un **reverse proxy**



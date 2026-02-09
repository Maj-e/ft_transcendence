# 5.2 Microservicios vs Monolito

Esta sección explica las **dos arquitecturas principales** para organizar tu aplicación:  
cómo funcionan, ventajas, desventajas y cuál conviene a **Transcendence**.

---

## **Monolito**

Un **monolito** es un sistema donde **todo el código está junto**, en una sola aplicación.

### Características

- Todo en un solo lugar: frontend, backend, base de datos, lógica del juego, autenticación.
- Más fácil de empezar y desplegar.
- Menos infraestructura.
- Más fácil de depurar al principio.

### Ventajas y desventajas

| Ventaja                    | Desventaja                                  |
|-----------------------------|--------------------------------------------|
| Simplicidad inicial         | Difícil de escalar                         |
| Menor sobrecarga de infra   | Menos flexible para cambios                |
| Más fácil de entender       | Riesgo de “código spaghetti”               |

### Ejemplo práctico para Transcendence

- Backend + frontend + juego + base de datos en **una sola app Node.js**
- Ideal para **primer prototipo**
- Prioridad: **funcionar rápido en 42**

---

## **Microservicios**

Un **microservicio** divide la aplicación en **servicios pequeños e independientes**, cada uno responsable de **una sola función**.

### Características

- Cada servicio tiene su propio código, base de datos y contenedor.
- Se comunican entre sí mediante APIs, eventos o colas de mensajes.
- Permiten desplegar y escalar cada servicio de manera independiente.

### Ventajas y desventajas

| Ventaja                    | Desventaja                                  |
|-----------------------------|--------------------------------------------|
| Escalabilidad               | Complejidad inicial                         |
| Mantenibilidad              | Más infraestructura                          |
| Flexibilidad tecnológica    | Debugging más complicado                     |
| Resiliencia                 | Requiere más aprendizaje en redes y contenedores |

### Ejemplo práctico para Transcendence

Microservicios posibles:

| Servicio           | Función                                       |
|-------------------|-----------------------------------------------|
| Auth               | Login y tokens                                |
| Dashboard          | Estadísticas y configuración de usuario      |
| Juego 2.5D         | Lógica de batalla en tiempo real             |
| Base de datos      | PostgreSQL o MongoDB                          |

- Cada servicio puede estar en su **propio contenedor**
- Facilita **escalar la lógica del juego** si hay muchos estudiantes jugando

---

## **¿Qué exige Transcendence?**

| Objetivo                                       | Arquitectura recomendada                     |
|-----------------------------------------------|---------------------------------------------|
| Prototipo rápido, prioridad en entregar algo | **Monolito**                                 |
| Escalabilidad, aprendizaje avanzado de infra | **Microservicios**                           |

### Recomendación práctica

1. **Empezar con un monolito simple**:  
   - Backend en Node.js o Python  
   - Frontend en React  
   - Base de datos PostgreSQL
2. Cuando funcione el prototipo y quieras añadir:  
   - Batallas en tiempo real  
   - Dashboard independiente  
   - Muchos usuarios simultáneos  
   → Considera **dividir en microservicios** usando Docker

> La mayoría de los proyectos de 42 empiezan como monolitos y evolucionan a microservicios si es necesario.

---

## **Idea clave**

- **Monolito**: rápido, simple, ideal para aprender y prototipar.  
- **Microservicios**: escalable, flexible, más complejo; útil cuando el proyecto crece.  

> Empieza simple, luego escala. No intentes microservicios desde el día 1.

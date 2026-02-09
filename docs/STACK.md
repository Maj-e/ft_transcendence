# Transcendence – Stack & Language Overview

Este documento resume:
- Por qué existen tantos lenguajes de programación
- Qué cambia entre ellos
- Qué lenguajes y tecnologías son adecuados para el proyecto Transcendence

Está pensado para alguien con base en **C/C++** que entra por primera vez en el mundo web.

---

## 1. ¿Por qué existen tantos lenguajes de programación?

Porque **no todos los problemas son iguales**.

Cada lenguaje prioriza cosas distintas:
- Rendimiento
- Facilidad de uso
- Seguridad
- Velocidad de desarrollo
- Mantenimiento
- Tipo de aplicación (web, sistemas, juegos, IA, etc.)

No existe un “mejor lenguaje”, sino **lenguajes más adecuados para cada problema**.

---

## 2. Qué cambia realmente entre lenguajes

### 2.1 Nivel de abstracción

Cuánto se aleja el lenguaje del hardware.

| Lenguaje         | Descripción                                        |
|------------------|----------------------------------------------------|
| **C**            | Muy cercano al hardware, máximo control.           |
| **C++**          | Cercano al hardware con más abstracciones.        |
| **Python / JS**  | Muy alto nivel, el lenguaje se encarga de muchos detalles. |

**Más abstracción** → más facilidad  
**Menos abstracción** → más control y rendimiento

---

### 2.2 Gestión de memoria

| Lenguaje         | Descripción                                       |
|------------------|---------------------------------------------------|
| **C / C++**      | Gestión manual de memoria (malloc/free, new/delete) |
| **Python / JS**  | Garbage Collector (menos control, menos errores) |
| **Rust**         | Seguridad de memoria sin GC, reglas estrictas    |

---

### 2.3 Paradigmas de programación

Formas de estructurar el pensamiento:

| Paradigma        | Lenguajes principales                              |
|------------------|----------------------------------------------------|
| **Procedural**   | C                                                  |
| **Orientado a objetos** | C++, Java, C#                               |
| **Funcional**    | Haskell, Elixir, partes de JS/Python              |
| **Mixtos**       | La mayoría de lenguajes modernos                  |

---

## 3. Frontend (Cliente / Navegador)

El frontend es lo que el usuario ve e interactúa: login, dashboard, juego, animaciones.

### 3.1 Lenguajes base (obligatorios)

| Lenguaje         | Descripción                                        |
|------------------|----------------------------------------------------|
| **HTML**         | Estructura de la página (login, dashboard, juego). |
| **CSS**          | Estilos, layout, animaciones.                     |
| **JavaScript**   | Lógica del frontend, comunicación con backend, interactividad. |

**JavaScript es el único lenguaje que corre en todos los navegadores.**

---

### 3.2 Framework de frontend

| Framework        | Descripción                                        | ¿Por qué usarlo?                                            |
|------------------|----------------------------------------------------|------------------------------------------------------------|
| **React**        | Framework basado en componentes reutilizables.     | Muy usado en 42, gran ecosistema y fácil integración.       |
| **Vue**          | Framework ligero y flexible.                      | Más fácil de aprender, ideal para pequeños proyectos.       |
| **Svelte**       | Compila a código optimizado (sin runtime).         | Excelente rendimiento, más eficiente que React y Vue.        |

### **Preguntas clave**
1. **¿Necesito framework o vanilla JS?**  
   Usar un **framework** (React, Vue, Svelte) es recomendable para un proyecto de gran escala, ya que maneja mejor la interacción y el estado. **Vanilla JS** es solo recomendable para proyectos pequeños.

2. **¿Qué usa normalmente 42?**  
   **React** es ampliamente usado en 42, lo cual lo convierte en una opción segura y bien documentada.

3. **¿Cómo se conecta con el backend?**  
   El frontend se conecta al backend principalmente usando **APIs RESTful** o **GraphQL**, y generalmente en formato JSON.

---

### 3.3 Juego RPG 2.5D en web

| Tecnología       | Descripción                                        | ¿Por qué usarlo?                                      |
|------------------|----------------------------------------------------|------------------------------------------------------|
| **JavaScript**   | Lenguaje que corre en todos los navegadores.       | Es el lenguaje del frontend, necesario para integración. |
| **Phaser.js**    | Framework para juegos 2D y 2.5D.                   | Ideal para juegos simples y rápidos en el navegador. |
| **Three.js**     | Framework para gráficos 3D y 2.5D en WebGL.        | Perfecto si necesitas gráficos más complejos y en 3D. |

### **Preguntas clave**
1. **¿Qué significa exactamente 2.5D en mi caso?**  
   **2.5D** se refiere a gráficos en 3D con una cámara fija o isométrica, que da la sensación de profundidad pero no permite una navegación libre en 3D.

2. **¿Cliente autoritativo o servidor autoritativo?**  
   Para un juego multijugador en línea, es recomendable tener un **servidor autoritativo** para evitar trampas y garantizar la integridad del juego.

---

## 4. Backend (Servidor / Lógica)

El backend se encarga de:
- Autenticación
- Usuarios
- Partidas y batallas
- Reglas del juego
- Acceso a base de datos

### 4.1 Opción recomendada (primer proyecto web)

| Lenguaje        | Frameworks recomendados                     | ¿Por qué usarlo?                                           |
|-----------------|---------------------------------------------|-----------------------------------------------------------|
| **Node.js**     | Express, NestJS                             | Mismo lenguaje que el frontend, ideal para desarrollar rápido. |

### 4.2 Alternativa clara

| Lenguaje        | Frameworks recomendados                     | ¿Por qué usarlo?                                           |
|-----------------|---------------------------------------------|-----------------------------------------------------------|
| **Python**      | Django, FastAPI                             | Fácil de aprender y rápido para desarrollar con alta legibilidad. |

### 4.3 Otras opciones (no recomendadas para empezar)

| Lenguaje        | Descripción                                       | ¿Por qué no usarlo?                                         |
|-----------------|---------------------------------------------------|------------------------------------------------------------|
| **Java / C#**   | Lenguajes robustos, pero más complejos.           | Más lentos de aprender y configurar para un primer proyecto web. |
| **Rust / Go**   | Lenguajes rápidos y potentes, pero con curva más dura. | Mejor para proyectos avanzados, no recomendado para empezar. |

### **Preguntas clave**
1. **¿Qué lenguaje es mejor para realtime?**  
   **Go** es ideal para aplicaciones en tiempo real debido a su **concorrencia eficiente**. **Node.js** también es muy bueno para manejar WebSockets y aplicaciones en tiempo real.

2. **¿Necesito WebSockets?**  
   Si estás creando un juego o alguna aplicación en tiempo real, **sí**, necesitarás **WebSockets** para la comunicación bidireccional continua entre el cliente y el servidor.

---

## 5. Autenticación

La autenticación se implementa en el backend.

| Tecnología      | Descripción                                       |
|-----------------|---------------------------------------------------|
| **JWT**         | JSON Web Tokens: para manejar sesiones de usuario. |
| **OAuth**       | Autenticación delegada (por ejemplo, integración con la API de 42). |

### **Preguntas clave**
1. **¿Cómo gestionar la autenticación?**  
   Puedes implementar **JWT** para manejar sesiones o usar **OAuth** si planeas integrar con servicios externos (como 42).

---

## 6. Base de Datos

### Opción recomendada
| Tecnología      | Descripción                                       |
|-----------------|---------------------------------------------------|
| **PostgreSQL**  | Base de datos relacional robusta, ideal para datos estructurados. |

### Alternativa
| Tecnología      | Descripción                                       |
|-----------------|---------------------------------------------------|
| **MongoDB**     | Base de datos NoSQL orientada a documentos JSON.  |

### **Preguntas clave**
1. **¿SQL o NoSQL para este proyecto?**  
   **SQL** (PostgreSQL) es recomendable debido a la necesidad de relaciones claras entre **usuarios**, **partidas** y **estadísticas**. **MongoDB** podría ser útil para datos más flexibles si cambian mucho.

2. **¿Cómo diseño el schema?**  
   En **PostgreSQL**, diseña tablas para **usuarios**, **partidas**, **batallas**. En **MongoDB**, usa colecciones y documentos más flexibles para adaptarse a cambios en los datos.

---

## 7. Stack recomendado (simple y realista)

| **Área**            | **Tecnologías recomendadas**               | **Justificación**                                                            |
|---------------------|-------------------------------------------|------------------------------------------------------------------------------|
| **Frontend**        | HTML / CSS / JavaScript, React            | Fácil de aprender, altamente escalable, ideal para proyectos grandes.        |
| **Backend**         | Node.js (Express), Python (FastAPI)       | Flexibilidad, rapidez y facilidad de desarrollo.                              |

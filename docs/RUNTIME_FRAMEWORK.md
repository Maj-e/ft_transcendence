# 🧠 Backend JS: Runtimes y Frameworks

Un **runtime** es el entorno donde se ejecuta tu lenguaje de programación. Incluye el motor que interpreta o compila tu código (como V8), librerías básicas y acceso al sistema operativo. Es básicamente el “mundo donde vive tu programa”.

Los runtimes más usados para JavaScript son:

| Runtime       | Motor                              | Pros                                                     | Cuándo usar                          |
| ------------- | ---------------------------------- | -------------------------------------------------------- | ------------------------------------ |
| **Node.js**   | V8 (Chrome)                        | Ecosistema enorme, soporte WebSockets, producción madura | Backend clásico, APIs, apps realtime |
| **Deno**      | V8                                 | Seguridad mejor, TypeScript nativo, APIs modernas        | Backend moderno, scripts seguros     |
| **Bun**       | JavaScriptCore (Safari)            | Muy rápido, incluye package manager y bundler            | Backend ultra rápido, apps modernas  |
| **Navegador** | V8 / SpiderMonkey / JavaScriptCore | Frontend, rendering, DOM                                 | Aplicaciones web en cliente          |

Idea visual de Runtimes:

```
JavaScript (lenguaje)
   ↓
Puede correr en:
Node.js → backend clásico
Deno → backend moderno seguro
Bun → backend ultra rápido
Browser → frontend
```

Un **framework** es un conjunto de herramientas y estructura que corre sobre un runtime y facilita construir aplicaciones. Te ayuda con rutas, manejo de requests/responses, middlewares (autenticación, logging) y organización del proyecto. Piensa en un framework como un “kit de construcción” que hace tu trabajo más rápido y organizado.

Los frameworks más populares de Node.js son:

| Framework   | Características                                           | Ejemplo                                           |
| ----------- | --------------------------------------------------------- | ------------------------------------------------- |
| **Express** | Minimalista, simple, flexible                             | `app.get("/users", (req,res)=>res.send("users"))` |
| **NestJS**  | Estructurado, TypeScript first, inyección de dependencias | Ideal para proyectos grandes y empresariales      |
| **Fastify** | Similar a Express pero muy rápido y moderno               | Optimizado para performance                       |

Idea visual de capas (Runtime + Framework):

```
JavaScript (lenguaje)
   ↓
Node.js (runtime)
   ↓
Framework (Express / NestJS / Fastify)
   ↓
Tu aplicación (API, servidor, lógica)
```

Analogía fácil:

* **Runtime** = motor del coche
* **Framework** = carrocería + volante + interiores
* **Tu código** = conductor que maneja el coche

Resumen rápido:

* **Runtime** → entorno donde tu código vive y se ejecuta
* **Framework** → herramientas que te ayudan a construir tu app más rápido y organizada

Ejemplo práctico mínimo (Node + Express):

```js
// Node.js + Express
const express = require("express");
const app = express();

app.get("/hola", (req, res) => {
    res.send("Hola desde Express!");
});

app.listen(3000, () => console.log("Servidor corriendo en http://localhost:3000"));
```

* Node.js → ejecuta JS
* Express → framework que maneja rutas y responses
* Tu código → define la lógica de la aplicación

Flujo completo de capas:

```
Tu código JS
   ↓
Framework (Express/NestJS/Fastify)
   ↓
Runtime (Node.js / Deno / Bun)
   ↓
Motor (V8 / JavaScriptCore)
   ↓
Sistema operativo + Hardware
```

Todo en uno: lenguaje → framework → runtime → motor → máquina. Esto muestra cómo Node.js y sus frameworks ayudan a ejecutar y estructurar aplicaciones JavaScript en el backend de forma eficiente y organizada.

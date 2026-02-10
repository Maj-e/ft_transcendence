# Arquitectura del Microservicio de Auth

Basado en las "Best Practices" de **NestJS** y la arquitectura de microservicios.

---

## 📂 Raíz del Servicio (`backend/services/auth/`)

Estos archivos son los cimientos. Sin ellos, el código no arranca ni se compila.

### 1. `Dockerfile` vs `Dockerfile.dev`
* **¿Qué son?** Son las recetas de cocina para crear el contenedor (el mini-ordenador virtual) donde vivirá este servicio.
* **¿Por qué dos?**
    * `Dockerfile`: Es para **Producción**. Está optimizado para ser ligero y rápido. Aquí el código ya está "compilado" y fijo.
    * `Dockerfile.dev`: Es para nosotros, para **Desarrollo**. Tiene herramientas extra (como *hot-reload*) que nos permiten cambiar código y ver el resultado al instante sin tener que reiniciar todo el docker manualmente.
* **Dependencia:** Docker y Docker Compose.

### 2. `package.json`
* **¿Qué es?** El DNI del proyecto y la lista de la compra.
* **Propósito:** Dice cómo se llama el servicio, qué versión es y, lo más importante, qué librerías externas necesitamos (ej. `nestjs`, `passport`, `axios`).
* **Interacción:** Cuando ejecutamos `npm install`, este archivo dicta qué se descarga.

### 3. `tsconfig.json`
* **¿Qué es?** Las reglas del traductor.
* **Propósito:** Nosotros escribimos en **TypeScript** (que es JavaScript con superpoderes y tipos), pero los navegadores y Node.js solo entienden **JavaScript**. Este archivo le dice al compilador cómo transformar nuestro código `.ts` a `.js` para que funcione.

---

## 📂 Directorio `src/` (El Código Fuente)

Aquí es donde ocurre la magia. NestJS organiza todo en módulos (piezas de lego).

### 4. `main.ts`
* **Rol:** La llave de contacto 🔑.
* **Explicación:** Es el punto de entrada. Aquí se crea la aplicación, se configura el puerto (ej. 3001) y se enciende el servidor. Es el primer archivo que se ejecuta.

### 5. `auth.module.ts`
* **Rol:** La caja del Lego 📦.
* **Explicación:** Es el archivo "padre". Aquí agrupamos el controlador, el servicio y las estrategias. Si creas un archivo nuevo y no lo registras aquí, NestJS no sabrá que existe y te dará error.
* **Interacción:** Importa todo lo demás que ves en esta carpeta.

### 6. `auth.controller.ts`
* **Rol:** El Recepcionista / Camarero 💁‍♂️.
* **Explicación:**
    * **NO piensa**, solo atiende.
    * Recibe las peticiones HTTP (GET, POST) del exterior.
    * Ejemplo: Alguien pide "Quiero loguearme". El controlador dice "Oído cocina" y le pasa la nota al `auth.service`.
    * Cuando la cocina termina, el controlador entrega el plato (la respuesta) al cliente.
* **Por qué separarlo:** Para tener el código ordenado. Si cambiamos cómo funciona el login por dentro, no tenemos que tocar las rutas.

### 7. `auth.service.ts`
* **Rol:** El Chef 👨‍🍳 (Lógica de Negocio).
* **Explicación:**
    * Aquí es donde se **piensa**.
    * Tiene las funciones difíciles: `validarUsuario`, `generarToken`, `hablarCon42`.
    * El Controlador le llama ("Oye, valídame a este tío") y el Servicio hace el trabajo sucio, consulta la base de datos o llama a la API de 42.

---

## 📂 Carpetas de Seguridad (`strategies/` y `guards/`)

Aquí implementamos la seguridad real usando una librería llamada **Passport**.

### 8. `strategies/jwt.strategy.ts`
* **Rol:** El Manual de Instrucciones 📖.
* **Explicación:** Define **CÓMO** se valida un token. Dice: "Para que un token sea válido, debe tener esta firma secreta y no haber caducado". No detiene a nadie, solo sabe leer el documento.

### 9. `guards/jwt-auth.guard.ts`
* **Rol:** El Portero de Discoteca 🦍.
* **Explicación:** Usa el manual (`jwt.strategy`). Se pone delante de una ruta (ej. `/perfil`). Cuando llega una petición, el Guard la para y dice: "Enséñame el token".
    * Si la estrategia dice que es válido -> Pasa.
    * Si no -> Error 401 (No puedes pasar).

---

## 📂 Carpetas de Datos (`dto/` y `interfaces/`)

Para que Typescript nos ayude a no cometer errores.

### 10. `dto/` (Data Transfer Object)
* **Rol:** El Formulario Oficial 📝.
* **Explicación:** Definen qué datos esperamos recibir o enviar.
    * `auth-callback.dto.ts`: Asegura que cuando 42 nos responde, nos traiga el `code` que esperamos.
    * **Utilidad:** Si alguien intenta enviar basura al servidor, el DTO lo bloquea antes de que rompa nada.

### 11. `interfaces/`
* **Rol:** El Diccionario 📚.
* **Explicación:** Son definiciones de TypeScript para que el editor de código (VSCode) nos ayude.
    * `ft-user.interface.ts`: Le dice a nuestro código qué forma tiene el JSON que devuelve la API de 42 (login, email, image, etc.). Así, si escribes `user.loginn` (con doble n), el editor te avisa del error antes de compilar.
    * **Diferencia con DTO:** Las interfaces desaparecen al compilar; los DTOs se pueden usar para validar en tiempo real.

---

## 📂 Configuración (`config/`)

### 12. `config/auth.config.ts`
* **Rol:** La Libreta de Secretos 🔒.
* **Explicación:** Aquí leemos las variables de entorno (`.env`).
    * Nunca escribimos el `CLIENT_SECRET` de 42 directamente en el código.
    * Este archivo los carga de forma segura para que el `auth.service` los use.
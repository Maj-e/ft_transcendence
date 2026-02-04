# Glosario Técnico: Arquitectura y Protocolos

## 1. PROXY / PROXY SERVER

**Definición**
Un Proxy es un servidor intermediario que actúa como puente entre un cliente (ej. navegador web) y otro servidor (ej. tu backend).
* **Reverse Proxy:** Es el tipo más relevante para arquitectura web. Se sitúa delante de los servidores web para protegerlos, balancear la carga y gestionar el enrutamiento. El cliente no sabe con qué servidor final está hablando, solo ve al Proxy.

> **Etimología:** Proviene del latín *procurator* (el que cuida de algo o representa a alguien), evolucionando al inglés medio *proccie*. En términos legales, actuar "by proxy" significa tener autoridad para actuar en nombre de otro. En informática, el servidor actúa en nombre del cliente o del servidor de destino.

**Contexto en el Proyecto**
El **API Gateway** actúa como un *Reverse Proxy*. Recibe todas las peticiones del frontend y las "representa" ante los microservicios internos (Auth, Game, Chat), ocultando la arquitectura real al usuario.

---

## 2. OAUTH (Open Authorization)

**Definición**
Es un estándar abierto para la **delegación de acceso**. Permite que una aplicación acceda a recursos de un usuario alojados en otro servicio sin necesidad de compartir las credenciales (contraseña) reales. Utiliza "tokens" de acceso que otorgan permisos limitados y temporales.

> **Etimología:** Acrónimo de **O**pen **Auth**orization. Nació en 2006 impulsado por desarrolladores de Twitter y Google para estandarizar cómo compartir APIs de forma segura. Se distingue de la autenticación pura; OAuth es sobre "permisos" (llaves del aparcacoches), no sobre "identidad" (DNI).

**Contexto en el Proyecto**
Es el mecanismo detrás del botón **"Login with 42"**. Tu aplicación delega la seguridad en la API de 42. El usuario autoriza a la Intra a darte un token, y con ese token tú puedes leer su perfil, pero nunca ves su contraseña.

---

## 3. CORS (Cross-Origin Resource Sharing)

**Definición**
Es un mecanismo de seguridad implementado en los navegadores web. Por defecto, los navegadores bloquean las peticiones HTTP asíncronas (AJAX/Fetch) que se inician desde un origen distinto al del servidor que recibe la petición. CORS permite al servidor indicar qué orígenes externos tienen permiso para cargar sus recursos.

> **Etimología:** Siglas de **C**ross-**O**rigin **R**esource **S**haring (Intercambio de recursos de origen cruzado). Un "Origen" se define por la combinación estricta de: `Protocolo + Dominio + Puerto`.

**Contexto en el Proyecto**
Dado que tu Frontend correrá en un puerto (ej. `8080`) y tu Backend en otro (ej. `3000`), el navegador bloqueará la comunicación por seguridad. Debes configurar las cabeceras CORS en tu Backend (NestJS) para "whitelistear" (permitir) el origen de tu Frontend.

---

## 4. CHORES

**Definición**
En el contexto de gestión de versiones (Git) y *Conventional Commits*, se refiere a tareas de mantenimiento rutinario necesarias para el desarrollo, pero que no alteran el código de producción funcional. No son nuevas características (features) ni correcciones de errores (fixes). Incluyen actualizaciones de dependencias, configuraciones de entorno o scripts de compilación.

> **Etimología:** Palabra inglesa que significa "tarea doméstica" o "faena". Viene del inglés antiguo *cerr* (turno o trabajo ocasional). Al igual que lavar los platos en casa, es un trabajo necesario que mantiene el sistema funcionando pero no "se ve" como una mejora directa.

**Contexto en el Proyecto**
Usarás este prefijo en tus commits de Git para cambios de configuración. Ejemplo: `chore: update docker-compose settings` o `chore: install nestjs/axios`.

---

## 5. PULL REQUEST (PR)

**Definición**
Es un método de colaboración en sistemas de control de versiones (como Git/GitHub/GitLab). Ocurre cuando un desarrollador ha hecho cambios en una rama (branch) separada y "solicita" que esos cambios sean "jalados" (pull) e incorporados a la rama principal del proyecto (develop). Es el momento clave para la revisión de código (Code Review) antes de la fusión (Merge).

> **Etimología:** El término proviene del comando original de git `request-pull`. En los inicios del desarrollo distribuido (Linux Kernel), un desarrollador enviaba un email al mantenedor del proyecto pidiéndole que "hiciera un pull" de sus cambios desde su repositorio personal. GitHub transformó este concepto en una interfaz gráfica estándar.

**Contexto en el Proyecto**
Es vital para trabajar en equipo sin romper el código de los demás.
1. Creas una rama: `feat/login-auth`.
2. Trabajas y haces commits.
3. Abres una **Pull Request** hacia la rama `develop` o `main`.
4. Tus compañeros revisan el código, sugieren cambios y aprueban.
5. Se hace el Merge.

---

## 6. TCP (Transmission Control Protocol)

**Definición**
Es un protocolo de comunicación fundamental de Internet orientado a la conexión. Prioriza la **fiabilidad** y el **orden**. Establece una conexión formal ("handshake") antes de enviar datos y garantiza que todos los paquetes lleguen correctamente y en la secuencia exacta. Si un paquete se pierde, se reenvía automáticamente.

> **Etimología:** Siglas de **T**ransmission **C**ontrol **P**rotocol. El término "Control" es la clave: el protocolo ejerce un control estricto sobre el flujo de datos para evitar errores o pérdidas.

**Contexto en el Proyecto**
Se usa para todas las operaciones donde la integridad de los datos es crítica: Login, Chat, carga de perfiles, compras en la tienda del juego y comunicación REST API. No puedes permitir que un mensaje de chat llegue antes que el anterior o que falte una letra en el nombre de usuario.

---

## 7. UDP (User Datagram Protocol)

**Definición**
Es un protocolo de comunicación simple y sin conexión. Prioriza la **velocidad** sobre la fiabilidad. Envía paquetes de datos ("datagramas") al destinatario sin comprobar si llegan, si llegan ordenados o si están duplicados. Es un sistema de "disparar y olvidar" (fire and forget).

> **Etimología:** Siglas de **U**ser **D**atagram **P**rotocol. El término "Datagrama" (similar a telegrama) se refiere a una unidad de transferencia independiente y autocontenida que viaja sin depender de una conexión previa establecida.

**Contexto en el Proyecto**
Es esencial para la **sincronización del juego multijugador en tiempo real** (movimiento de personajes 3D). Si envías 60 actualizaciones de posición por segundo, no importa si se pierde una; importa que la siguiente llegue lo más rápido posible. Usar TCP aquí causaría "lag" (retraso) al intentar recuperar paquetes viejos que ya no sirven.

---

## 8. SCHEMA (Esquema)

**Definición**
Es la estructura formal que define cómo se organizan y almacenan los datos. Actúa como un plano o plantilla.
* **En Bases de Datos (SQL):** Define las tablas, las columnas y las relaciones (ej. "Un usuario tiene un ID, un nombre y un email").
* **En Validación:** Define la "forma" que debe tener un objeto JSON para ser considerado válido.

> **Etimología:** Proviene del griego *skhēma*, que significa "forma", "figura" o "apariencia". Comparte raíz con la palabra "esquemático" (representación simplificada y simbólica de algo).

**Contexto en el Proyecto**
Usarás Schemas constantemente en tu backend (probablemente con **Prisma** o **TypeORM**).
Por ejemplo, definirás el `UserSchema`: "Todo usuario DEBE tener un `id_42`, `nivel` y `dinero`". Si intentas guardar un usuario sin `nivel`, el Schema hará que la base de datos rechace la operación, protegiendo la integridad de tu juego.

---

## 9. GUARD

**Definición**
En la arquitectura de software (específicamente en frameworks como NestJS o Angular), un Guard es una clase única responsabilidad determinar si una petición entrante debe ser procesada por el manejador de ruta o rechazada. Es un filtro de autorización que se ejecuta **antes** de llegar a la lógica principal.

> **Etimología:** Del francés antiguo *garde* (proteger, mantener, vigilar). En programación, actúa literalmente como un "guardia de seguridad" o portero que se coloca delante de una función.

**Contexto en el Proyecto**
El `JwtAuthGuard` será tu mejor amigo.
Cuando alguien intente entrar a `/api/game/play`, el Guard interceptará la petición, mirará si tiene un Token válido y:
* **Si es válido:** Deja pasar la petición al controlador del juego (return `true`).
* **Si no es válido:** Bloquea la petición y devuelve un error 403 Forbidden (return `false`), sin que el código del juego llegue siquiera a ejecutarse.

---

## 10. DTO (Data Transfer Object)

**Definición**
Es un objeto simple que se utiliza estrictamente para transportar datos de un subsistema a otro (del Frontend al Backend, o entre microservicios).
**No contiene lógica de negocio** (métodos o funciones), solo datos puros. Sirve para definir y validar qué información se espera recibir o enviar en una petición de red.

> **Etimología:** Siglas de **D**ata **T**ransfer **O**bject. El concepto se popularizó con los patrones de diseño de aplicaciones empresariales (J2EE) para agrupar datos y reducir el número de llamadas remotas necesarias, organizando la información en "paquetes" definidos.

**Contexto en el Proyecto**
Es vital para la validación de formularios y acciones del juego.
Crearás, por ejemplo, un `CreateCharacterDto`.
* El DTO dirá: "Espero recibir un `name` (string) y un `avatarId` (number)".
* Si el Frontend envía un `avatarId` que es un texto ("hola"), el Backend (usando `class-validator`) rechazará la petición automáticamente porque no cumple con el contrato definido en el DTO.

---

## 11. GET (HTTP Method)

**Definición**
Es uno de los verbos principales del protocolo HTTP. Se utiliza exclusivamente para **solicitar y recuperar** información del servidor. Por definición, una petición GET debe ser "segura" e "idempotente", lo que significa que no debe modificar nada en la base de datos (no borra ni crea usuarios, solo los lee). Los parámetros, si los hay, viajan visibles en la propia URL.

> **Etimología:** Del verbo inglés *get* (conseguir, obtener). En la versión original de HTTP (1991), era el único comando que existía: solo podías "pedir" una página, no podías enviar formularios.

**Contexto en el Proyecto**
Usarás `GET` para todas las acciones de "lectura" en tu juego.
* **Frontend:** `fetch('/api/profile/me')`
* **Backend (NestJS):** Usarás el decorador `@Get()`.
* **Ejemplos:** Ver el historial de partidas, cargar la lista de amigos conectados o ver el ranking global.

---

## 12. POST (HTTP Method)

**Definición**
Es el verbo HTTP utilizado para **enviar datos** al servidor para que sean procesados, resultando generalmente en la creación de un nuevo recurso o una actualización importante. A diferencia de GET, los datos viajan ocultos en el "cuerpo" (body) de la petición, lo que permite enviar información más compleja y sensible (como contraseñas o JSONs grandes).

> **Etimología:** Del inglés *post* (enviar por correo, publicar). La analogía es "echar una carta al buzón": tú envías el contenido cerrado dentro de un sobre y esperas que el sistema postal (servidor) lo procese y lo entregue a su destino.

**Contexto en el Proyecto**
Usarás `POST` cuando el usuario realice una acción que cambie el estado del sistema.
* **Backend (NestJS):** Usarás el decorador `@Post()`.
* **Ejemplos:** Registrarse (enviar usuario/pass), el botón de "Login" (envía credenciales), enviar un mensaje en el chat (se guarda en la BBDD) o crear una sala de juego nueva.

---

## 13. QUERY (Query String / Query Params)

**Definición**
Se refiere a la parte de una URL que viene después del signo de interrogación `?`. Se utiliza para enviar parámetros pequeños y no sensibles para **filtrar, ordenar o buscar** datos específicos dentro de una petición GET. Se estructura en pares `clave=valor` unidos por `&`.
* Ejemplo: `/api/users?search=juan&level=5`

> **Etimología:** Del latín *quaere* (preguntar, buscar, indagar). En bases de datos, una "Query" es una consulta compleja. En la URL, es literalmente una "pregunta" que le haces al servidor para refinar lo que te devuelve.

**Contexto en el Proyecto**
Es fundamental para la funcionalidad de búsqueda de amigos o historial.
En NestJS accederás a ellos con `@Query()`.
* Si quieres buscar usuarios que empiecen por "A": El frontend llamará a `/users?name=A`.
* Si quieres paginar el ranking (ver del 10 al 20): `/ladder?page=2&limit=10`.

---

## 14. FETCH

**Definición**
Es la interfaz (API) moderna y nativa de JavaScript para realizar peticiones de red asíncronas (HTTP). Permite que el navegador "vaya a buscar" recursos al servidor sin recargar la página web. Sustituyó al antiguo y complejo `XMLHttpRequest` (AJAX). Devuelve una "Promesa", lo que facilita manejar el éxito o el error de la conexión.

> **Etimología:** Del verbo inglés *fetch*, que significa "ir a buscar algo y traerlo de vuelta". Se usa tradicionalmente para la orden que se da a los perros ("¡Fetch!") para que recojan un palo. El navegador actúa como ese mensajero fiel que va al servidor y te trae los datos.

**Contexto en el Proyecto**
Es la herramienta principal de tu **Frontend**.
Es el código que conecta tu interfaz con tu backend. Cuando tu componente de React/Vue necesite datos, ejecutará:

```javascript
fetch('http://localhost:3000/api/game')
  .then(response => response.json())
  .then(data => mostrarJuego(data));
```
> *Nota: Es justo aquí donde ocurrirá el error de **CORS** (término #3) si no configuras bien el backend.*

---

## 15. UUID (Universally Unique Identifier)

**Definición**
Es un identificador estándar de 128 bits utilizado para etiquetar información en sistemas informáticos. A diferencia de un ID numérico secuencial (1, 2, 3...), un UUID es una cadena larga de letras y números generada algorítmicamente para ser única en todo el universo conocido. La probabilidad de generar dos UUIDs idénticos es tan infinitesimal que se considera cero en la práctica.
* **Formato:** `550e8400-e29b-41d4-a716-446655440000`

> **Etimología:** Siglas de **U**niversally **U**nique **ID**entifier. El concepto de "Universal" implica que no necesitas un servidor central para coordinar que el ID no se repita; puedes generarlo en tu ordenador desconectado y seguirá siendo único respecto a cualquier otro generado en el mundo.

**Contexto en el Proyecto**
Usaremos UUIDs como **Primary Keys** en tu base de datos (Postgres) en lugar de números simples.
* **Seguridad:** Evita que un usuario malintencionado adivine la existencia de otros recursos. Si tu perfil es `/user/5`, es fácil intentar acceder a `/user/6`. Con `/user/a1b2-c3d4...`, es imposible adivinar.
* **Prisma/TypeORM:** Configurarás tus modelos para que generen esto automáticamente (`@default(uuid())`).

---

## 16. PAYLOAD (Carga Útil)

**Definición**
En telecomunicaciones y software, es la parte de los datos transmitidos que es el **mensaje real** o la información útil que el remitente desea entregar, excluyendo las cabeceras (headers) o metadatos necesarios para el transporte. Es el contenido "puro".

> **Etimología:** Término compuesto de *pay* (pago) y *load* (carga). Proviene del transporte y la logística militar/camionera: se refiere a la carga por la que el cliente paga para ser transportada (la mercancía), restando el peso del camión, el combustible y el conductor.

**Contexto en el Proyecto**
Te encontrarás con el término "Payload" en dos sitios críticos:
1.  **JWT Payload:** Dentro de tus tokens de autenticación, el payload es el objeto JSON que contiene los datos del usuario (`{ "sub": 123, "username": "marvin" }`). Es la "carga" que viaja dentro del token.
2.  **API Body:** Cuando haces un **POST**, los datos del formulario que envías al backend se consideran el payload de la petición HTTP.

---

## 17. HEADER (Cabecera HTTP)

**Definición**
Son fragmentos de información suplementaria (metadatos) que se envían al principio de una petición o respuesta HTTP, antes del cuerpo (Payload). Sirven para que el cliente (navegador) y el servidor negocien cómo entenderse. No son visibles para el usuario en la interfaz, pero son vitales para la comunicación. Definen el tipo de contenido, la duración de la caché, las cookies y la autenticación.

> **Etimología:** Del inglés *head* (cabeza). Al igual que en una carta física el membrete y la fecha van arriba (en la cabecera) antes del texto, en los paquetes de datos esta información va "en cabeza", es lo primero que se lee al recibir el mensaje.

**Contexto en el Proyecto**
Configurar headers es esencial para que tu aplicación funcione:
* **Authorization Header:** Aquí es donde "pegas" tu Token JWT (`Authorization: Bearer <token>`) para decirle al servidor quién eres.
* **Content-Type:** Le dice al servidor: "Oye, lo que te estoy enviando en el payload es un JSON" (`application/json`).
* **CORS:** Como vimos antes, los headers de CORS son los que permiten que tu Frontend hable con tu Backend.

---

## 18. ENDPOINT (Punto Final)

**Definición**
Es una ubicación digital específica dentro de una API desde la cual se puede acceder a un recurso o servicio. Técnicamente, un Endpoint se define por la combinación de una **Ruta (URL)** y un **Método HTTP**.
* `/users` (GET) es un endpoint para leer usuarios.
* `/users` (POST) es *otro* endpoint distinto para crear usuarios, aunque la URL sea la misma.

> **Etimología:** Del inglés *end* (fin/extremo) y *point* (punto). Proviene de la telefonía y las redes físicas: se refería al punto terminal de un cable de conexión donde se enchufa el equipo del usuario. En la web, es donde "termina" la red y "empieza" la lógica de tu aplicación.

**Contexto en el Proyecto**
Tu Backend es básicamente una colección de Endpoints.
Cuando programas un Controlador en NestJS:
* `@Controller('game')` define la zona.
* `@Post('start')` define la acción.
* El **Endpoint** resultante que debe llamar el frontend es: `POST /api/game/start`.
Si el frontend intenta llamar a esa URL pero con `GET`, fallará ("Method Not Allowed") porque ese endpoint específico no existe.

---

## 19. URI (Uniform Resource Identifier)

**Definición**
Es una cadena de caracteres que identifica inequívocamente a un recurso (físico o abstracto) en una red. Es el concepto "padre" que engloba a las URLs.
* **URI:** Es el identificador (DNI).
* **URL (Locator):** Es un tipo de URI que además te dice *dónde* está y *cómo* llegar (la dirección postal completa con protocolo `https://`).
En la práctica diaria del desarrollo web, solemos usar URI y URL casi como sinónimos.

> **Etimología:** Acuñado por Tim Berners-Lee (padre de la Web).
* **Uniform:** Sigue una sintaxis estándar para que todos los navegadores la entiendan.
* **Resource:** Puede ser una imagen, un documento, un servicio o un usuario.
* **Identifier:** Lo distingue de todos los demás.

**Contexto en el Proyecto**
Verás este término a menudo en la documentación técnica y en las bases de datos.
* **Redirect URI:** En el flujo de OAuth (Loguearse con 42), necesitarás configurar una "Redirect URI". Es la dirección exacta a la que la API de 42 debe redirigir al usuario (ej. `http://localhost:8080/callback`) después de que haya puesto su contraseña correctamente. Si esta URI no coincide exactamente con la registrada, el login fallará por seguridad.

---

## 20. RUNTIME (Entorno de Ejecución)

**Definición**
Es el intervalo de tiempo en el que un programa de computadora se está ejecutando (en oposición al tiempo de compilación o diseño). También se refiere al software o sistema específico que proporciona la infraestructura necesaria para que ese código funcione. No es el código que escribes, sino "la caja" donde vive y respira tu código mientras funciona.

> **Etimología:** Del inglés *run* (correr/ejecutar) y *time* (tiempo). Literalmente "tiempo de ejecución".

**Contexto en el Proyecto**
Entender esto es vital para depurar errores.
* **Node.js:** Es el *Runtime* de tu Backend. Permite que JavaScript (que normalmente solo vive en navegadores) funcione en el servidor.
* **Runtime Errors:** Son los errores que ocurren *mientras* juegas (ej. el servidor se cae porque intentó acceder a un usuario que ya no existe), a diferencia de los errores de compilación que TypeScript te marca en rojo antes de empezar.

---

## 21. DOM (Document Object Model)

**Definición**
Es una interfaz de programación para documentos web. Representa la estructura de tu página HTML como un **árbol de nodos y objetos**. Gracias al DOM, los lenguajes de programación (como JavaScript) pueden acceder al documento para cambiar su estructura, estilo o contenido dinámicamente.
* **Visualización:** Cuando haces "Click derecho -> Inspeccionar" en Chrome, lo que ves *no* es el archivo HTML original, es el DOM (la versión viva y actual de la página).

> **Etimología:**
* **Document:** El archivo web.
* **Object:** Cada etiqueta HTML (`<div>`, `<body>`) se convierte en un objeto de código manipulable.
* **Model:** Es la representación estructural (el mapa).

**Contexto en el Proyecto**
El DOM es lento. Cada vez que cambias algo en el DOM (ej. mover un personaje un píxel), el navegador tiene que recalcular diseños y repintar la pantalla. Si intentas hacer un juego manipulando el DOM directamente miles de veces por segundo, el navegador se congelará.

---

## 22. VIRTUAL DOM (DOM Virtual)

**Definición**
Es un concepto de programación donde una representación ideal o "virtual" de la interfaz de usuario se mantiene en memoria y se sincroniza con el DOM "real". Es una copia ligera.
En lugar de renderizar todo el cambio en la pantalla inmediatamente, el framework compara la versión nueva del Virtual DOM con la anterior (proceso llamado "Diffing"), calcula la forma más eficiente de hacer los cambios y solo actualiza lo estrictamente necesario en el DOM real.

> **Etimología:** "Virtual" se refiere a que existe en esencia o efecto, pero no en la forma física o real completa. Es un "borrador" en memoria.

**Contexto en el Proyecto**
Esta es la magia detrás de frameworks modernos como **React** o **Vue**.
* Cuando llega un mensaje al chat, tu código actualiza el estado.
* El Framework actualiza el Virtual DOM (rapidísimo).
* El Framework detecta que solo ha cambiado *una* línea de texto y actualiza *solo* ese pequeño `<div>` en el navegador real, sin recargar toda la lista de mensajes. Esto hace que la aplicación se sienta fluida e instantánea.

---

## 23. HEALTH (Health Check / Estado de Salud)

**Definición**
En arquitectura de software y DevOps, se refiere a la capacidad de una aplicación para comunicar su estado operativo. Un **Health Check** es un endpoint específico (API) diseñado para ser consultado por sistemas externos (como Docker o balanceadores de carga) para responder una pregunta simple: "¿Sigues funcionando correctamente?".
* **Liveness:** ¿La aplicación está encendida o se ha bloqueado?
* **Readiness:** ¿La aplicación está lista para recibir tráfico (ya se conectó a la Base de Datos) o sigue cargando?

> **Etimología:** Del inglés antiguo *hælþ*, que significa "totalidad", "estar entero" o "sano". Es una metáfora biológica aplicada a las máquinas: tratamos a los servicios como organismos vivos. Si el "corazón" (heartbeat) no late, el sistema se considera "muerto" (down).

**Contexto en el Proyecto**
Es fundamental para que tu entorno de **Docker** sea robusto.
Deberías implementar un endpoint `GET /health` en tu Backend.
* Este endpoint no solo devuelve "OK", sino que intenta hacer una consulta simple a la base de datos.
* Si la conexión a la base de datos falla, el endpoint devuelve error (500).
* Docker detecta este error y puede reiniciar automáticamente el contenedor del Backend para intentar arreglarlo sin que tú tengas que intervenir.

---

## 24. MOCK (Objeto Simulado)

**Definición**
En el desarrollo de software y pruebas (testing), un Mock es un objeto falso que imita el comportamiento de componentes reales (como una base de datos, una API externa o un servidor) de una manera controlada. Permite probar una parte específica del código aislándola de sus dependencias externas.
* **Propósito:** Si estás probando una función automática de "enviar email de bienvenida", no quieres enviar realmente un correo cada vez que ejecutas el test. Usas un Mock del servicio de correo que finge haberlo enviado y devuelve "OK".

> **Etimología:** Del verbo inglés *to mock*. Aunque comúnmente significa "burlarse", en contextos técnicos y de manufactura significa "imitar" o "falsificar" (ej. *mockup* o *mock trial* - juicio simulado). Es una "imitación" que se hace pasar por la pieza original para fines de prueba.

**Contexto en el Proyecto**
Usarás Mocks constantemente cuando escribas tests unitarios con **Jest** (el framework de testing de NestJS).
* **Escenario:** Quieres probar si tu lógica de login funciona.
* **Problema:** No puedes depender de que la API de 42 esté online o de tener internet durante el test.
* **Solución:** Creas un **Mock** de la llamada a la API de 42. Le dices a tu test: *"Cuando el código intente llamar a 42, no salgas a internet, simplemente devuélveme este usuario falso inmediatamente"*. Así aseguras que pruebas *tu* código, y no la conexión a internet.

---

## 25. BOOTSTRAP (Arranque / Inicialización)

**Definición**
En el contexto de la arquitectura de software (y no confundir con la famosa librería de CSS), el "Bootstrapping" es el proceso de arranque e inicialización de una aplicación. Es la secuencia de código que se ejecuta primero para cargar los módulos necesarios, configurar las dependencias y poner el servidor a "escuchar" peticiones. Es la chispa de encendido.

> **Etimología:** Proviene de la frase inglesa "Pull oneself up by one's bootstraps" (levantarse a uno mismo tirando de las lengüetas de las botas). Hace referencia a un proceso autosuficiente que se inicia sin ayuda externa. En informática, es cómo un programa carga sus propias herramientas para poder empezar a funcionar.

**Contexto en el Proyecto**
Encontrarás este término explícitamente en tu archivo `main.ts` del Backend (NestJS).
Verás una función `async function bootstrap()`.
* Dentro de esa función es donde se crea la instancia de la aplicación (`NestFactory.create`).
* Se configuran los puertos.
* Se activan las validaciones globales.
* Si esa función falla, tu servidor ni siquiera llega a encenderse.

---

## 26. MIDDLEWARE (Software Intermediario)

**Definición**
Es una función que se ejecuta **durante** el ciclo de vida de una petición HTTP, situándose "en medio" de la recepción de la petición y la ejecución del controlador final. Tiene acceso al objeto `Request` (petición), al objeto `Response` (respuesta) y a la función `next()`.
Los Middlewares pueden:
1. Ejecutar código.
2. Modificar la petición o la respuesta.
3. Terminar el ciclo (responder antes de tiempo).
4. Pasar el control a la siguiente función.

> **Etimología:** Compuesto de *middle* (medio) y *software* (mercancía/programa). Es el "cemento" que une las capas del sistema, actuando como tubería inteligente por donde pasan los datos antes de llegar a su destino.

**Contexto en el Proyecto**
En NestJS/Express, los usarás para tareas de "fontanería" que no son lógica de negocio pura:
* **Logger:** Un middleware que imprime en la consola "Petición recibida en /chat" cada vez que alguien entra.
* **Body Parser:** Transforma el texto crudo que llega de internet en un objeto JSON que tu código pueda leer. Sin este middleware, tu backend no entendería los datos que le envía el frontend.

---

## 27. MIDDLEWARE GLOBAL

**Definición**
Es un tipo de Middleware que se configura para aplicarse a **todas** las rutas y controladores de la aplicación sin excepción. Una vez registrado, cualquier petición que entre al servidor, vaya a donde vaya (sea al Chat, al Juego o al Login), pasará obligatoriamente por este filtro antes de llegar a su destino.

**Contexto en el Proyecto**
Son esenciales para la seguridad base y la configuración del entorno. Se suelen declarar dentro de la función `bootstrap()` que vimos antes.
* **CORS:** Probablemente lo configurarás como global (`app.enableCors()`) para que el Frontend pueda conectarse a cualquier parte del Backend.
* **Seguridad:** Librerías como `helmet` se instalan como middleware global para proteger todos los endpoints contra ataques comunes ocultando cabeceras sensibles.
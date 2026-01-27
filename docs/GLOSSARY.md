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
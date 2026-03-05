# 5. Conceptos de Infraestructura – Contenedores

Este documento explica los conceptos básicos de **contenedores** y **Docker**,
pensados para un primer proyecto web grande como **Transcendence**.

No es una guía de comandos, sino una **guía mental**: qué es cada cosa y por qué existe.

---

## 5.1 ¿Qué es un contenedor?

Un **contenedor** es una forma de ejecutar una aplicación junto con **todo lo que necesita**:
- el código
- las dependencias
- la configuración
- el entorno de ejecución

Todo va empaquetado y **aislado del resto del sistema**.

> Un contenedor asegura que la aplicación se ejecute igual  
> en tu ordenador, en el de tu compañero y en el servidor final.

---

## 5.2 ¿Por qué usar contenedores?

| Problema clásico                              | Solución con contenedores                    |
|---------------------------------------------|---------------------------------------------|
| “En mi máquina funciona”                    | Entorno idéntico para todos                 |
| Dependencias incompatibles                  | Cada servicio va aislado                    |
| Configurar todo a mano                      | Todo definido en archivos                   |
| Escalar servicios                           | Copias rápidas de contenedores              |

### En el contexto de Transcendence
- Frontend, backend y base de datos **no se pisan**
- Cada parte puede usar su propio lenguaje
- Facilita trabajar en equipo
- Facilita la evaluación en 42

---

## 5.3 Docker

**Docker** es la herramienta que permite:
- crear contenedores
- ejecutarlos
- conectarlos entre sí

Docker introduce tres conceptos clave:

---

## 5.4 Imágenes

Una **imagen Docker** es una **plantilla inmutable**.

Contiene:
- sistema base (Linux mínimo)
- runtime (Node, Python, etc.)
- dependencias
- tu código

> Una imagen es como una **receta**  
> Un contenedor es el **plato servido**

### Ejemplo mental
- Imagen: “Backend Node.js con Express”
- Contenedor: “Backend ejecutándose ahora mismo”

---

## 5.5 Contenedores

Un **contenedor** es una **instancia en ejecución** de una imagen.

Características:
- Aislado del sistema
- Tiene su propio filesystem
- Puede iniciarse, pararse y borrarse

⚠️ Importante:
- Si borras un contenedor, **sus datos internos se pierden**
- Por eso existen los volúmenes

---

## 5.6 Volúmenes

Un **volumen** es almacenamiento persistente **fuera del contenedor**.

Se usa para:
- bases de datos
- archivos importantes
- datos que no deben perderse

### Ejemplo
- Contenedor de PostgreSQL → se borra
- Volumen → sigue existiendo
- Nueva instancia → reutiliza los datos

| Sin volumen            | Con volumen              |
|------------------------|--------------------------|
| Datos se pierden       | Datos persisten          |
| Solo pruebas           | Producción / proyecto real |

---

## 5.7 ¿Cómo se comunican los contenedores?

### 1️⃣ Redes Docker

Docker crea **redes virtuales**.

- Los contenedores en la misma red:
  - pueden hablar entre ellos
  - usando **nombres**, no IPs

Ejemplo:
- `frontend` → llama a `backend`
- `backend` → llama a `database`

---

### 2️⃣ Puertos

Los contenedores pueden **exponer puertos**.

| Ejemplo                | Significado                          |
|------------------------|--------------------------------------|
| `3000:3000`            | Puerto local → puerto del contenedor |
| `5432:5432`            | PostgreSQL accesible                 |

Sirve para:
- acceder desde tu navegador
- acceder desde fuera de Docker

---

## 5.8 Docker Compose

**Docker Compose** permite definir **toda la aplicación** en un solo archivo.

Con Compose defines:
- servicios (frontend, backend, db)
- redes
- volúmenes
- variables de entorno

### Idea clave
> Un solo comando puede levantar todo el proyecto.

### Ejemplo mental (no técnico)
- Servicio `frontend`
- Servicio `backend`
- Servicio `database`
- Todos conectados
- Todos reproducibles

---

## 5.9 Variables de entorno

Los contenedores se configuran usando **variables de entorno**:

- credenciales
- URLs
- puertos
- secretos

Ventajas:
- No están hardcodeadas
- Cambias config sin tocar código
- Más seguro

---

## 5.10 Resumen visual

| Concepto      | Qué es                                      |
|---------------|---------------------------------------------|
| Imagen        | Plantilla para crear contenedores           |
| Contenedor    | Imagen en ejecución                         |
| Volumen       | Datos persistentes                          |
| Red Docker    | Comunicación entre contenedores             |
| Docker        | Herramienta para gestionar contenedores     |
| Docker Compose| Orquestador simple de múltiples contenedores|

---

## 5.11 Idea clave final

Los contenedores permiten que:

- cada parte del proyecto viva aislada
- diferentes lenguajes convivan
- el entorno sea reproducible
- el proyecto sea escalable y limpio

No hacen magia.  
Solo **ordenan el caos**.

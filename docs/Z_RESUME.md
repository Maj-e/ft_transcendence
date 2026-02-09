# Guía Viva del Proyecto Transcendence (42)

> Documento base para entender, planificar y evolucionar el proyecto. Este archivo está diseñado para crecer con el tiempo.

---

## 1. Visión General del Proyecto

### 1.1 Objetivo Principal

Crear una plataforma web para estudiantes de 42 que incluya:

* Sistema de autenticación
* Página principal
* Dashboard personalizable
* RPG 2.5D donde los estudiantes puedan luchar entre sí en batallas de coalición

### 1.2 Tipo de Producto

* Aplicación Web Full Stack
* Plataforma Social + Juego Online

### 1.3 Usuarios Objetivo

* Estudiantes de 42
* Posible expansión futura a otros usuarios

---

## 2. Arquitectura General (Nivel Alto)

### 2.1 Capas del Sistema

#### Frontend

Interfaz que ve el usuario.

Ejemplos:

* Web UI
* Animaciones
* Juego 2.5D (renderizado cliente o híbrido)

#### Backend

Lógica del sistema.

Ejemplos:

* Autenticación
* Gestión de usuarios
* Matchmaking
* Lógica del juego

#### Base de Datos

Almacenamiento de datos.

Ejemplos:

* Usuarios
* Estadísticas
* Inventario
* Historial de combates

#### Infraestructura

Cómo corre todo.

Ejemplos:

* Contenedores
* Redes
* Puertos
* Gateway
* Deploy

---

## 3. Posibles Grandes Módulos del Proyecto

### 3.1 Autenticación

* Login
* Registro
* OAuth (¿42 Intra?)
* JWT / Sesiones

### 3.2 Perfil / Dashboard

* Personalización UI
* Estadísticas
* Historial
* Amigos / Coaliciones

### 3.3 Sistema Social

* Chat
* Invitaciones
* Lista de amigos
* Clanes / Coaliciones

### 3.4 Motor del Juego (RPG 2.5D)

* Sistema de combate
* Física básica
* Sincronización multiplayer
* Estado del jugador

### 3.5 Backend Core

* API principal
* Gestión usuarios
* Gestión partidas
* Seguridad

### 3.6 Servicios Auxiliares (Futuro)

* Matchmaking
* Chat service
* Ranking service
* Analytics

---

## 4. Stack Tecnológico (A Completar Poco a Poco)

### 4.1 Frontend

Posibles opciones:

* React
* Vue
* Svelte

Preguntas:

* ¿Necesito framework o vanilla?
* ¿Qué usa normalmente 42?
* ¿Cómo se conecta con backend?

---

### 4.2 Backend

Posibles opciones:

* Node.js (Express, NestJS)
* Python (FastAPI, Django)
* Go

Preguntas:

* ¿Qué lenguaje es mejor para realtime?
* ¿Necesito WebSockets?

---

### 4.3 Base de Datos

Opciones:

* PostgreSQL
* MySQL
* MongoDB

Preguntas:

* ¿SQL o NoSQL para este proyecto?
* ¿Cómo diseño el schema?

---

### 4.4 Juego 2.5D

Opciones:

* Three.js
* Babylon.js
* Phaser
* Motor propio

Preguntas:

* ¿Qué significa exactamente 2.5D en mi caso?
* ¿Cliente autoritativo o servidor autoritativo?

---

## 5. Conceptos de Infraestructura que Necesito Entender

### 5.1 Contenedores

* Docker
* Imágenes
* Volúmenes

Preguntas:

* ¿Por qué usar contenedores?
* ¿Cómo se comunican?

---

### 5.2 Microservicios vs Monolito

Monolito:

* Más fácil al principio

Microservicios:

* Más escalable
* Más complejo

Pregunta clave:

* ¿Qué exige el proyecto Transcendence?

---

### 5.3 Puertos y Redes

Preguntas:

* ¿Qué es un puerto realmente?
* ¿Cómo se conectan servicios entre sí?

---

### 5.4 API Gateway

Preguntas:

* ¿Necesito uno?
* ¿Para qué sirve realmente?

---

## 6. Multiplayer y Tiempo Real

Conceptos a investigar:

* WebSockets
* Game loops
* Sincronización cliente-servidor
* Latencia
* Predicción cliente

---

## 7. Seguridad

Conceptos:

* Hashing passwords
* JWT
* OAuth
* Rate limiting
* Protección ataques comunes

---

## 8. DevOps y Deploy

Conceptos:

* CI/CD
* Docker Compose
* Kubernetes (tal vez demasiado pronto)
* Hosting

---

## 9. Dependencias

Concepto:
Bibliotecas externas que usa el proyecto.

Preguntas:

* ¿Cómo elegir dependencias?
* ¿Cómo mantenerlas?

---

## 10. Extra

* Logs
* Monitorización
* Testing automatizado
* Migraciones DB
* Versionado API
* Feature flags
* Observabilidad

---

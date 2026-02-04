# Seguridad Web

## Hashing de Passwords

### ¿Qué es?

El hashing es el proceso de convertir una contraseña en un valor irrevertible mediante un algoritmo matemático.

El servidor nunca guarda la contraseña real, solo su hash.

---

### ¿Por qué es importante?

Si la base de datos es comprometida:

* Los atacantes no obtienen contraseñas reales
* Solo obtienen hashes difíciles de revertir

---

### Buenas Prácticas

* Usar algoritmos seguros: bcrypt, argon2
* Usar salt (valor aleatorio añadido antes del hash)
* Nunca usar MD5 o SHA1 para passwords

---

## JWT (JSON Web Token)

### ¿Qué es?

Un token firmado que permite autenticar usuarios sin mantener sesión en el servidor.

---

### Cómo funciona

1. Usuario hace login
2. Servidor valida credenciales
3. Servidor genera JWT firmado
4. Cliente guarda token
5. Cliente envía token en cada request

---

### Ventajas

* Stateless
* Escalable
* Fácil de usar en APIs

---

### Buenas Prácticas

* Tokens cortos en duración
* Refresh tokens separados
* Firmar con claves seguras

---

## OAuth

### ¿Qué es?

Protocolo que permite login mediante servicios externos (Google, GitHub, etc).

---

### Cómo funciona

1. Usuario elige login externo
2. Redirige al proveedor
3. Usuario autoriza
4. Proveedor devuelve token
5. Servidor crea sesión o JWT

---

### Ventajas

* No gestionas passwords
* Mejor experiencia usuario
* Seguridad delegada

---

## Rate Limiting

### ¿Qué es?

Limita número de requests que un cliente puede hacer en un tiempo determinado.

---

### ¿Para qué sirve?

* Prevenir ataques brute force
* Prevenir spam
* Proteger recursos del servidor

---

### Ejemplo

* 100 requests por minuto por IP
* 5 intentos de login por minuto

---

## Protección Contra Ataques Comunes

### SQL Injection

Evitar:

* Queries concatenadas

Usar:

* Prepared statements
* ORM

---

### XSS (Cross Site Scripting)

Evitar:

* Renderizar HTML sin sanitizar

Usar:

* Escape de inputs
* Librerías sanitización

---

### CSRF (Cross Site Request Forgery)

Evitar:

* Requests no autenticados desde otros sitios

Usar:

* CSRF tokens
* SameSite cookies

---

### DDoS

Mitigación:

* Rate limiting
* CDN
* Load balancing

---

## Seguridad en el Proyecto Transcendence

### Autenticación

* Hashing passwords con bcrypt o argon2
* JWT para sesiones
* OAuth opcional para login social

---

### Protección Backend

* Rate limiting en login
* Validación estricta de inputs
* Sanitización de datos

---

### Seguridad Multiplayer

* Servidor valida todas las acciones
* Nunca confiar en cliente

---

## Estrategia Recomendada (Primera Versión)

Implementar primero:

* Hashing seguro
* JWT básico
* Rate limiting en login
* Validación inputs

---

## Mejoras Futuras

* OAuth providers
* WAF (Web Application Firewall)
* Monitorización seguridad
* Alertas actividad sospechosa

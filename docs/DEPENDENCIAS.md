# Dependencias

## ¿Qué son las Dependencias?

Las dependencias son bibliotecas externas que el proyecto utiliza para añadir funcionalidades sin tener que implementarlas desde cero.

Ejemplos:

* Frameworks frontend (React, Vue)
* Librerías backend (Express, Fastify)
* Seguridad (bcrypt, jsonwebtoken)
* Base de datos (ORMs como Prisma o TypeORM)

---

## ¿Por qué usar Dependencias?

* Aceleran desarrollo
* Evitan reinventar la rueda
* Permiten usar soluciones probadas

---

## Riesgos de las Dependencias

* Vulnerabilidades de seguridad
* Abandono del proyecto
* Cambios incompatibles en actualizaciones
* Demasiadas dependencias aumentan complejidad

---

## ¿Cómo Elegir Dependencias?

### 1. Comunidad Activa

Comprobar:

* Frecuencia de commits
* Issues respondidos
* Última actualización reciente

---

### 2. Popularidad y Uso en Industria

Más usuarios normalmente significa:

* Más tests en producción
* Más documentación
* Más soluciones online

---

### 3. Mantenimiento Activo

Evitar librerías sin updates recientes.

---

### 4. Documentación

Debe ser clara, completa y actualizada.

---

### 5. Seguridad

Buscar historial de vulnerabilidades.

---

### 6. Tamaño y Complejidad

Evitar librerías gigantes si solo necesitas una función pequeña.

---

## Regla Práctica

Antes de añadir una dependencia:

* ¿Realmente la necesito?
* ¿Está mantenida?
* ¿Es estándar en la industria?

---

## ¿Cómo Mantener Dependencias?

### 1. Actualizar Regularmente

Evita acumular muchas versiones atrasadas.

---

### 2. Monitorizar Vulnerabilidades

Herramientas comunes:

* npm audit
* Dependabot
* Snyk

---

### 3. Versionado Controlado

Evitar usar versiones totalmente abiertas.

Ejemplo:

Mejor:

```
^1.2.3
```

Peor:

```
*
```

---

### 4. Testear Antes de Actualizar

Siempre probar después de actualizar dependencias.

---

### 5. Eliminar Dependencias No Usadas

Reduce superficie de ataque y complejidad.

---

## Dependencias en el Proyecto Transcendence

### Frontend

Ejemplos posibles:

* Framework frontend
* Librerías de renderizado gráfico
* Cliente WebSocket

---

### Backend

Ejemplos posibles:

* Framework servidor
* Librerías autenticación
* ORM base de datos

---

### DevOps

Ejemplos posibles:

* Librerías logging
* Librerías monitoring

---

## Estrategia Recomendada (Primera Versión)

* Usar pocas dependencias
* Usar librerías estándar y conocidas
* Evitar dependencias experimentales

---

## Señales de Buen Manejo de Dependencias

* Proyecto estable
* Actualizaciones controladas
* Pocas vulnerabilidades

---

## Señales de Mal Manejo

* Muchas dependencias innecesarias
* Dependencias sin mantenimiento
* Errores tras cada update

---

## Buenas Prácticas

* Documentar por qué se usa cada dependencia
* Revisar dependencias cada cierto tiempo
* Automatizar auditorías de seguridad

# DevOps y Deploy

## ¿Qué es DevOps?

DevOps es el conjunto de prácticas que combinan desarrollo de software (Dev) y operaciones (Ops) para automatizar, mejorar y acelerar el ciclo de desarrollo, testing y despliegue.

---

## CI/CD

### CI (Continuous Integration)

Consiste en integrar cambios de código frecuentemente en el repositorio principal.

Cada vez que alguien hace push:

* Se ejecutan tests automáticos
* Se validan builds
* Se verifica calidad del código

---

### CD (Continuous Delivery / Continuous Deployment)

#### Continuous Delivery

El código está siempre listo para deploy manual.

#### Continuous Deployment

El código se deploya automáticamente si pasa tests.

---

### Beneficios

* Detectar bugs rápido
* Evitar romper producción
* Automatizar tareas repetitivas

---

## Docker Compose

### ¿Qué es Docker?

Tecnología para empaquetar aplicaciones con todas sus dependencias en contenedores.

---

### ¿Qué es Docker Compose?

Permite definir y ejecutar múltiples contenedores con un solo archivo.

---

### Ejemplo de Uso

Para levantar:

* Backend
* Frontend
* Base de datos
* Redis

Todo con un solo comando.

---

### Ventajas

* Entorno reproducible
* Fácil desarrollo local
* Configuración centralizada

---

## Kubernetes

### ¿Qué es?

Sistema para orquestar contenedores a gran escala.

---

### ¿Qué hace?

* Escala contenedores automáticamente
* Reinicia contenedores caídos
* Balancea carga
* Gestiona tráfico

---

### ¿Lo necesitas ahora?

Probablemente no para un primer proyecto.

Docker Compose suele ser suficiente.

---

## Hosting

### ¿Qué es?

Lugar donde corre tu aplicación en internet.

---

### Tipos

#### VPS

Servidor virtual configurable.

Ejemplos:

* DigitalOcean
* Hetzner
* AWS EC2

---

#### PaaS

Plataforma que gestiona infraestructura.

Ejemplos:

* Render
* Railway
* Fly.io

---

#### Cloud Completo

Servicios complejos y escalables.

Ejemplos:

* AWS
* Google Cloud
* Azure

---

## DevOps en el Proyecto Transcendence

### Desarrollo

* Docker Compose para entorno local

---

### Testing

* CI con GitHub Actions o GitLab CI

---

### Deploy Inicial

* Hosting PaaS simple
* Deploy automático con CI/CD

---

## Estrategia Recomendada (Primera Versión)

Implementar:

* Docker Compose
* CI básico (tests + build)
* Deploy automático simple

---

## Mejoras Futuras

* Kubernetes
* Auto scaling
* Observabilidad avanzada
* Multi región

---

## Buenas Prácticas

* Automatizar testing
* Automatizar deploy
* Usar entornos separados (dev / staging / prod)
* Monitorizar aplicación

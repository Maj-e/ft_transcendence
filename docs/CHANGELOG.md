# CHANGELOG — ft_transcendence

Registro detallado de todos los cambios realizados en el proyecto.

---

## Sesión 2 — Fixes, Game UX, Learning Modules

### 1. Fix: Página en blanco después del login

**Problema:** Tras pulsar "Login with 42", la página quedaba completamente en blanco.

**Causas encontradas (3):**

| # | Causa | Archivo |
|---|-------|---------|
| 1 | `LoginButton` hacía `window.location.href = "http://localhost:8080/home"` — navegación dura al puerto equivocado (el proxy está en 8443/SSL), y además saltaba React Router completamente | `LoginButton.tsx` |
| 2 | El `Dockerfile` de producción del frontend (nginx) no tenía fallback SPA → cualquier ruta distinta de `/` devolvía 404 | `frontend/Dockerfile` |
| 3 | `Home.css` usaba la clase `.home` pero el JSX de `Home.tsx` usaba `.home-container` | `Home.css` |

**Solución:**

- **LoginButton.tsx** — Reemplazado `window.location.href` por `useNavigate()` de react-router-dom:
  ```tsx
  import { useNavigate } from "react-router-dom";
  const navigate = useNavigate();
  navigate("/home");
  ```

- **frontend/Dockerfile** — Añadido fallback SPA en la config de nginx:
  ```dockerfile
  RUN printf 'server { listen 80; location / { root /usr/share/nginx/html; try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf
  ```

- **Home.css** — Corregido `.home` → `.home-container`

---

### 2. Paneles retráctiles (Collapsible)

**Nuevo archivo:** `frontend/src/pages/Game/Collapsible.tsx`

Componente wrapper reutilizable que permite colapsar/expandir cualquier panel del juego.

- Header semi-transparente con hover
- Flecha rotativa (▸ / ▾) como indicador
- Animación CSS con `max-height` transition (0 ↔ 600px)
- Props: `title`, `defaultOpen`, `children`

**Archivos modificados para integrar Collapsible:**

| Archivo | Cambio |
|---------|--------|
| `Game.tsx` | Todos los paneles (Player Stats, Spells, Turn Order, Combat Log, Chat) envueltos en `<Collapsible>` |
| `PanelPlayer.tsx` | Eliminado bg/border/shadow del `panelStyle` (ahora lo proporciona Collapsible) |
| `CombatLog.tsx` | Eliminado contenedor con bg/border/shadow y header "Combat Log" |
| `HUD.tsx` | TurnOrder: eliminado contenedor con bg/border/shadow y header "Turn Order" |

---

### 3. Chat placeholder

**Nuevo archivo:** `frontend/src/pages/Game/ChatPanel.tsx`

Panel de chat local (placeholder para futuro WebSocket):

- Mensajes locales con input + botón enviar
- Mensajes de sistema explicando que es un placeholder
- Auto-scroll al último mensaje
- Prop: `playerName`
- Integrado en el sidebar derecho de `Game.tsx`

---

### 4. Zoom al ratón + rotación centrada en el tablero

**Componente nuevo en Game.tsx:** `ZoomToMouse`

- Captura evento `wheel` en el canvas
- Convierte posición del ratón a NDC (Normalized Device Coordinates)
- Usa `Raycaster` + `Plane(y=0)` para encontrar el punto de intersección en el suelo
- Desplaza `camera.position` un ±6% hacia/desde ese punto según dirección del scroll
- `OrbitControls` configurado con `enablePan={false}` para que la rotación siempre gire alrededor del centro del tablero

**Resultado:** El zoom acerca hacia donde está el ratón, pero la rotación siempre orbita el centro del tablero.

---

### 5. Fondo medieval 3D

**Nuevo archivo:** `frontend/src/pages/Game/MedievalBg.tsx`

Escena 3D procedural que rodea el tablero de juego:

| Elemento | Descripción |
|----------|-------------|
| **Torres** | 4 torres en las esquinas (cilindro piedra + cono tejado + pointlight) |
| **Murallas** | 4 muros conectando las torres |
| **Estandartes** | 4 banderas de colores (palo + tela + ornamento) |
| **Antorchas** | 4 luces puntuales con PointLight |
| **Arena** | Suelo de hierba + tierra + bordes de piedra |
| **Niebla** | Fog atmosférica para profundidad |

Paleta flat-shaded que combina con los modelos KayKit.

**Game.tsx** — Background cambiado de color sólido `THEME.bg` a gradiente radial:
```css
background: radial-gradient(ellipse at center, #1a1a2e 0%, #0f0f1a 60%, #050510 100%)
```

---

### 6. Módulos de aprendizaje (estilo campus 42)

Creados en `modules/` — nivel principiante (nivel 0), temática RPG, formato 42:

| Carpeta | Lenguaje | Módulos | Archivos | Temas |
|---------|----------|---------|----------|-------|
| `modules/python/` | Python | 4 (00-03) | ~55 | Basics, Data Structures, Functions, OOP |
| `modules/javascript/` | JavaScript | 4 (00-03) | ~69 | Basics, Arrays/Objects, Functions/Async, Classes/Modules |
| `modules/typescript/` | TypeScript | 4 (00-03) | ~54 | Type Basics, Advanced Types, Classes, Real Project Patterns |
| `modules/html_css/` | HTML & CSS | 3 (00-02) | ~43 | HTML Basics, CSS Fundamentals, Build a Landing Page |
| `modules/react/` | React | 3 (00-02) | ~36 | Components/JSX, State/Hooks, Patterns (capstone: PanelPlayer) |
| `modules/docker/` | Docker | 5 docs | 5 | Docker, Compose, Networking, Exercises, Project Architecture |

Cada módulo tiene:
- `subject.md` con explicación teórica
- Ejercicios (`ex00/`, `ex01/`, ...) con `subject.md` + archivo base
- Soluciones en `solution/`
- README general del lenguaje

---

## Sesión 1 — Game Engine, Weapons, Spells, Movement

### 7. Sistema de movimiento Manhattan

**Archivo:** `Game.tsx` (función `getReachableCells`)

- Eliminado movimiento diagonal
- Implementada distancia Manhattan: `|dx| + |dy| ≤ moveRange`
- Las celdas alcanzables forman un patrón de diamante
- Razón: turnos más tácticos y predecibles en un tablero de casillas

---

### 8. Armas procedurales (geometría Three.js)

**Archivo:** `Game.tsx` (componente `WeaponMesh`)

Reemplazada la carga de modelos `.gltf` (que fallaba) por geometrías procedurales en Three.js:

| Arma | Geometría |
|------|-----------|
| Sword | Hoja (BoxGeometry alargada) + guarda (BoxGeometry ancha) + mango (CylinderGeometry) |
| Axe | Mango cilíndrico + cabeza curva (LatheGeometry) |
| Staff | Palo largo (CylinderGeometry) + orbe (SphereGeometry) + anillos orbitales (TorusGeometry) |
| Bow | Arco curvo (TubeGeometry + catenary path) + cuerda (line) |
| Dagger | Hoja corta + guarda + mango |
| Hammer | Mango + cabeza rectangular (BoxGeometry) |

Cada arma con colores KayKit flat-shaded y se renderiza en la mano del personaje.

---

### 9. Sistema de hechizos (Mage spells)

**Archivos:** `Game.tsx` (componente Spells panel + `castSpell` + `SpellEffect3D`)

7 hechizos para la clase Mage:

| Hechizo | Tipo | MP | Cooldown | Efecto |
|---------|------|-----|----------|--------|
| Fireball | damage | 15 | 1 | 30 daño + efecto fuego |
| Ice Shard | damage | 12 | 1 | 22 daño + efecto hielo |
| Lightning | damage | 20 | 2 | 40 daño + efecto rayo |
| Heal | heal | 18 | 2 | +25 HP |
| Shield | buff | 10 | 3 | +5 DEF temporal |
| Drain | damage+heal | 22 | 2 | 20 daño + heal 50% |
| Meteor | aoe_damage | 35 | 4 | 50 daño area |

Sistema completo:
- Tracking de MP (mana points)
- Cooldowns por turno
- Efectos 3D animados (partículas, esferas, rayos)
- Panel de hechizos en el sidebar con botones deshabilitados si no hay MP/cooldown
- Selección de target para hechizos ofensivos

---

### 10. Paneles responsive

**Archivos:** `Game.tsx`, `PanelPlayer.tsx`, `CombatLog.tsx`, `HUD.tsx`

- Layout flex con sidebars izquierdo/derecho + canvas central
- Sidebars con scroll y ancho fijo
- Panel de jugador, spells, turn order (izquierda)
- Combat log (derecha)
- Todos con tema semi-transparente oscuro

---

### 11. Limpieza de mocks en api.ts y socket.ts

**Archivos:** `frontend/src/lib/api.ts`, `frontend/src/lib/socket.ts`

- Eliminados datos mock hardcodeados
- `api.ts`: solo funciones fetch reales contra el gateway
- `socket.ts`: solo conexión Socket.IO real contra el gateway
- Sin datos ficticios que interfirieran con la lógica real

---

## Resumen de archivos

### Archivos nuevos creados

| Archivo | Descripción |
|---------|-------------|
| `frontend/src/pages/Game/Collapsible.tsx` | Componente wrapper collapse/expand |
| `frontend/src/pages/Game/ChatPanel.tsx` | Chat placeholder local |
| `frontend/src/pages/Game/MedievalBg.tsx` | Escena 3D medieval (torres, murallas, arena) |
| `modules/python/**` | ~55 archivos de aprendizaje Python |
| `modules/javascript/**` | ~69 archivos de aprendizaje JavaScript |
| `modules/typescript/**` | ~54 archivos de aprendizaje TypeScript |
| `modules/html_css/**` | ~43 archivos de aprendizaje HTML/CSS |
| `modules/react/**` | ~36 archivos de aprendizaje React |
| `modules/docker/**` | 5 documentos Docker/Compose/Networking |

### Archivos modificados

| Archivo | Cambios |
|---------|---------|
| `frontend/src/components/LoginButton/LoginButton.tsx` | `useNavigate()` en lugar de `window.location.href` |
| `frontend/Dockerfile` | SPA fallback nginx config |
| `frontend/src/pages/home/Home.css` | Clase `.home` → `.home-container` |
| `frontend/src/pages/Game/Game.tsx` | Collapsible panels, ChatPanel, MedievalBg, ZoomToMouse, medieval gradient bg, enablePan=false |
| `frontend/src/pages/Game/PanelPlayer.tsx` | Eliminado styling container (delegado a Collapsible) |
| `frontend/src/pages/Game/CombatLog.tsx` | Eliminado styling container y header |
| `frontend/src/pages/Game/HUD.tsx` | TurnOrder: eliminado styling container y header |
| `frontend/src/lib/api.ts` | Eliminados mocks |
| `frontend/src/lib/socket.ts` | Eliminados mocks |

---

*Generado automáticamente — actualizar después de cada sesión de desarrollo.*

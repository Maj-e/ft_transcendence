# Especificación completa del juego — Lo que hay que implementar en el frontend

> Documento generado a partir del análisis exhaustivo de `game-logic/`.

---

## 1. Arquitectura general

El backend lógico se estructura en:

```
game-logic/
├── data/              ← JSON estáticos (armas, talentos, buffs)
├── maps/              ← Mapas (matrices 2D)
├── srcs/
│   ├── classes/       ← Game, Player, Client
│   └── systems/
│       ├── characterClasses/   ← BaseClass + 5 clases de personaje
│       └── gameMechanics/      ← Combate, armas, talentos, buffs, dados
```

---

## 2. Clases de entidad

### 2.1 Game (clase principal)

| Propiedad | Tipo | Descripción |
|-----------|------|-------------|
| `players` | `Player[]` | Lista de jugadores activos |
| `maxId` | `number` | Autoincremento para IDs de jugador |
| `map` | `number[][]` | Mapa del juego (matriz 2D, 0 = vacío) |

**Métodos a reflejar en el frontend:**

| Método | Qué hace | Frontend debe… |
|--------|----------|-----------------|
| `addPlayer(name, type)` | Crea jugador con nombre único y posición aleatoria libre | Mostrar formulario de nombre + selector de clase; validar nombre único |
| `generateRandomPosition()` | Busca casilla vacía aleatoria | Renderizar jugador en posición inicial |
| `movePlayer(playerId, targetPosition)` | Mueve si: dentro de límites, casilla vacía, tiene AP > 0. Resta 1 AP | Animar movimiento, mostrar AP restantes, bloquear si AP = 0 |
| `isEmptyCell(position)` | Comprueba que no haya otro jugador en esa casilla | Resaltar casillas válidas vs. ocupadas |
| `isValidName(name)` | Comprueba nombre no duplicado | Mostrar error si nombre ya existe |

### 2.2 Player

| Propiedad | Tipo | Valor inicial | Descripción |
|-----------|------|---------------|-------------|
| `id` | `number` | autoincrement | Identificador único |
| `name` | `string` | — | Nombre del jugador |
| `position` | `{x, y}` | aleatorio | Posición en el mapa |
| `defaultActionPoints` | `number` | `2` | AP por turno |
| `actionPoints` | `number` | `2` | AP restantes en este turno |
| `alreadyAttacked` | `boolean` | `false` | Flag para limitar ataques por turno |
| `class` | `BaseClass` (subclase) | según `type` | Instancia de la clase de personaje elegida |

**Tipos de personaje válidos:** `'fighter'`, `'ranger'`, `'mage'`, `'rogue'`, `'barbarian'`

### 2.3 Client (usuario 42)

| Propiedad | Tipo | Descripción |
|-----------|------|-------------|
| `login` | `string` | Login de intra 42 |
| `players` | `Player[]` | Personajes creados por este usuario |

**Métodos pendientes (TODO en el código):**
- `getProjects()` → Leer datos de la API 42
- `getCoalition()` → Extraer coalición del usuario

---

## 3. Sistema de clases de personaje

### 3.1 BaseClass (clase base compartida)

#### Stats base (todos empiezan aquí, las subclases los sobrescriben)

| Stat | Base | Descripción |
|------|------|-------------|
| `str` | 5 | Fuerza |
| `dex` | 5 | Destreza |
| `int` | 5 | Inteligencia |
| `con` | 5 | Constitución |

#### Skills (modificadores de combate)

| Skill | Base | Descripción |
|-------|------|-------------|
| `melee` | 0 | Modificador de combate cuerpo a cuerpo |
| `ranged` | 0 | Modificador de combate a distancia |
| `magic` | 0 | Modificador de magia |

#### Propiedades derivadas (calculadas automáticamente)

| Propiedad | Fórmula | Descripción |
|-----------|---------|-------------|
| `str_mod` | `str - 5` | Modificador de fuerza |
| `dex_mod` | `dex - 5` | Modificador de destreza |
| `int_mod` | `int - 5` | Modificador de inteligencia |
| `con_mod` | `con - 5` | Modificador de constitución |
| `armorClass` | `10 + effective_dex_mod + bonuses.armor` | Clase de armadura (effective_dex = dex + bonuses.dex) |
| `initiative` | `dex_mod` | Orden de turno |
| `movement` | `6 + dex_mod` | Casillas de movimiento por turno |
| `maxHP` | `15 + (con * 2)` | Vida máxima |
| `currentHP` | mutable | Vida actual |
| `meleeAttack` | `melee + str_mod` | Valor de ataque melee |
| `rangedAttack` | `ranged + dex_mod` | Valor de ataque a distancia |
| `magicAttack` | `magic + int_mod` | Valor de ataque mágico |

#### Colecciones

| Colección | Tipo | Descripción |
|-----------|------|-------------|
| `weapon` | `Weapon \| null` | Arma equipada |
| `talents` | `string[]` | IDs de talentos adquiridos |
| `buffs` | `{id: string, remaining: number}[]` | Buffs temporales activos |

#### Métodos

| Método | Descripción |
|--------|-------------|
| `addTalent(talentId)` | Añade un talento permanente |
| `addBuff(buffId, duration)` | Añade un buff temporal con duración |

### 3.2 Las 5 subclases — Stats iniciales

| Clase | STR | DEX | CON | INT | Melee | Ranged | Magic | maxHP | armorClass | movement |
|-------|-----|-----|-----|-----|-------|--------|-------|-------|------------|----------|
| **Fighter** | 7 | 5 | 7 | 4 | 2 | 0 | 0 | 29 | 10 | 6 |
| **Ranger** | 5 | 7 | 5 | 5 | 0 | 2 | 0 | 25 | 12 | 8 |
| **Mage** | 4 | 5 | 4 | 8 | 0 | 0 | 2 | 23 | 10 | 6 |
| **Rogue** | 5 | 8 | 4 | 5 | 1 | 1 | 0 | 23 | 13 | 9 |
| **Barbarian** | 8 | 5 | 6 | 3 | 3 | 0 | 0 | 27 | 10 | 6 |

> **Frontend:** Selector de clase con preview de stats. Mostrar icono/color diferente por clase.

---

## 4. Sistema de combate

### 4.1 Mecánica de ataque (`combat.js` + `mechanics.js`)

**Flujo de un ataque:**

```
1. Validar: atacante y objetivo existen
2. Validar: atacante tiene arma equipada
3. Validar: atacante tiene AP > 0
4. Validar: objetivo está dentro del rango del arma (distancia Chebyshev)
5. Tirar d20 + modificador de ataque vs. armorClass del defensor
   - d20 = 1  → FALLO AUTOMÁTICO (critical miss)
   - d20 = 20 → ACIERTO AUTOMÁTICO (critical hit)
   - d20 + attackValue >= armorClass → acierto
6. Si acierta: tirar dado de daño (d6) + modificador de stat según tipo de arma
7. Restar daño al currentHP del objetivo
```

### 4.2 Distancia: Chebyshev

```
distancia = max(|ax - bx|, |ay - by|)
```

> Incluye diagonales. Ej: de (0,0) a (1,1) = distancia 1.

### 4.3 Dados

| Función | Resultado |
|---------|-----------|
| `rolld20()` | 1–20 (ataque) |
| `rollDamage(dice=6)` | 1–dice (daño) |

### 4.4 Modificador de daño según tipo de arma

| `attack_skill` del arma | Stat que se suma al daño |
|--------------------------|--------------------------|
| `melee` | `str_mod` |
| `ranged` | `dex_mod` |
| `magic` | `int_mod` |

### 4.5 Muerte de jugadores

`updateDeadPlayers()` → Elimina jugadores con `currentHP <= 0` al final de la ronda.

> **Frontend:** Animación de muerte, notificación, eliminar del tablero.

---

## 5. Sistema de armas

### 5.1 Estructura de un arma

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | `string` | Nombre visible |
| `type` | `'melee' \| 'ranged'` | Categoría |
| `handedness` | `'one' \| 'two'` | Una o dos manos |
| `range` | `number` | Alcance en casillas (Chebyshev) |
| `attack_skill` | `'melee' \| 'ranged' \| 'magic'` | Qué skill usa para atacar |
| `animation_key` | `string` | Clave para la animación del frontend |

### 5.2 Armas disponibles

| ID | Nombre | Tipo | Manos | Rango | Skill | Animación |
|----|--------|------|-------|-------|-------|-----------|
| `one_handed_sword` | One-Handed Sword | melee | one | 1 | melee | `attack_sword_1h` |
| `two_handed_sword` | Two-Handed Sword | melee | two | 1 | melee | `attack_sword_2h` |
| `bow` | Bow | ranged | two | 8 | ranged | `attack_bow` |

> **Frontend:** Mostrar arma equipada, implementar `animation_key` para animaciones de ataque, indicar rango de ataque visual.

---

## 6. Sistema de talentos (permanentes)

### 6.1 Estructura de un talento

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | `string` | Nombre visible |
| `class` | `string` | Clase a la que pertenece |
| `type` | `'passive'` | Tipo (todos son pasivos por ahora) |
| `effects` | `{stat: number}` | Bonificación permanente a stats |

### 6.2 Talentos disponibles

| ID | Nombre | Clase | Efecto |
|----|--------|-------|--------|
| `fighter_power_strike` | Power Strike | fighter | melee +2 |
| `ranger_marksman` | Marksman | ranger | ranged +2 |
| `rogue_backstab` | Backstab | rogue | melee +2 |
| `mage_spell_focus` | Spell Focus | mage | magic +2 |
| `barbarian_rage` | Rage | barbarian | str +2 |

> **Frontend:** Mostrar talentos adquiridos, reflejar bonificaciones en panel de stats.

---

## 7. Sistema de buffs (temporales)

### 7.1 Estructura de un buff

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `name` | `string` | Nombre visible |
| `duration` | `number` | Turnos que dura |
| `effects` | `{stat: number}` | Bonificación/penalización temporal |

### 7.2 Buffs disponibles

| ID | Nombre | Duración | Efecto |
|----|--------|----------|--------|
| `strength_potion` | Strength Potion | 3 turnos | str +2 |
| `haste` | Haste | 2 turnos | dex +2 |
| `battle_focus` | Battle Focus | 2 turnos | melee +2 |

### 7.3 Ciclo de vida de los buffs

```
Cada turno:
1. tickBuffs(character)    → Decrementa remaining de cada buff, elimina los que llegan a 0
2. recomputeStats(character) → Recalcula stats aplicando talentos + buffs activos
```

> **Frontend:** Mostrar iconos de buffs activos con contador de turnos restantes, actualizar stats visualmente cada turno.

---

## 8. Mapa

### 8.1 Formato

- Matriz 2D de `number[][]`
- Dimensión actual: **20×20**
- Valor `0` = casilla vacía/transitable
- (Potencialmente otros valores para obstáculos, pero aún no implementados)

> **Frontend:** El tablero debe ser dinámico según el tamaño del mapa. Actualmente `gridSize=13` en el frontend vs. `20×20` en game-logic — **debe sincronizarse**.

---

## 9. Flujo de juego completo (turno por turno)

```
┌─────────────────────────────────────────────┐
│               INICIO DE PARTIDA             │
├─────────────────────────────────────────────┤
│ 1. Cargar datos: weapons, talents, buffs    │
│ 2. Crear instancia de Game con mapa         │
│ 3. Crear instancia de Combat(game)          │
│ 4. Cada jugador: nombre + clase + posición  │
│    aleatoria libre                          │
│ 5. Equipar arma inicial                     │
│ 6. Asignar talento inicial según clase      │
│ 7. Aplicar buffs iniciales (si los hay)     │
│ 8. recomputeStats() para cada jugador       │
└─────────────────────┬───────────────────────┘
                      │
          ┌───────────▼───────────┐
          │    BUCLE DE TURNOS    │◄──────────┐
          ├───────────────────────┤           │
          │ Por cada jugador:     │           │
          │                       │           │
          │ A) FASE DE MOVIMIENTO │           │
          │    - Tiene AP > 0?    │           │
          │    - Casilla destino  │           │
          │      vacía y válida?  │           │
          │    - movement casillas│           │
          │      máximo de rango  │           │
          │    - Mover (resta AP) │           │
          │                       │           │
          │ B) FASE DE ATAQUE     │           │
          │    - Tiene AP > 0?    │           │
          │    - Tiene arma?      │           │
          │    - Objetivo en rango│           │
          │      del arma?        │           │
          │    - Tirada de ataque │           │
          │    - Si acierta: daño │           │
          │                       │           │
          │ C) FIN DE TURNO       │           │
          │    - tickBuffs()      │           │
          │    - recomputeStats() │           │
          │    - Resetear AP a 2  │           │
          └───────────┬───────────┘           │
                      │                       │
          ┌───────────▼───────────┐           │
          │ updateDeadPlayers()   │           │
          │ ¿Quedan >1 jugadores? ├── SÍ ────┘
          └───────────┬───────────┘
                      │ NO
          ┌───────────▼───────────┐
          │    FIN DE PARTIDA     │
          │  Último vivo = ganador│
          └───────────────────────┘
```

---

## 10. Acciones del jugador (resumen para el frontend)

| # | Acción | Coste | Condiciones | Efecto visual |
|---|--------|-------|-------------|---------------|
| 1 | **Moverse** | 1 AP | Casilla destino vacía, dentro de límites, dentro de `movement` casillas | Animación casilla-a-casilla |
| 2 | **Atacar** | 1 AP | Tiene arma, objetivo en rango del arma, AP > 0 | Animación según `animation_key`, tirada de dado, número de daño |
| 3 | **Seleccionar jugador** | 0 | Click en casilla propia | Resaltar jugador, mostrar acciones |
| 4 | **Deseleccionar** | 0 | Click fuera o en casilla propia de nuevo | Quitar resaltado |
| 5 | **Pasar turno** | Todo AP | Voluntario | Pasar al siguiente jugador |

---

## 11. Elementos de UI necesarios

### 11.1 Panel de información del jugador
- Nombre
- Clase (con icono)
- HP actual / HP máximo (barra de vida)
- Stats: STR, DEX, INT, CON (con modificadores)
- Skills: melee, ranged, magic
- Armor Class
- Initiative
- Movement (casillas)
- AP restantes (puntos de acción): ● ● o ○ ○

### 11.2 Panel de equipamiento
- Arma equipada (nombre, tipo, rango, manos)

### 11.3 Panel de talentos
- Lista de talentos con nombre y efecto

### 11.4 Panel de buffs activos
- Icono + nombre + turnos restantes

### 11.5 Indicadores en el tablero
- Casillas válidas para movimiento (dentro de `movement` y vacías)
- Rango de ataque del arma (casillas alcanzables)
- Casillas ocupadas por otros jugadores (objetivos potenciales)
- Animación de movimiento casilla-a-casilla ✅ (ya implementado)
- Animación de ataque según `animation_key`
- Indicador de daño (número flotante)
- Indicador de fallo/acierto de ataque

### 11.6 Selector de clase (al crear personaje)
- 5 opciones: Fighter, Ranger, Mage, Rogue, Barbarian
- Preview de stats de cada clase

### 11.7 Log de combate
- Registro de eventos: ataques, daños, muertes, buffs aplicados/expirados

---

## 12. Datos JSON a cargar al iniciar

| Archivo | Loader | Contenido |
|---------|--------|-----------|
| `data/weapons.json` | `loadWeapons()` | 3 armas |
| `data/talents.json` | `loadTalents()` | 5 talentos (1 por clase) |
| `data/buffs.json` | `loadBuffs()` | 3 buffs temporales |

---

## 13. Integración con API 42 (Client)

La clase `Client` tiene stubs para:
- Leer datos del usuario de la API 42 (login, proyectos, coalición)
- Mantener lista de personajes creados por el usuario
- El archivo `azubieta.txt` contiene un ejemplo completo de respuesta JSON de la API 42

> **Frontend:** Login con 42 OAuth, mostrar datos del perfil, vincular personajes al usuario.

---

## 14. Notas técnicas importantes

1. **Mapa 20×20 vs. gridSize 13**: El mapa en game-logic es 20×20. El frontend usa 13. Hay que sincronizar.
2. **`movement` property**: Limita cuántas casillas puede recorrer un jugador por turno. El frontend debe respetar esto (actualmente permite movimiento ilimitado).
3. **Action Points (AP=2)**: Cada turno el jugador tiene 2 AP. Moverse cuesta 1, atacar cuesta 1. Hay que implementar este sistema.
4. **`alreadyAttacked` flag**: Existe en Player pero no se usa aún en combat.js. Posiblemente para limitar un ataque por turno.
5. **Distancia Chebyshev**: Incluye diagonales (8 direcciones), no solo 4. El pathfinding actual (BFS 4-dir) debería expandirse.
6. **`animation_key`**: Cada arma define una clave de animación. El frontend debe mapear estas claves a animaciones 3D.
7. **Los stats se recalculan cada turno**: Después de tickBuffs, se aplican talentos + buffs de nuevo. El frontend debe reflejar estos cambios.

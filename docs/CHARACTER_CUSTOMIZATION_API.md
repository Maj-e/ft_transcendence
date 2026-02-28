# Character Creation & Customization API (Frontend)

## Base Path
Todas las rutas pasan por gateway:
- `/api/player/...`

## Auth (frontend routes)
Para rutas `me/*` el backend acepta una de estas opciones:
- Header `x-user-id: <uuid>`
- Header `Authorization: Bearer <jwt>` (usa `sub` como userId)

Si falta identidad, responde `400`.

---

## 1) Listar catálogo

### `GET /api/player/catalog`
Opcionalmente filtra por tipo y/o clase.

Query params:
- `type`: `talent | spell | weapon | item`
- `className`: `fighter | mage | rogue | ranger | barbarian`

Ejemplo:
```http
GET /api/player/catalog?type=talent&className=fighter
```

Respuesta `200`:
```json
[
  {
    "id": "fighter_power_strike",
    "type": "talent",
    "className": "fighter",
    "cost": 2,
    "name": "Power Strike",
    "description": "Increase your melee attack modifier by 2 points.",
    "raw": { "...": "..." }
  }
]
```

### `GET /api/player/catalog/:type/:id`
Devuelve un elemento concreto del catálogo.

Ejemplo:
```http
GET /api/player/catalog/talent/fighter_power_strike
```

---

## 2) Crear personaje (usuario actual)

### `POST /api/player/me/characters`
Body:
```json
{
  "name": "Arthas",
  "className": "fighter"
}
```

Respuesta `201`: entidad de personaje persistida (incluye stats base, arrays de progresión, etc.).

---

## 3) Listar personajes del usuario actual

### `GET /api/player/me/characters`
Respuesta `200`:
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "name": "Arthas",
    "className": "fighter",
    "str": 7,
    "dex": 5,
    "int": 4,
    "con": 7,
    "melee": 2,
    "ranged": 0,
    "magic": 0,
    "maxHP": 29,
    "currentHP": 29,
    "magicPoints": 10,
    "maxCustomizationPoints": 20,
    "currentCustomizationPoints": 20,
    "talents": [],
    "inventory": [],
    "spells": [],
    "equippedTalents": [],
    "equippedSpells": [],
    "equippedWeapons": [],
    "equippedItems": [],
    "equippedPotion": null,
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```

---

## 4) Snapshot de progresión

### `GET /api/player/me/characters/:id/progression`
Respuesta `200`:
```json
{
  "characterId": "uuid",
  "className": "fighter",
  "customizationPoints": {
    "current": 14,
    "max": 20
  },
  "owned": {
    "talents": ["fighter_power_strike"],
    "spells": [],
    "inventory": ["small_shield"]
  },
  "equipped": {
    "talents": [],
    "spells": [],
    "weapons": [],
    "items": ["small_shield"],
    "potion": null
  }
}
```

---

## 5) Desbloquear (comprar) elemento

### `POST /api/player/me/characters/:id/unlock`
Body:
```json
{
  "type": "talent",
  "elementId": "fighter_power_strike"
}
```

Validaciones backend:
- compatibilidad con clase
- no duplicado
- puntos suficientes

Respuesta `200`: snapshot de progresión actualizado.

---

## 6) Equipar elemento

### `POST /api/player/me/characters/:id/equip`
Body:
```json
{
  "type": "item",
  "elementId": "small_shield",
  "slot": 0
}
```

`slot` es opcional.

Límites de equipados (por clase):
- `fighter`: talent `4`, spell `0`, weapon `3`, potion `0`, item `5`
- `ranger`: talent `5`, spell `0`, weapon `2`, potion `1`, item `4`
- `barbarian`: talent `6`, spell `0`, weapon `1`, potion `1`, item `4`
- `rogue`: talent `5`, spell `0`, weapon `2`, potion `1`, item `4`
- `mage`: talent `0`, spell `6`, weapon `1`, potion `1`, item `4`

Si `item` es poción (`category: potion`), se guarda en `equippedPotion`.
Los talentos `passive` adquiridos están siempre activos y no se equipan.

Respuesta `200`: snapshot de progresión actualizado.

---

## 7) Desequipar elemento

### `POST /api/player/me/characters/:id/unequip`
Body (por id):
```json
{
  "type": "weapon",
  "elementId": "war_hammer"
}
```

Body (por slot):
```json
{
  "type": "weapon",
  "slot": 0
}
```

Respuesta `200`: snapshot de progresión actualizado.

---

## 8) Stats base + modificadores (todas las stats)

### `GET /api/player/me/characters/:id/stats`
Devuelve base/mods/total, incluyendo `maxHP`.

Respuesta `200`:
```json
{
  "characterId": "uuid",
  "className": "fighter",
  "stats": {
    "str": { "base": 4, "mods": 3, "total": 7 },
    "dex": { "base": 5, "mods": 0, "total": 5 },
    "int": { "base": 4, "mods": 0, "total": 4 },
    "con": { "base": 5, "mods": 1, "total": 6 },
    "melee": { "base": 2, "mods": 0, "total": 2 },
    "ranged": { "base": 0, "mods": 0, "total": 0 },
    "magic": { "base": 0, "mods": 0, "total": 0 },
    "maxHP": { "base": 25, "mods": 3, "total": 28 }
  },
  "flat": {
    "str_base": 4,
    "str_mods": 3,
    "str_total": 7,
    "maxHP_base": 25,
    "maxHP_mods": 3,
    "maxHP_total": 28
  },
  "sources": {
    "passiveTalents": ["fighter_power_strike"],
    "equipped": ["small_shield"]
  }
}
```

---

## 9) Stats base + modificadores (una sola stat)

### `GET /api/player/me/characters/:id/stats/:stat`
Stats soportadas:
- `str`, `dex`, `int`, `con`, `melee`, `ranged`, `magic`, `maxHP`
- aliases para HP: `hp`, `maxhp`, `max_hp`

Ejemplo:
```http
GET /api/player/me/characters/<id>/stats/str
```

Respuesta `200`:
```json
{
  "characterId": "uuid",
  "className": "fighter",
  "stat": "str",
  "base": 4,
  "mods": 3,
  "total": 7,
  "flat": {
    "str_base": 4,
    "str_mods": 3,
    "str_total": 7
  },
  "sources": {
    "passiveTalents": ["fighter_power_strike"],
    "equipped": ["small_shield"]
  }
}
```

Si la stat no es válida, responde `400`.

---

## Errores típicos
- `400`: payload inválido, stat no soportada, falta identidad
- `403`: acceso a personaje de otro usuario
- `404`: personaje o elemento de catálogo no encontrado
- `409`: desbloqueo duplicado o puntos insuficientes

---

## Flujo recomendado frontend
1. `GET /catalog` (filtrado por clase)
2. `POST /me/characters`
3. `GET /me/characters/:id/progression`
4. En cada acción de customización:
   - `POST /unlock` o `POST /equip` o `POST /unequip`
   - refrescar con `GET /progression` y/o `GET /stats`
5. Para UI puntual por stat (cards/tooltips):
   - `GET /stats/:stat`

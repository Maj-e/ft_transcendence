# Shop API

Base URL: `https://localhost:8443/api/game/shop`

## Endpoints

### GET /shop
Obtiene el catálogo completo de la tienda.

```bash
curl -k https://localhost:8443/api/game/shop
```

**Response:**
```json
[
  {
    "category": "item",
    "items": [...],
    "totalItems": 3
  },
  {
    "category": "weapon",
    "items": [...],
    "totalItems": 7
  },
  ...
]
```

---

### GET /shop/category/:category
Obtiene items de una categoría específica.

**Categorías disponibles:** `item`, `weapon`, `spell`, `talent`

```bash
curl -k https://localhost:8443/api/game/shop/category/weapon
curl -k https://localhost:8443/api/game/shop/category/spell
curl -k https://localhost:8443/api/game/shop/category/item
curl -k https://localhost:8443/api/game/shop/category/talent
```

**Response:**
```json
{
  "category": "weapon",
  "items": [
    {
      "id": "we01",
      "name": "One-Handed Sword",
      "type": "melee",
      "cost": 0,
      "description": "A regular one-handed sword",
      "category": "weapon"
    }
  ],
  "totalItems": 7
}
```

---

### GET /shop/item/:id
Obtiene un item específico por su ID.

```bash
curl -k https://localhost:8443/api/game/shop/item/we01
curl -k https://localhost:8443/api/game/shop/item/sp03
```

**Response (éxito):**
```json
{
  "id": "we01",
  "name": "One-Handed Sword",
  "type": "melee",
  "cost": 0,
  "category": "weapon"
}
```

**Response (error):**
```json
{
  "error": "Item not found"
}
```

---

## IDs de ejemplo

| Categoría | Prefijo | Ejemplos |
|-----------|---------|----------|
| Weapon    | `we`    | we01, we02, we03 |
| Item      | `it`    | it01, it02 |
| Spell     | `sp`    | sp01, sp02, sp03 |
| Talent    | `ta`    | ta01, ta02, ta03 |

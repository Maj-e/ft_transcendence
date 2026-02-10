# Exercise 02 — Comprehensions

## Pythonic Power

### Concepts

```python
# List comprehension — build a list in one line
squares = [x**2 for x in range(10)]

# With condition (filter)
evens = [x for x in range(20) if x % 2 == 0]

# Dict comprehension
name_lengths = {name: len(name) for name in ["Alice", "Bob"]}
```

### Instructions

Write a **loot filter** that processes a list of items:

Given this loot table:
```python
loot = [
    {"name": "Iron Sword", "type": "weapon", "value": 50},
    {"name": "Health Potion", "type": "consumable", "value": 10},
    {"name": "Gold Ring", "type": "accessory", "value": 200},
    {"name": "Wooden Shield", "type": "weapon", "value": 30},
    {"name": "Mana Potion", "type": "consumable", "value": 15},
    {"name": "Diamond Amulet", "type": "accessory", "value": 500},
    {"name": "Steel Armor", "type": "weapon", "value": 150},
    {"name": "Elixir", "type": "consumable", "value": 75},
]
```

Using **comprehensions**, create:
1. `weapon_names` — list of names where type is "weapon"
2. `valuable_items` — list of names where value >= 100
3. `total_by_type` — dict with type as key and total value as value
4. `item_tags` — list of strings like `"Iron Sword [weapon]"`

### Expected Output
```
$ python3 main.py
Weapons: ['Iron Sword', 'Wooden Shield', 'Steel Armor']
Valuable (100+): ['Gold Ring', 'Diamond Amulet', 'Steel Armor']
Total by type: {'weapon': 230, 'consumable': 100, 'accessory': 700}
Tags: ['Iron Sword [weapon]', 'Health Potion [consumable]', 'Gold Ring [accessory]', 'Wooden Shield [weapon]', 'Mana Potion [consumable]', 'Diamond Amulet [accessory]', 'Steel Armor [weapon]', 'Elixir [consumable]']
```

### Hints

- `[item["name"] for item in loot if item["type"] == "weapon"]`
- For total_by_type, you may need a regular loop (comprehensions can't easily accumulate)
- Or use: `{t: sum(i["value"] for i in loot if i["type"] == t) for t in types}`

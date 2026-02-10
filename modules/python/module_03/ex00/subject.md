# Exercise 00 — Classes and Objects

## Your First Class

### Concepts

```python
class ClassName:
    """Docstring."""

    def __init__(self, param1, param2):
        """Constructor — runs when you create an instance."""
        self.attribute1 = param1
        self.attribute2 = param2

    def method(self):
        """Methods are functions that belong to a class."""
        return self.attribute1
```

- `self` refers to the current instance (like `this` in other languages)
- `__init__` is the **constructor** — initializes the object
- **Attributes** are variables attached to an object
- **Methods** are functions attached to an object

### Instructions

Create a `Weapon` class:

1. `__init__(self, name, damage, weapon_type)`:
   - `self.name` — name of the weapon (str)
   - `self.damage` — base damage (int)
   - `self.weapon_type` — "melee" or "ranged" (str)
   - `self.level` — starts at 1

2. `upgrade(self)`:
   - Increases `level` by 1
   - Increases `damage` by 5
   - Print: `"{name} upgraded to level {level}! Damage: {damage}"`

3. `describe(self)`:
   - Print: `"{name} [{weapon_type}] — Damage: {damage} (Lv.{level})"`

4. `is_better_than(self, other)`:
   - Return `True` if this weapon's damage is higher than other's

Test by creating 2 weapons, upgrading one, and comparing them.

### Expected Output
```
$ python3 main.py
=== Weapon Test ===
Excalibur [melee] — Damage: 25 (Lv.1)
Long Bow [ranged] — Damage: 18 (Lv.1)

Excalibur upgraded to level 2! Damage: 30
Excalibur upgraded to level 3! Damage: 35

Excalibur [melee] — Damage: 35 (Lv.3)

Is Excalibur better than Long Bow? True
Is Long Bow better than Excalibur? False
```

### Hints

- Don't forget `self` as the first parameter in every method
- `self.level = 1` in `__init__` (not a parameter, just a default)
- `other` in `is_better_than` is another Weapon instance

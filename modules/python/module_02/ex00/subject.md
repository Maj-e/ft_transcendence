# Exercise 00 — Functions Basics

## The Spell Book

### Concepts

```python
def function_name(param1, param2="default"):
    """Docstring — describes what the function does."""
    # code
    return result
```

- **Parameters**: inputs the function receives
- **Return value**: output the function sends back
- **Default parameters**: have a fallback value if not provided
- **Docstrings**: documentation inside triple quotes

### Instructions

Create a **spell book** — a collection of functions that simulate spells:

1. `calculate_damage(base_power, multiplier=1.0)` — returns `base_power * multiplier` (rounded to int)
2. `heal(current_hp, max_hp, amount)` — returns new HP (cannot exceed max_hp)
3. `is_critical(roll)` — returns `True` if roll >= 18 (out of 20)
4. `cast_spell(spell_name, power, is_crit=False)` — prints the spell being cast and returns total damage. If `is_crit` is True, power is doubled.

Then in `main()`, demonstrate each function.

### Expected Output
```
$ python3 main.py
=== Spell Book Tests ===
Damage: 45
Heal: 80/100 HP → 100/100 HP
Critical roll 19: True
Critical roll 10: False

Casting 'Fireball' with power 30... Damage: 30
Casting 'Fireball' with power 30 (CRIT!)... Damage: 60
```

### Hints

- `round()` rounds a float to the nearest int
- `min(value, max_hp)` ensures you don't exceed max HP
- Functions should DO ONE THING and do it well

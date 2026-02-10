# Exercise 01 — Dictionaries

## Character Stats

### Concepts

- **Dictionaries**: key-value pairs — `d = {"key": "value"}`
- Access values: `d["key"]` or `d.get("key", default)`
- Add/update: `d["new_key"] = value`
- Loop over: `for key, value in d.items():`
- Methods: `.keys()`, `.values()`, `.items()`, `.get()`, `.pop()`

### Instructions

Create a **character stats system**:

1. Create a dictionary `stats` with these keys and values:
   - `"name"`: `"Frodo"`
   - `"class"`: `"Hobbit"`
   - `"strength"`: `8`
   - `"intelligence"`: `14`
   - `"dexterity"`: `12`
   - `"charisma"`: `16`

2. Print all stats in a formatted way
3. Calculate and print the **average** of the 4 numeric stats
4. Find and print the **highest** stat name and value
5. Add a new stat `"luck"` with value `10`, then print updated stats

### Expected Output
```
$ python3 main.py
=== Frodo the Hobbit ===
strength: 8
intelligence: 14
dexterity: 12
charisma: 16

Average stat: 12.5
Highest stat: charisma (16)

[Adding luck: 10]
Updated stats: {'strength': 8, 'intelligence': 14, 'dexterity': 12, 'charisma': 16, 'luck': 10}
```

### Hints

- To get only numeric stats, skip "name" and "class" when looping
- `max()` can take a `key` argument: `max(d, key=d.get)`
- Check type with `isinstance(value, int)`

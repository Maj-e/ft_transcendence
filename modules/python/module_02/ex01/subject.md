# Exercise 01 — Lambda, Map, Filter

## Functional Blacksmith

### Concepts

```python
# Lambda — anonymous mini-function
square = lambda x: x ** 2

# map() — apply function to every item
list(map(str.upper, ["hello", "world"]))  # → ["HELLO", "WORLD"]

# filter() — keep items where function returns True
list(filter(lambda x: x > 0, [-1, 2, -3, 4]))  # → [2, 4]

# sorted() with key — custom sort order
sorted(items, key=lambda x: x["value"], reverse=True)
```

### Instructions

You are a **blacksmith** processing equipment. Given this inventory:

```python
equipment = [
    {"name": "Bronze Sword", "power": 10, "durability": 50},
    {"name": "Iron Shield", "power": 5, "durability": 80},
    {"name": "Steel Axe", "power": 25, "durability": 40},
    {"name": "Wooden Bow", "power": 8, "durability": 20},
    {"name": "Diamond Staff", "power": 40, "durability": 90},
    {"name": "Leather Helm", "power": 3, "durability": 60},
]
```

1. Use `map()` to create a list of just the equipment names (uppercase)
2. Use `filter()` to get equipment with `power >= 10`
3. Use `sorted()` with a lambda to sort by durability (descending)
4. Create a `forge_bonus` lambda that takes power and returns `power + 5`
5. Use `map()` with `forge_bonus` to upgrade all power values and print them

### Expected Output
```
$ python3 main.py
=== Blacksmith Workshop ===
All items: ['BRONZE SWORD', 'IRON SHIELD', 'STEEL AXE', 'WOODEN BOW', 'DIAMOND STAFF', 'LEATHER HELM']

Powerful items (10+): ['Bronze Sword', 'Steel Axe', 'Diamond Staff']

Sorted by durability:
  Diamond Staff (durability: 90)
  Iron Shield (durability: 80)
  Leather Helm (durability: 60)
  Bronze Sword (durability: 50)
  Steel Axe (durability: 40)
  Wooden Bow (durability: 20)

Forged power values: [15, 10, 30, 13, 45, 8]
```

### Hints

- `map()` and `filter()` return iterators — wrap in `list()` to see results
- `lambda item: item["name"]` extracts the name from a dict
- Don't forget `reverse=True` in `sorted()` for descending

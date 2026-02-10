# Exercise 02 — Magic Methods

## Making Objects Behave Naturally

### Concepts

**Magic methods** (also called **dunder methods** — double underscore) let your
objects work with Python's built-in operators and functions:

| Method | Triggered by | Example |
|--------|-------------|---------|
| `__str__(self)` | `print(obj)`, `str(obj)` | Human-readable string |
| `__repr__(self)` | `repr(obj)`, debugger | Developer-readable string |
| `__len__(self)` | `len(obj)` | Length of object |
| `__add__(self, other)` | `obj + other` | Addition operator |
| `__eq__(self, other)` | `obj == other` | Equality check |
| `__lt__(self, other)` | `obj < other` | Less than |
| `__gt__(self, other)` | `obj > other` | Greater than |
| `__contains__(self, item)` | `item in obj` | Membership test |
| `__getitem__(self, key)` | `obj[key]` | Index access |

### Instructions

Create an `Inventory` class that behaves like a natural Python container:

1. `__init__(self, owner)` — init with owner name and empty items list
2. `add(self, item_name, quantity=1)` — add items (store as dicts: `{"name": ..., "qty": ...}`)
3. `__str__(self)` — return formatted inventory string
4. `__len__(self)` — return total number of unique items
5. `__contains__(self, item_name)` — support `"sword" in inventory`
6. `__add__(self, other)` — merge two inventories, return new Inventory
7. `__getitem__(self, index)` — access item by index `inventory[0]`
8. `__eq__(self, other)` — two inventories are equal if same items

### Expected Output
```
$ python3 main.py
=== Gandalf's Inventory ===
Gandalf's Inventory (3 items):
  - Staff x1
  - Robe x1
  - Spell Book x2

Has Staff? True
Has Sword? False

Item at index 0: {'name': 'Staff', 'qty': 1}
Total unique items: 3

=== Merging Inventories ===
Combined's Inventory (5 items):
  - Staff x1
  - Robe x1
  - Spell Book x2
  - Sword x1
  - Shield x1

Are they equal? False
```

### Hints

- `__str__` must return a string (not print it)
- `any(item["name"] == name for item in self.items)` for `__contains__`
- `__add__` should create and return a NEW Inventory, not modify either

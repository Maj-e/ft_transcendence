# Module 01 — Data Structures

## Objectives

In this module you will learn:

- **Lists** — ordered collections you can modify
- **Loops** — repeating actions with `for` and `while`
- **Dictionaries** — key-value pairs for organizing data
- **List comprehensions** — Pythonic one-liner lists
- **Nested structures** — combining lists and dicts

## Prerequisites

- Module 00 completed (variables, types, input/output, conditionals)

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Lists + Loops | ⭐⭐ |
| `ex01` | Dictionaries | ⭐⭐ |
| `ex02` | Comprehensions | ⭐⭐⭐ |
| `ex03` | Nested Structures | ⭐⭐⭐ |

## Rules

- Same rules as Module 00
- No importing external libraries unless specified
- Use meaningful variable names

## Key Concepts

### Lists
```python
inventory = ["sword", "shield", "potion"]
inventory.append("bow")       # Add item
inventory.remove("shield")    # Remove item
print(inventory[0])           # Access by index → "sword"
print(len(inventory))         # Length → 3
```

### For loops
```python
for item in inventory:
    print(item)

for i in range(5):      # 0, 1, 2, 3, 4
    print(i)
```

### Dictionaries
```python
player = {"name": "Link", "hp": 100, "level": 1}
print(player["name"])         # → "Link"
player["mp"] = 50             # Add new key
```

---
*Master data structures and you master Python.*

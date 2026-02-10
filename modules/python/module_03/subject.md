# Module 03 — Object-Oriented Programming

## Objectives

In this module you will learn:

- **Classes and objects** — blueprints for creating things
- **`__init__`** — the constructor method
- **Inheritance** — building on top of existing classes
- **Magic methods** — `__str__`, `__repr__`, `__add__`, etc.
- **Building a real RPG character** — putting it all together

## Prerequisites

- Modules 00, 01, and 02 completed

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Classes and Objects | ⭐⭐ |
| `ex01` | Inheritance | ⭐⭐⭐ |
| `ex02` | Magic Methods | ⭐⭐⭐ |
| `ex03` | Build an RPG Character | ⭐⭐⭐⭐ |

## Rules

- Same rules as previous modules
- All classes must have docstrings
- Use `self` consistently for instance attributes
- Prefer composition when inheritance doesn't make sense

## Key Concepts

### Classes
```python
class Character:
    """A game character."""

    def __init__(self, name, hp):
        self.name = name    # Instance attribute
        self.hp = hp

    def take_damage(self, amount):
        self.hp -= amount
        if self.hp < 0:
            self.hp = 0

hero = Character("Link", 100)  # Create an instance
hero.take_damage(30)
print(hero.hp)  # → 70
```

### Inheritance
```python
class Warrior(Character):       # Warrior inherits from Character
    def __init__(self, name, hp, armor):
        super().__init__(name, hp)  # Call parent's __init__
        self.armor = armor          # Add new attribute
```

---
*OOP is how games (and most software) are structured. Master this.*

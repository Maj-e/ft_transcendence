# Exercise 01 — Variables and Types

## Learning about data

### Concepts

Python has several basic data types:

| Type | Example | Description |
|------|---------|-------------|
| `int` | `42` | Whole numbers |
| `float` | `3.14` | Decimal numbers |
| `str` | `"hello"` | Text (strings) |
| `bool` | `True` / `False` | Boolean values |

### Instructions

Create a **character sheet** for an RPG character. Define the following variables
and print them in the exact format shown below:

1. `name` — a string with value `"Gandalf"`
2. `level` — an integer with value `42`
3. `health` — a float with value `100.5`
4. `is_alive` — a boolean with value `True`

Then print each variable with its **type**.

### Expected Output
```
$ python3 main.py
=== Character Sheet ===
Name: Gandalf (type: <class 'str'>)
Level: 42 (type: <class 'int'>)
Health: 100.5 (type: <class 'float'>)
Alive: True (type: <class 'bool'>)
```

### Hints

- Use `type(variable)` to get the type
- Use **f-strings** for easy formatting: `f"Name: {name}"`
- Variables are assigned with `=`: `name = "Gandalf"`

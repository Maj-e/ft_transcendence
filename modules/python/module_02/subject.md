# Module 02 — Functions

## Objectives

In this module you will learn:

- **Defining functions** — reusable blocks of code
- **Parameters and return values** — input/output of functions
- **Lambda, map, filter** — functional programming basics
- **Modules and imports** — organizing code across files
- **Error handling** — try/except for graceful failures

## Prerequisites

- Module 00 and Module 01 completed

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Functions Basics | ⭐⭐ |
| `ex01` | Lambda, Map, Filter | ⭐⭐⭐ |
| `ex02` | Modules and Imports | ⭐⭐ |
| `ex03` | Error Handling | ⭐⭐⭐ |

## Rules

- Same rules as previous modules
- Every exercise must define functions (no loose code)
- Functions must have **docstrings** (description in triple quotes)

## Key Concepts

### Functions
```python
def greet(name, title="adventurer"):
    """Return a greeting string."""
    return f"Hello, {name} the {title}!"

# Calling:
message = greet("Bilbo", "hobbit")
print(message)  # → "Hello, Bilbo the hobbit!"
```

### Lambda
```python
# Anonymous (unnamed) function — for simple one-liners
double = lambda x: x * 2
print(double(5))  # → 10
```

### Try/Except
```python
try:
    result = 10 / 0
except ZeroDivisionError:
    print("Cannot divide by zero!")
```

---
*Functions are the building blocks of clean code.*

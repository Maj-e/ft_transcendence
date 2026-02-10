# Exercise 02 — Input / Output

## Talking to the user

### Concepts

- `input("prompt")` — reads a line of text from the user (always returns a `str`)
- `int()` — converts a string to an integer
- `float()` — converts a string to a float
- **Type casting** — converting one type to another

### Instructions

Write an **interactive character creator**:

1. Ask the user for their character's **name**
2. Ask for their character's **class** (e.g., Warrior, Mage, Rogue)
3. Ask for their character's **level** (must be converted to `int`)
4. Calculate `health = level * 10`
5. Print a summary

### Expected Output
```
$ python3 main.py
=== Character Creator ===
Enter your name: Arthas
Enter your class: Warrior
Enter your level: 5

--- Your Character ---
Name: Arthas
Class: Warrior
Level: 5
Health: 50
Welcome to the adventure, Arthas the Warrior!
```

### Hints

- `input()` ALWAYS returns a string, even if the user types a number
- Convert to int: `level = int(input("Enter your level: "))`
- Math works on ints/floats, not on strings: `"5" * 10` ≠ `50`

### Bonus

- Add a check: if the user enters a level below 1, set it to 1

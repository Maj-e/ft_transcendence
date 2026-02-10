# Exercise 03 — Error Handling

## Surviving the Unexpected

### Concepts

```python
try:
    # Code that might fail
    risky_operation()
except SpecificError as e:
    # Handle the specific error
    print(f"Error: {e}")
except Exception as e:
    # Catch-all for other errors
    print(f"Unknown error: {e}")
else:
    # Runs only if NO error occurred
    print("Success!")
finally:
    # ALWAYS runs, error or not
    print("Cleanup done.")
```

Common exceptions:
- `ValueError` — wrong type of value (`int("abc")`)
- `KeyError` — dict key doesn't exist
- `IndexError` — list index out of range
- `ZeroDivisionError` — dividing by zero
- `TypeError` — wrong type for operation
- `FileNotFoundError` — file doesn't exist

### Instructions

Build a **robust character loader** that handles everything that can go wrong:

1. `safe_int_input(prompt)` — asks for integer input, keeps retrying on bad input
2. `get_stat(stats_dict, stat_name)` — safely get a stat, return 0 if missing
3. `divide_loot(total_gold, num_players)` — safely divide gold, handle 0 players
4. `load_character(filename)` — try to read a character file, handle FileNotFoundError

Demonstrate all error handling in `main()`.

### Expected Output
```
$ python3 main.py
=== Safe Input ===
Enter a number: abc
Invalid input! Please enter a number.
Enter a number: 42
You entered: 42

=== Safe Dict Access ===
strength: 15
luck: 0 (not found, using default)

=== Safe Division ===
100 gold / 4 players = 25.0 each
100 gold / 0 players = Cannot divide by zero! No gold distributed.

=== File Loading ===
Error: Character file 'hero.txt' not found!
```

### Hints

- `while True` + `try/except` + `break` for retry loops
- `dict.get(key, default)` is a simpler alternative to try/except for dicts
- Always catch the **most specific** exception first
- `raise` re-raises the current exception

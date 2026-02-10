# Exercise 02 — Modules and Imports

## Organizing Your Code

### Concepts

```python
# Import a whole module
import math
print(math.sqrt(16))  # → 4.0

# Import specific things
from math import sqrt, pi
print(sqrt(16))  # → 4.0

# Import your own module
from my_module import my_function
```

### Instructions

Create **two files** for this exercise:

#### File 1: `utils.py` — A utility module with these functions:

1. `roll_dice(sides=6)` — returns a random number from 1 to `sides`
2. `clamp(value, min_val, max_val)` — returns value clamped between min and max
3. `format_bar(current, maximum, length=20)` — returns a health bar string like `[████████░░░░░░░░░░░░] 80/100`

#### File 2: `main.py` — Import and test the utils

1. Import all 3 functions from `utils.py`
2. Roll a d20 (20-sided dice) 5 times, print each roll
3. Test clamp: `clamp(150, 0, 100)` should return 100
4. Print health bars for different HP values

### Expected Output (rolls will vary)
```
$ python3 main.py
=== Dice Rolls (d20) ===
Roll 1: 14
Roll 2: 7
Roll 3: 20
Roll 4: 3
Roll 5: 11

=== Clamp Tests ===
clamp(150, 0, 100) = 100
clamp(-5, 0, 100) = 0
clamp(50, 0, 100) = 50

=== Health Bars ===
Full:  [████████████████████] 100/100
Half:  [██████████░░░░░░░░░░] 50/100
Low:   [████░░░░░░░░░░░░░░░░] 20/100
Empty: [░░░░░░░░░░░░░░░░░░░░] 0/100
```

### Hints

- `import random` → `random.randint(1, sides)`
- `max(min_val, min(value, max_val))` is the clamp formula
- For the bar: `"█" * filled + "░" * empty` where filled = `int(current/maximum * length)`
- To import from same directory: `from utils import roll_dice, clamp, format_bar`

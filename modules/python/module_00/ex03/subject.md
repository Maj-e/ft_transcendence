# Exercise 03 — Conditionals

## Making decisions

### Concepts

```python
if condition:
    # runs if condition is True
elif other_condition:
    # runs if first was False and this is True
else:
    # runs if nothing above was True
```

- Comparison operators: `==`, `!=`, `<`, `>`, `<=`, `>=`
- Logical operators: `and`, `or`, `not`
- **Indentation defines the code block** (4 spaces)

### Instructions

Write a **battle damage calculator**:

1. Ask the user for their **attack power** (int)
2. Ask for the **enemy armor** (int)
3. Calculate `damage = attack - armor` (minimum 0)
4. Print the result with a message based on the damage:
   - `damage == 0` → "The attack was completely blocked!"
   - `damage < 10` → "A scratch! Barely felt it."
   - `damage < 30` → "A solid hit!"
   - `damage < 50` → "Critical strike! Devastating blow!"
   - `damage >= 50` → "LEGENDARY HIT! The enemy is obliterated!"

### Expected Output
```
$ python3 main.py
=== Battle Calculator ===
Enter your attack power: 35
Enter enemy armor: 10

Damage dealt: 25
A solid hit!
```

```
$ python3 main.py
=== Battle Calculator ===
Enter your attack power: 5
Enter enemy armor: 20

Damage dealt: 0
The attack was completely blocked!
```

### Hints

- Use `max(0, value)` to ensure damage doesn't go negative
- Order your `if/elif` conditions from most specific to least
- `elif` means "else if" — only checked if previous conditions were False

### Bonus

- Add a random critical hit chance (import random, `random.randint(1, 10)`)
- If crit, multiply damage by 2 and print "CRITICAL!"

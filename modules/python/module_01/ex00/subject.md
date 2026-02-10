# Exercise 00 — Lists and Loops

## Inventory Manager

### Concepts

- **Lists**: ordered, mutable collections — `my_list = [1, 2, 3]`
- **for loops**: iterate over items — `for item in my_list:`
- **while loops**: repeat until condition is false — `while condition:`
- List methods: `.append()`, `.remove()`, `.pop()`, `.sort()`, `len()`

### Instructions

Create an **RPG inventory manager**:

1. Start with this inventory: `["sword", "shield", "potion", "potion", "gold coin"]`
2. Perform these operations (in order):
   - Add `"bow"` to the inventory
   - Remove the first `"potion"`
   - Sort the inventory alphabetically
   - Print each item with its index number
3. Then print the total number of items

### Expected Output
```
$ python3 main.py
=== Inventory ===
0: bow
1: gold coin
2: potion
3: shield
4: sword

Total items: 5
```

### Hints

- `enumerate()` gives you both index and value: `for i, item in enumerate(list):`
- `.append(item)` adds to the end
- `.remove(item)` removes the first occurrence
- `.sort()` sorts the list in place

### Bonus

- Use a `while` loop to let the user add/remove items interactively
- Type "quit" to exit the loop

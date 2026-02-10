# Module 00 — Python Basics

## Objectives

In this module you will learn:

- How to write and run your first Python program
- Variables and data types (int, float, str, bool)
- Getting input from the user and printing output
- Making decisions with conditionals (if/elif/else)

## Prerequisites

- Python 3 installed (`python3 --version`)
- A text editor (VS Code recommended)
- A terminal

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Hello World | ⭐ |
| `ex01` | Variables and Types | ⭐ |
| `ex02` | Input / Output | ⭐⭐ |
| `ex03` | Conditionals | ⭐⭐ |

## Rules

- All files must be executable: `chmod +x main.py`
- First line of every `.py` file: `#!/usr/bin/env python3`
- Use 4-space indentation (no tabs)
- Variable names in `snake_case`
- No global code outside of functions (except calling `main()`)
- No importing external libraries unless specified

## How to run
```bash
cd ex00/
python3 main.py
```

## Tips

- `type()` shows the type of any value: `type(42)` → `<class 'int'>`
- `print()` can take multiple arguments: `print("Age:", 25)`
- Python is **dynamically typed** — you don't declare types explicitly
- Use `f-strings` for formatting: `f"Hello, {name}!"`

---
*When you're done with all exercises, move on to `module_01`.*

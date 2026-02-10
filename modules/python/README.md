# 🐍 Python Learning Path — 42 Style

## What is Python?

Python is a **high-level, interpreted programming language** created by Guido van Rossum
in 1991. It emphasizes code readability and simplicity, making it one of the best
languages to learn as your first (or next) programming language.

## What is Python used for?

- **Web development** (Django, Flask, FastAPI)
- **Data science & Machine Learning** (pandas, NumPy, TensorFlow)
- **Automation / Scripting** (automate boring stuff)
- **Game development** (Pygame)
- **Backend services & APIs**
- **DevOps & System administration**

## Installation

### macOS (42 campus)
```bash
# Check if Python 3 is available
python3 --version

# If not installed, use brew
brew install python3
```

### Linux (Debian/Ubuntu)
```bash
sudo apt update
sudo apt install python3 python3-pip python3-venv
```

### Verify installation
```bash
python3 --version
# Should output: Python 3.x.x

python3 -c "print('Hello, 42!')"
```

## How to run a Python file
```bash
python3 main.py
```

## Recommended Resources

### Video Courses (FREE)
| Resource | Link | Description |
|----------|------|-------------|
| **CS50P** | [youtube.com — CS50P 2022](https://www.youtube.com/playlist?list=PLhQjrBD2T3817j24-GogXmWqO5Q5vYy0V) | Harvard's Introduction to Programming with Python. Gold standard. |
| **Corey Schafer** | [youtube.com — Corey Schafer Python](https://www.youtube.com/playlist?list=PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU) | Excellent beginner-to-intermediate Python tutorials. |
| **Tech With Tim** | [youtube.com — Tech With Tim](https://www.youtube.com/@TechWithTim) | Great project-based Python content. |

### Documentation
- [Official Python Docs](https://docs.python.org/3/)
- [Real Python](https://realpython.com/)
- [W3Schools Python](https://www.w3schools.com/python/)

## Key Tips for Beginners

1. **Type the code yourself** — don't copy-paste. Muscle memory matters.
2. **Read error messages** — Python errors are very descriptive. Read them bottom-to-top.
3. **Use `print()` to debug** — When confused, print variables to see what's happening.
4. **Indentation is syntax** — Python uses 4 spaces (not tabs) for code blocks.
5. **Google is your friend** — Every programmer googles. It's not cheating.
6. **Break problems down** — Big problem → small steps → solve each step.
7. **Practice daily** — 30 minutes every day beats 5 hours once a week.

## Module Structure

| Module | Topic | Exercises |
|--------|-------|-----------|
| `module_00` | **Basics** — Hello World, variables, I/O, conditionals | 4 exercises |
| `module_01` | **Data Structures** — Lists, dicts, comprehensions, nesting | 4 exercises |
| `module_02` | **Functions** — Defining, lambdas, modules, error handling | 4 exercises |
| `module_03` | **OOP** — Classes, inheritance, magic methods, RPG project | 4 exercises |

## How to work through the modules

1. Read the `subject.md` in each module directory
2. Read the `subject.md` in each exercise directory
3. Write your solution in `main.py`
4. Test by running `python3 main.py`
5. Compare with `solution/main.py` only AFTER you've tried

> **"Retry before you peek."** — The struggle is where learning happens.

---
*Made for 42 students, by 42 students.* 🎓

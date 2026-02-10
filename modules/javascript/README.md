# ⚔️ JavaScript Learning Path — 42 Style

## What is JavaScript?

JavaScript is a **high-level, dynamic, interpreted programming language** created by
Brendan Eich in **1995** in just 10 days at Netscape. Originally designed to add
interactivity to web pages, it has evolved into one of the most versatile and widely
used languages in the world.

### Brief History

| Year | Milestone |
|------|-----------|
| 1995 | Brendan Eich creates JavaScript at Netscape |
| 1997 | ECMAScript 1 — first standard |
| 2009 | Node.js released — JS runs on servers |
| 2015 | ES6/ES2015 — classes, arrow functions, modules, promises |
| 2020+ | Modern JS — async/await, optional chaining, top-level await |

## Where Does JavaScript Run?

### 🌐 In the Browser
Every web browser has a built-in JavaScript engine:
- **Chrome / Edge** → V8 engine
- **Firefox** → SpiderMonkey
- **Safari** → JavaScriptCore

### 🖥️ On the Server (Node.js)
Node.js lets you run JavaScript outside the browser — on servers, CLIs, and backends.
It uses the same **V8 engine** as Chrome.

## JavaScript in ft_transcendence

In this project, JavaScript plays a critical role:

### 🎮 The Game Logic Library (`backend/game-logic/`)
The entire game engine is written in **pure vanilla JavaScript**:

- **`Game` class** — Central hub coordinating players, the map, and game state
- **`Player` class** — Tracks stats, inventory, position, and character class
- **`Client` class** — Manages client-side connections
- **Combat system** — Attack resolution, damage calculation, action points
- **Spell casting** — Mage abilities, spell data from `data/spells.json`
- **Movement system** — Grid-based movement with collision detection
- **Character classes** — Fighter, Ranger, Mage, Rogue, Barbarian

This is real production JS — no frameworks, no TypeScript, just clean ES modules with
`import`/`export`.

### 🔗 Foundation Before TypeScript
The project's frontend and gateway are written in **TypeScript**, which is a superset
of JavaScript. You need to understand JS fundamentals before touching TS. Everything
you learn here transfers directly.

## Key Concepts You'll Master

| Concept | What It Means |
|---------|---------------|
| **Dynamic Typing** | Variables can hold any type — no `int` or `string` declarations |
| **Prototypes** | JS inheritance model (classes are syntactic sugar over prototypes) |
| **Event Loop** | How JS handles async operations in a single thread |
| **Async Programming** | Callbacks → Promises → async/await |

## Installation

### macOS (42 campus)
```bash
# Check if Node.js is available
node --version

# If not installed, use brew
brew install node

# Or use nvm (Node Version Manager) — recommended
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
```

### Linux (Debian/Ubuntu)
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

### Verify Installation
```bash
node --version
# Should output: v20.x.x or similar

node -e "console.log('Hello, 42!')"
```

## How to Run a JavaScript File
```bash
node main.js
```

## Recommended Resources

### 📚 Documentation
- [MDN Web Docs (JavaScript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) — The definitive reference
- [javascript.info](https://javascript.info/) — Modern JavaScript tutorial, beginner to advanced

### 🎥 Video Courses (FREE)
- [Traversy Media — JavaScript Crash Course](https://www.youtube.com/watch?v=hdI2bqOjy3c) — Brad Traversy
- [Traversy Media — Async JS](https://www.youtube.com/watch?v=PoRJizFvM7s) — Callbacks, Promises, Async/Await
- [Fireship — JavaScript in 100 Seconds](https://www.youtube.com/watch?v=DHjqpvDnNGE)

### 🛠️ Practice
- [Exercism JavaScript Track](https://exercism.org/tracks/javascript)
- [freeCodeCamp JavaScript](https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/)

## Module Overview

| Module | Topic | Exercises |
|--------|-------|-----------|
| `module_00` | Basics: console.log, variables, types, conditionals | 4 |
| `module_01` | Arrays, Objects, Loops | 4 |
| `module_02` | Functions & Async Programming | 4 |
| `module_03` | Classes & ES Modules | 4 |

## Rules (All Modules)

- All code runs with `node main.js` (Node.js, no browser needed)
- Use `const` by default, `let` when reassignment is needed, **never** `var`
- Use **strict equality** `===` instead of `==`
- Variable names in `camelCase`
- Class names in `PascalCase`
- No external libraries unless specified
- Follow the expected output **exactly**

---
*Start with `module_00/` and work your way up. By module_03 you'll be building
game engine classes just like the ones in `backend/game-logic/`. Good luck, adventurer!* ⚔️

# Module 01 — Arrays, Objects & Loops

## Objectives

In this module you will learn:

- Arrays: creating, accessing, and transforming with `forEach`, `map`, `filter`, `find`
- Objects: key-value pairs, dot/bracket notation, destructuring
- Loops: `for`, `for...of`, `for...in`, `while`
- Spread (`...`) and rest (`...args`) operators

## Prerequisites

- Completed `module_00`
- Comfortable with variables, types, and conditionals

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Arrays + forEach / map / filter | ⭐⭐ |
| `ex01` | Objects + Destructuring | ⭐⭐ |
| `ex02` | Loops: for, for...of, for...in | ⭐⭐ |
| `ex03` | Spread & Rest Operators | ⭐⭐⭐ |

## Rules

- All files run with: `node main.js`
- Use `const` for arrays/objects that won't be reassigned (the contents can still change)
- Use array methods (`map`, `filter`, `find`) over manual loops when possible
- Use destructuring when accessing object properties

## How to Run
```bash
cd ex00/
node main.js
```

## Tips

- Arrays are **zero-indexed**: `arr[0]` is the first element
- `arr.length` gives the number of elements
- Objects are passed **by reference**, not by value
- Destructuring: `const { name, hp } = hero;`
- Spread copies: `const copy = [...arr]` or `const copy = { ...obj }`

---
*When you're done, move on to `module_02`.*

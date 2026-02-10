# Module 00 — JavaScript Basics

## Objectives

In this module you will learn:

- How to write and run your first JavaScript program
- Output with `console.log()`
- Variables with `let`, `const`, and `var`
- Data types: string, number, boolean, undefined, null
- Operators: arithmetic, comparison, logical
- Conditionals: `if/else if/else` and the ternary operator

## Prerequisites

- Node.js installed (`node --version`)
- A text editor (VS Code recommended)
- A terminal

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Hello World + console.log | ⭐ |
| `ex01` | Variables: let, const, var | ⭐ |
| `ex02` | Types + Operators | ⭐⭐ |
| `ex03` | Conditionals + Ternary | ⭐⭐ |

## Rules

- All files run with: `node main.js`
- Use `const` by default, `let` when you need to reassign
- Never use `var` (you'll learn why in ex01)
- Use strict equality `===` (never `==`)
- Variable names in `camelCase`

## How to Run
```bash
cd ex00/
node main.js
```

## Tips

- `typeof` shows the type of any value: `typeof 42` → `"number"`
- `console.log()` can take multiple arguments: `console.log("HP:", 100)`
- JavaScript is **dynamically typed** — variables can change type (but don't!)
- Template literals use backticks: `` `Hello, ${name}!` ``
- Semicolons are optional but recommended for clarity

---
*When you're done with all exercises, move on to `module_01`.*

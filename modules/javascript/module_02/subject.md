# Module 02 — Functions & Async Programming

## Objectives

In this module you will learn:

- Functions: declarations, expressions, and arrow functions
- Callbacks: passing functions as arguments
- Promises: handling async operations with `.then()` and `.catch()`
- `async/await`: modern clean async syntax

## Prerequisites

- Completed `module_00` and `module_01`
- Comfortable with arrays, objects, and loops

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Functions & Arrow Functions | ⭐⭐ |
| `ex01` | Callbacks | ⭐⭐⭐ |
| `ex02` | Promises | ⭐⭐⭐ |
| `ex03` | async/await | ⭐⭐⭐ |

## Rules

- All files run with: `node main.js`
- Use arrow functions unless you need `this` context
- Always handle errors in async code (`.catch()` or `try/catch`)
- No external libraries

## The Event Loop — Why Async Matters

JavaScript is **single-threaded** — it can only do one thing at a time.
But it uses an **event loop** to handle async operations without blocking:

```
┌─────────────────────────────┐
│         Call Stack           │  ← Runs your code, one function at a time
├─────────────────────────────┤
│        Event Loop            │  ← Checks: "Is the stack empty? Any callbacks waiting?"
├─────────────────────────────┤
│      Callback Queue          │  ← Completed async operations wait here
├─────────────────────────────┤
│     Web APIs / Node APIs     │  ← setTimeout, fetch, file I/O run here (off-thread)
└─────────────────────────────┘
```

This is why `setTimeout(() => console.log("second"), 0)` prints AFTER
`console.log("first")` — even with 0ms delay!

## How to Run
```bash
cd ex00/
node main.js
```

## Tips

- Arrow functions: `const fn = (x) => x * 2;`
- Callbacks are just functions passed to other functions
- Promises represent a value that may not exist yet
- `async/await` is syntactic sugar over Promises
- Always use `try/catch` with `await`

---
*When you're done, move on to `module_03`.*

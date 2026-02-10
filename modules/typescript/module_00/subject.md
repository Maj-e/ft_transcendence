# Module 00 — Type Basics

## Objectives

In this module you will learn:

- How to add type annotations to variables
- Primitive types: `string`, `number`, `boolean`
- Arrays and tuples
- Interfaces: defining object shapes
- Type aliases and union types

## Prerequisites

- Completed **JavaScript modules 00–03**
- TypeScript installed (`tsc --version`)
- `tsx` or `ts-node` installed for running `.ts` files

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Type Annotations: string, number, boolean | ⭐ |
| `ex01` | Arrays and Tuples | ⭐ |
| `ex02` | Interfaces | ⭐⭐ |
| `ex03` | Type Aliases + Union Types | ⭐⭐ |

## Rules

- All files are `.ts` — TypeScript, not JavaScript
- Run with: `npx tsx main.ts` (or `tsc main.ts && node main.js`)
- Use `const` by default, `let` when reassignment is needed
- **Always** add explicit type annotations (even when TS could infer them)
- Variable names in `camelCase`, types/interfaces in `PascalCase`

## How to Run
```bash
cd ex00/
npx tsx main.ts
```

## Tips

- TypeScript adds types **on top of** JavaScript — all JS syntax still works
- A type annotation goes after the variable name: `let hp: number = 100;`
- If the type is wrong, `tsc` will show an error **before** the code runs
- You can hover over variables in VS Code to see their inferred types
- The `: type` syntax is read as "is of type" → `let name: string` = "name is of type string"

## Key Difference from JavaScript

```javascript
// JavaScript — no safety
let hp = 100;
hp = "full";  // No error, but your game logic is now broken

// TypeScript — compile-time safety
let hp: number = 100;
hp = "full";  // ❌ ERROR: Type 'string' is not assignable to type 'number'
```

---
*When you're done with all exercises, move on to `module_01`.*

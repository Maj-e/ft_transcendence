# Module 01 — Advanced Types

## Objectives

In this module you will learn:

- Optional and readonly properties
- Generics: writing code that works with any type
- Enums: named sets of constants
- Type narrowing and type guards

## Prerequisites

- Completed **Module 00 — Type Basics**
- Comfortable with interfaces, type aliases, and union types

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Optional + Readonly Properties | ⭐⭐ |
| `ex01` | Generics | ⭐⭐ |
| `ex02` | Enums | ⭐⭐ |
| `ex03` | Type Narrowing + Type Guards | ⭐⭐⭐ |

## Rules

- Run with: `npx tsx main.ts`
- Use `readonly` for properties that should never change after creation
- Use `?` for optional properties — not `| undefined` (unless you have a reason)
- Generic type parameters use single uppercase letters by convention: `T`, `U`, `K`, `V`

## How to Run
```bash
cd ex00/
npx tsx main.ts
```

## Tips

- `readonly` is a compile-time check — it doesn't exist at runtime
- Optional properties (`?`) mean the property can be `undefined` or missing entirely
- Generics let you write ONE function/class that works with MANY types
- Type guards are runtime checks that help TypeScript narrow union types
- Enums compile to real JavaScript objects — they exist at runtime

## Key Concept: Compile-Time vs Runtime

TypeScript types are **erased** at compile time. They don't exist in the JavaScript
output. This means:
- `interface`, `type`, `readonly`, `?` → gone at runtime
- `enum`, `class` → survive into runtime
- Type guards use **runtime** checks to give **compile-time** guarantees

---
*When you're done with all exercises, move on to `module_02`.*

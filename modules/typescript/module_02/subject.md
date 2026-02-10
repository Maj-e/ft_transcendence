# Module 02 — Classes & Functions

## Objectives

In this module you will learn:

- Typed functions with parameter types, return types, and overloads
- Classes with access modifiers: `public`, `private`, `protected`
- Abstract classes: blueprints that can't be instantiated
- Utility types: `Pick`, `Omit`, `Partial`, `Record`, `Required`

## Prerequisites

- Completed **Module 00** and **Module 01**
- Comfortable with interfaces, generics, and enums

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Typed Functions + Overloads | ⭐⭐ |
| `ex01` | Classes with Access Modifiers | ⭐⭐⭐ |
| `ex02` | Abstract Classes | ⭐⭐⭐ |
| `ex03` | Utility Types | ⭐⭐⭐ |

## Rules

- Run with: `npx tsx main.ts`
- Always annotate function parameters AND return types
- Use `private` for internal state, `public` for the API, `protected` for subclasses
- Abstract classes use the `abstract` keyword — they CANNOT be instantiated
- Utility types transform existing types — don't redefine what already exists

## How to Run
```bash
cd ex00/
npx tsx main.ts
```

## Tips

- TypeScript functions can have **overload signatures**: multiple call signatures
  for one implementation
- `private` members are only accessible inside the class — not even subclasses
- `protected` members are accessible in the class AND its subclasses
- Abstract methods have no implementation — subclasses MUST implement them
- Utility types save massive amounts of boilerplate — learn them well

## Key Concept: TypeScript vs JavaScript Classes

TypeScript adds to JS classes:
- **Type annotations** on properties and methods
- **Access modifiers** (`public`/`private`/`protected`)
- **Abstract classes and methods**
- **Parameter properties** (shorthand constructor assignment)
- **Interfaces implemented by classes** (`class X implements Y`)

All of this is erased at compile time — the JavaScript output is normal classes.

---
*When you're done with all exercises, move on to `module_03`.*

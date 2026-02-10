# Module 03 — Real Project Patterns

## Objectives

In this module you will apply everything you've learned to **real project patterns**
— the same patterns used in ft_transcendence:

- Defining game types like the project's `shared/types.ts`
- Building a generic game engine with typed state management
- Creating a type-safe event emitter (used for WebSocket events)
- Building a complete mini `types.ts` + `GameEngine.ts` like the real project

## Prerequisites

- Completed **Modules 00, 01, and 02**
- Comfortable with interfaces, generics, enums, classes, and utility types
- Understanding of the project structure (read the main README)

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Game Types: Position, Weapon, GamePlayer | ⭐⭐⭐ |
| `ex01` | Generic Game Engine with State Management | ⭐⭐⭐ |
| `ex02` | Type-Safe Event Emitter | ⭐⭐⭐⭐ |
| `ex03` | Mini types.ts + GameEngine.ts (Capstone) | ⭐⭐⭐⭐ |

## Rules

- Run with: `npx tsx main.ts`
- Export types that would be shared (use `export` keyword)
- Follow the project conventions: PascalCase for types, camelCase for variables
- Reference the actual project files when designing your types
- These exercises prepare you to work on the REAL codebase

## How to Run
```bash
cd ex00/
npx tsx main.ts
```

## Tips

- Look at `shared/types.ts` for real type definitions
- Look at `backend/game-logic/data/` for real game data shapes
- Look at `backend/gateway/src/` for real service patterns
- The event emitter pattern is used for WebSocket communication
- The state management pattern is used in the game engine

## What You're Building Toward

After this module, you'll be ready to:
- Read and modify the project's TypeScript code
- Add new types to `shared/types.ts`
- Create new API endpoints in the gateway
- Work on the frontend React components
- Understand the game engine's type system

---
*This is the final module. After completing it, you're ready for the real project!*

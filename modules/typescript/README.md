# ⚔️ TypeScript Learning Path — 42 Style

## What is TypeScript?

TypeScript is a **typed superset of JavaScript** created by Microsoft in **2012**.
Every valid JavaScript program is also valid TypeScript — but TypeScript adds
**static type annotations** that catch bugs **at compile time**, before your code
ever runs.

Think of it this way: JavaScript is a sword with no guard — powerful but dangerous.
TypeScript adds the guard — same blade, but now your hand is protected.

### Brief History

| Year | Milestone |
|------|-----------|
| 2012 | Microsoft releases TypeScript 0.8 |
| 2014 | TypeScript 1.0 — first stable release |
| 2016 | TypeScript 2.0 — strict null checks, control flow analysis |
| 2020 | TypeScript 4.0 — variadic tuple types, labeled tuples |
| 2023 | TypeScript 5.0 — decorators, `const` type parameters |
| 2024+ | TypeScript 5.x — continued evolution |

### Why TypeScript Exists

JavaScript has **no types at compile time**. This causes bugs like:

```javascript
// JavaScript — no errors until runtime 💥
function damage(player, amount) {
  player.hp -= amout;  // typo! 'amout' instead of 'amount'
}
// This runs fine but does nothing — hp becomes NaN
```

```typescript
// TypeScript — caught immediately at compile time ✅
function damage(player: { hp: number }, amount: number): void {
  player.hp -= amout;  // ❌ ERROR: Cannot find name 'amout'. Did you mean 'amount'?
}
```

TypeScript saves you from:
- **Typos** in variable/property names
- **Wrong argument types** passed to functions
- **Missing properties** on objects
- **Null/undefined** access errors
- **Wrong return types** from functions

## How to Compile

TypeScript files (`.ts`) must be **compiled** to JavaScript (`.js`) before they run:

```bash
# Install TypeScript globally
npm install -g typescript

# Compile a single file
tsc main.ts          # → creates main.js

# Run the compiled file
node main.js

# Compile and run in one step (using ts-node)
npx ts-node main.ts

# Or use tsx (faster, no config needed)
npx tsx main.ts
```

### The `tsconfig.json` File

Every TypeScript project has a `tsconfig.json` that configures the compiler:

```json
{
  "compilerOptions": {
    "target": "ES2020",        // What JS version to output
    "module": "commonjs",      // Module system (commonjs for Node)
    "strict": true,            // Enable ALL strict checks
    "esModuleInterop": true,   // Better import compatibility
    "outDir": "./dist"         // Where compiled JS goes
  },
  "include": ["src"]           // Which files to compile
}
```

The `strict: true` flag enables all strictness checks — this is what makes TypeScript
truly powerful. The project uses strict mode everywhere.

## TypeScript in ft_transcendence

TypeScript is the **dominant language** in this project. Here's where it lives:

### 🖥️ Frontend (`frontend/src/`)
ALL frontend code is TypeScript with React (`.tsx` files):
- `App.tsx` — Main application component
- `pages/` — Game, Landing, Monitor pages
- `components/` — Reusable UI components
- `lib/api.ts` — API client functions
- `lib/socket.ts` — WebSocket connection

Uses `tsconfig.app.json` with:
- `"strict": true` — full type safety
- `"jsx": "react-jsx"` — JSX support
- `"noUnusedLocals": true` — no dead code

### 🔗 Backend Services (`backend/`)
ALL backend microservices are TypeScript:
- **Gateway** (`backend/gateway/`) — API gateway, routing
- **Health** (`backend/services/health/`) — Health monitoring
- **Monitor** (`backend/services/monitor/`) — Service monitoring

Each has its own `tsconfig.json` with `"strict": true`.

### 📦 Shared Types (`shared/types.ts`)
The `types.ts` file defines **ALL game types** shared between frontend and backend:
- `Usuario` — User interface with id, email, nombre, rol
- `RolUsuario` — Enum for user roles (ADMIN, JUGADOR, INVITADO)
- `LoginDTO` — Login data transfer object
- `RespuestaAuth` — Authentication response

In the game logic, types like `Position`, `GamePlayer`, `Spell`, `Weapon` define
the entire game data model.

## Prerequisites

Before starting this module, you **must** have completed the **JavaScript modules
(module_00 through module_03)**. TypeScript builds directly on JS — you need to
understand variables, functions, arrays, objects, classes, and async patterns first.

## Module Overview

| Module | Topic | What You'll Learn |
|--------|-------|-------------------|
| `module_00` | Type Basics | Annotations, arrays, tuples, interfaces, unions |
| `module_01` | Advanced Types | Optional, readonly, generics, enums, type guards |
| `module_02` | Classes & Functions | Typed functions, access modifiers, abstract classes, utility types |
| `module_03` | Real Project Patterns | Game types, state management, event emitters, full mini-project |

## How to Run Exercises

```bash
# Option 1: Compile then run
tsc main.ts && node main.js

# Option 2: Use tsx (recommended — no config needed)
npx tsx main.ts

# Option 3: Use ts-node
npx ts-node main.ts
```

> **Tip**: Install `tsx` globally for convenience:
> ```bash
> npm install -g tsx
> tsx main.ts
> ```

## Key Concepts You'll Master

| Concept | What It Means |
|---------|---------------|
| **Static Typing** | Types checked at compile time, not runtime |
| **Type Inference** | TS guesses types when you don't write them |
| **Interfaces** | Contracts that define object shapes |
| **Generics** | Types that work with ANY type (like templates) |
| **Union Types** | A value can be one of several types: `string \| number` |
| **Type Guards** | Runtime checks that narrow types |
| **Enums** | Named constants: `enum Direction { Up, Down }` |
| **Utility Types** | Built-in type transformers: `Partial<T>`, `Pick<T, K>` |

## Resources

| Resource | Link |
|----------|------|
| Official Docs | [typescriptlang.org](https://www.typescriptlang.org/) |
| TS Playground | [typescriptlang.org/play](https://www.typescriptlang.org/play) |
| Matt Pocock (YouTube) | [youtube.com/@mattpocockuk](https://www.youtube.com/@mattpocockuk) |
| Type Challenges | [github.com/type-challenges](https://github.com/type-challenges/type-challenges) |
| TS Handbook | [typescriptlang.org/docs/handbook](https://www.typescriptlang.org/docs/handbook/) |

## Install

```bash
# Install TypeScript compiler
npm install -g typescript

# Install tsx runner (recommended for exercises)
npm install -g tsx

# Verify installation
tsc --version
tsx --version
```

---

*Begin your quest with `module_00` — the path from JavaScript warrior to TypeScript paladin starts here.*

# Module 03 — Classes & ES Modules

## Objectives

In this module you will learn:

- Classes: constructor, methods, properties, `this`
- Inheritance: `extends`, `super`, method overriding
- ES Modules: `import`, `export`, named vs default exports
- Build a mini game engine class mirroring the real `backend/game-logic/` code

## Prerequisites

- Completed `module_00`, `module_01`, and `module_02`
- Comfortable with functions, objects, and async/await

## Exercises

| Exercise | Topic | Difficulty |
|----------|-------|------------|
| `ex00` | Classes: constructor, methods, this | ⭐⭐ |
| `ex01` | Inheritance: extends, super | ⭐⭐⭐ |
| `ex02` | ES Modules: import / export | ⭐⭐⭐ |
| `ex03` | Build a Game Engine Class | ⭐⭐⭐⭐ |

## Rules

- All files run with: `node main.js`
- For `ex02` and `ex03`, add `"type": "module"` to a `package.json` or use `.mjs` extension
- Use `#privateField` syntax for private properties when appropriate
- Class names in `PascalCase`, methods in `camelCase`

## The Connection to ft_transcendence

The `backend/game-logic/` folder uses classes extensively:

```javascript
// From the REAL project code:
export class Game {
    constructor(map) {
        this.players = [];
        this.maxId = 0;
        this.map = map;
    }
    addPlayer(name, type) { ... }
    movePlayer(playerId, targetPosition) { ... }
}

export class Player {
    constructor(id, name, initialPosition, type = 'fighter') {
        this.id = id;
        this.name = name;
        this.position = initialPosition;
        this.class = new Fighter(); // Based on type
    }
}
```

By the end of this module, you'll understand every line of this code.

## How to Run
```bash
cd ex00/
node main.js
```

---
*This is the final module. After completing it, you're ready to read and contribute
to the `backend/game-logic/` codebase!*

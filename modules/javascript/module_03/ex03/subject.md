# Exercise 03 — Build a Game Engine (Capstone)

## 📜 Quest

This is it — the final challenge. You'll build a **mini game engine** inspired by the
real `backend/game-logic/` code in ft_transcendence. You'll create `Player`, `Game`,
and character class files, wire them together with ES Modules, and simulate a combat
encounter.

This exercise mirrors **real production code** from the project:

```javascript
// The REAL Game class (backend/game-logic/srcs/classes/game.js)
export class Game {
    constructor(map) {
        this.players = [];
        this.maxId = 0;
        this.map = map;
    }
    addPlayer(name, type) { ... }
    movePlayer(playerId, targetPosition) { ... }
}
```

## 🎯 Objective

Build a multi-file game engine with classes, inheritance, and ES Modules.

## File Structure
```
ex03/
├── package.json
├── main.js                 (entry point — runs the game)
├── classes/
│   ├── game.js             (Game class)
│   └── player.js           (Player class)
├── characterClasses/
│   ├── fighter.js           (Fighter class)
│   └── mage.js             (Mage class)
└── solution/
    ├── package.json
    ├── main.js
    ├── classes/
    │   ├── game.js
    │   └── player.js
    └── characterClasses/
        ├── fighter.js
        └── mage.js
```

## Expected Output
```
=== Game Engine v1.0 ===
--- Creating Game ---
Game created with 5x5 map
--- Adding Players ---
Added: Aldric (Fighter) at position (2,3) — HP: 120, ATK: 18, DEF: 14
Added: Luna (Mage) at position (0,1) — HP: 80, ATK: 12, DEF: 6, MP: 100
--- Game State ---
Players in game: 2
Player 0: Aldric at (2,3)
Player 1: Luna at (0,1)
--- Movement ---
Aldric moves to (3,3) — Action Points: 1
Aldric moves to (4,3) — Action Points: 0
Aldric can't move — no action points!
--- New Turn ---
Action points reset!
Aldric AP: 2 | Luna AP: 2
--- Combat ---
Aldric attacks Luna!
Attack: 18 - 6 defense = 12 damage
Luna HP: 68/80
Luna casts Fireball on Aldric!
Fireball: 36 magic damage - 14 defense = 22 damage (Cost: 25 MP)
Aldric HP: 98/120 | Luna MP: 75/100
--- Special Abilities ---
Aldric: Shield Wall! Defense doubled to 28 for this turn
Luna: Fireball! 36 magic damage (MP: 75 → 50)
--- Final State ---
Aldric — HP: 98/120, AP: 2, DEF: 28 (buffed)
Luna — HP: 68/80, AP: 2, MP: 50/100
=== Game Over ===
```

## 📝 Instructions

### `characterClasses/fighter.js`
- Named export: `Fighter` class
- Properties: `hp: 120`, `attack: 18`, `defense: 14`, `className: "Fighter"`
- Method: `specialAbility()` — "Shield Wall" doubles defense, returns description

### `characterClasses/mage.js`
- Named export: `Mage` class
- Properties: `hp: 80`, `attack: 12`, `defense: 6`, `mp: 100`, `maxMp: 100`, `className: "Mage"`
- Method: `specialAbility()` — "Fireball" costs 25 MP, deals `attack * 3` damage
- Method: `castSpell(target)` — applies fireball damage considering defense

### `classes/player.js`
- Named export: `Player` class
- `constructor(id, name, position, type)` — creates Fighter or Mage based on type
- Properties: `id`, `name`, `position`, `actionPoints: 2`, `defaultActionPoints: 2`
- Imports `Fighter` and `Mage`

### `classes/game.js`
- Named export: `Game` class
- `constructor(mapSize)` — creates a `mapSize x mapSize` grid (2D array of 0s)
- `addPlayer(name, type)` — creates player at random position, increments maxId
- `movePlayer(playerId, targetPosition)` — moves if valid and has AP
- `newTurn()` — resets all players' action points
- `attack(attackerId, targetId)` — basic attack with defense reduction

### `main.js`
- Import `Game` class
- Create game, add players, move, attack, use specials, print final state

## 💡 Hints

- Look at the real code in `backend/game-logic/srcs/classes/` for reference
- Random position: `{ x: Math.floor(Math.random() * mapSize), y: ... }`
- 2D map: `Array.from({ length: size }, () => Array(size).fill(0))`

## How to Run
```bash
node main.js
```

# Exercise 03 — The Grand Blueprint (Capstone)

## 📜 Quest

This is your **capstone exercise** — you'll build a **mini version** of the real
project's type system and game engine, combining everything from all four modules.

In the real ft_transcendence project:
- `shared/types.ts` defines ALL shared types
- `backend/game-logic/srcs/classes/` contains the game engine classes
- `backend/game-logic/data/` contains game data (weapons, spells, talents)
- Types flow from shared definitions → backend services → frontend components

You'll create two files:
1. **`types.ts`** — Complete game type definitions (like `shared/types.ts`)
2. **`main.ts`** — A `GameEngine` class that uses those types (like the real engine)

## 🎯 Objective

Build a working mini-game with a full type system and engine, simulating a 1v1
turn-based RPG battle.

## Expected Output
```
╔══════════════════════════════════════╗
║     ⚔️  ARENA OF TYPESCRIPT  ⚔️      ║
╠══════════════════════════════════════╣

=== GAME SETUP ===
Game ID: GAME-001
Map: Arena of the Fallen (10x10)

[JOIN] Aldric the Fighter enters the arena!
  HP: 30/30 | MP: 5/5 | AP: 6 | AC: 14
  Weapon: One-Handed Sword (melee, range: 1)
  Position: (2, 2) facing south

[JOIN] Lyra the Mage enters the arena!
  HP: 20/20 | MP: 15/15 | AP: 4 | AC: 10
  Weapon: Staff (melee, range: 1)
  Spells: Fireball, Lightning Bolt, Heal
  Position: (7, 7) facing north

=== BATTLE START ===
Phase: battle
Turn order: Aldric, Lyra

══════ TURN 1: Aldric ══════
AP: 6/6 | HP: 30/30 | MP: 5/5
[MOVE] Aldric moves (2,2) → (3,3) (Cost: 1 AP)
[MOVE] Aldric moves (3,3) → (4,4) (Cost: 1 AP)
[MOVE] Aldric moves (4,4) → (5,5) (Cost: 1 AP)
AP remaining: 3/6
[END TURN] Aldric ends turn

══════ TURN 2: Lyra ══════
AP: 4/4 | HP: 20/20 | MP: 15/15
[MOVE] Lyra moves (7,7) → (6,6) (Cost: 1 AP)
[CAST] Lyra casts Fireball! (Cost: 3 MP, 2 AP)
  → Aldric takes 12 fire damage! HP: 30 → 18
AP remaining: 1/4
[END TURN] Lyra ends turn

══════ TURN 3: Aldric ══════
AP: 6/6 | HP: 18/30 | MP: 5/5
[MOVE] Aldric moves (5,5) → (6,6) (Cost: 1 AP)
[ATTACK] Aldric swings One-Handed Sword at Lyra!
  → Hit! Lyra takes 8 physical damage! HP: 20 → 12
  (Cost: 2 AP)
AP remaining: 3/6
[ATTACK] Aldric swings One-Handed Sword at Lyra!
  → Hit! Lyra takes 10 physical damage! HP: 12 → 2
  (Cost: 2 AP)
AP remaining: 1/6
[END TURN] Aldric ends turn

══════ TURN 4: Lyra ══════
AP: 4/4 | HP: 2/20 | MP: 12/15
[CAST] Lyra casts Heal! (Cost: 4 MP, 2 AP)
  → Lyra restores 8 HP! HP: 2 → 10
[CAST] Lyra casts Lightning Bolt! (Cost: 3 MP, 2 AP)
  → Aldric takes 6 lightning damage! HP: 18 → 12
AP remaining: 0/4
[END TURN] Lyra ends turn

══════ TURN 5: Aldric ══════
AP: 6/6 | HP: 12/30 | MP: 5/5
[ATTACK] Aldric swings One-Handed Sword at Lyra!
  → Hit! Lyra takes 11 physical damage! HP: 10 → 0
  (Cost: 2 AP)

💀 Lyra has been defeated!

╔══════════════════════════════════════╗
║          🏆 GAME OVER 🏆             ║
║   Winner: Aldric the Fighter         ║
║   Turns: 5 | Duration: 5 rounds      ║
╚══════════════════════════════════════╝

=== FINAL STATS ===
Aldric: HP 12/30, MP 5/5 — WINNER
Lyra: HP 0/20, MP 5/15 — DEFEATED
```

## 📝 Instructions

### Part 1 — `types.ts` (create this file alongside main.ts)

Define and **export** all types needed by the game engine:

```typescript
// Enums
export enum GamePhase { ... }
export enum DamageType { ... }
export enum SpellSchool { ... }

// Core types
export type Direction = "north" | "south" | "east" | "west";
export interface Position { x: number; y: number; facing: Direction; }

// Weapon & Spell types
export interface Weapon { ... }
export interface Spell { ... }
export interface Buff { ... }

// Character types
export type CharacterClass = "fighter" | "mage" | "ranger" | "rogue";
export interface GamePlayer { ... }  // Complete player state

// Game state
export interface GameMap { name: string; width: number; height: number; }
export interface GameState { ... }

// Action types (discriminated union)
export type GameAction = MoveAction | AttackAction | CastAction | EndTurnAction;
```

### Part 2 — `main.ts`

Build the `GameEngine` class:
- Constructor creates a new game with a map
- `addPlayer(config: PlayerConfig): void`
- `startBattle(): void`
- `executeAction(action: GameAction): void` — handles all action types
- Private helpers: `move()`, `attack()`, `cast()`, `endTurn()`
- `private rollDamage(min: number, max: number): number`
- Win condition checking

### Part 3 — Run the simulation

Simulate the battle shown in the expected output.

## 💡 Hints

- Import types in main.ts: `import { GamePlayer, Spell, ... } from "./types";`
- Use `Math.floor(Math.random() * (max - min + 1)) + min` for damage rolls
  (or hardcode values to match the expected output)
- Keep AP tracking per turn — reset at turn start
- Movement costs 1 AP, attacks cost 2 AP, spells cost their AP value
- Distance check for attacks: `Math.abs(dx) <= range && Math.abs(dy) <= range`

## 🔗 Project Connection

This exercise mirrors the real project structure:
- Your `types.ts` → project's `shared/types.ts`
- Your `GameEngine` → project's `backend/game-logic/srcs/classes/Game.js`
- Your `GameAction` → project's WebSocket event payloads
- Your `GamePlayer` → project's `Player` class state

## How to Run
```bash
npx tsx main.ts
```

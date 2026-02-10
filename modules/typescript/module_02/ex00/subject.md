# Exercise 00 — The Spellbook of Functions

## 📜 Quest

In JavaScript, functions have no type safety — any argument goes, any return is fine.
In TypeScript, every function declares its **parameter types** and **return type**:

```typescript
function heal(target: string, amount: number): string {
  return `${target} heals for ${amount} HP`;
}
```

**Function overloads** let you define multiple signatures for a single function:
```typescript
function damage(target: string, amount: number): string;
function damage(target: string, amount: number, critical: boolean): string;
function damage(target: string, amount: number, critical?: boolean): string {
  // implementation
}
```

## 🎯 Objective

Write typed functions with explicit signatures, optional parameters, and overloads.

## Expected Output
```
=== Basic Typed Functions ===
Aldric attacks Goblin for 25 damage → Goblin HP: 5/30
Lyra heals Aldric for 20 HP → Aldric HP: 120/120 (overheal!)
Theron rolls 4d6: 14 (rolls: 3, 4, 5, 2)
=== Arrow Functions ===
Goblin is dead: true
Dragon is dead: false
Aldric has 2500 XP → Level 5
Lyra has 800 XP → Level 2
=== Function Overloads ===
Single target: Aldric deals 25 physical damage to Goblin
AOE attack: Lyra deals 15 fire damage to Goblin, Skeleton, Zombie
=== Callback Functions ===
Processing party...
  [1] Aldric (Level 10) — TANK
  [2] Lyra (Level 8) — DPS
  [3] Theron (Level 12) — HEALER
Party HP total: 300
=== Rest Parameters ===
Battle cry: For glory! And honor! And the realm!
Loot collected: Sword, Shield, Potion, Gold (4 items)
```

## 📝 Instructions

1. Write `attack(attacker: string, target: string, damage: number, targetMaxHp: number, targetCurrentHp: number): string`
   - Returns formatted string, clamp HP to 0 minimum
2. Write `heal(healer: string, target: string, amount: number, currentHp: number, maxHp: number): string`
   - Cap at maxHp, note if overheal
3. Write `rollDice(count: number, sides: number): { total: number; rolls: number[] }`
   - Generate random rolls (use fixed seed values for output matching — just hardcode rolls for this exercise)
4. Write arrow functions:
   - `isDead: (hp: number) => boolean`
   - `calculateLevel: (xp: number) => number` (every 500 XP = 1 level, minimum 1)
5. Write an **overloaded** function `dealDamage`:
   - Signature 1: `(attacker: string, damage: number, damageType: string, target: string): string`
   - Signature 2: `(attacker: string, damage: number, damageType: string, targets: string[]): string`
6. Write a function that takes a **callback**: `processParty(members: {name: string; level: number; role: string}[], formatter: (member, index) => string): void`
7. Write a function with **rest parameters**: `battleCry(...words: string[]): string` and `collectLoot(...items: string[]): string`

## 💡 Hints

- Return type goes after the `()`: `function f(): string`
- Optional params use `?`: `function f(x: number, y?: number)`
- Overloads: write signatures first, then ONE implementation that handles all cases
- Use `Array.isArray()` to check if a parameter is an array (for the overload)
- Rest params: `...args: string[]` collects all remaining arguments

## How to Run
```bash
npx tsx main.ts
```

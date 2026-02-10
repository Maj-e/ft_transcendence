# Exercise 02 — The Hero Interface

## 📜 Quest

An **interface** is a contract — it defines the exact shape an object must have.
Think of it as a blueprint for a character sheet: every hero MUST have a name, class,
level, HP, and MP. No exceptions.

```typescript
interface Hero {
  name: string;
  level: number;
  hp: number;
}

const warrior: Hero = { name: "Aldric", level: 5, hp: 100 };
// If you forget 'hp', TypeScript yells at compile time
```

## 🎯 Objective

Define interfaces for game entities and create objects that conform to them.

## Expected Output
```
=== Hero ===
Aldric the Brave [Paladin] Lv.5
HP: 120/120 | MP: 40/40
STR: 18 | DEX: 12 | INT: 10
=== Weapon ===
Flamebrand (melee) — Damage: 8-16, Range: 1
Two-handed: false
=== Spell ===
Fireball [fire] — Cost: 3 MP, 2 AP
Cooldown: 3 turns
Target: area
Deal 5 magic damage to target and nearby enemies.
=== Quest ===
Slay the Dragon Lord
Reward: 5000 gold, 2500 XP
Status: active
Objectives: Enter the dragon's lair, Defeat the Dragon Lord, Claim the treasure
```

## 📝 Instructions

1. Define a `Stats` interface with: `str`, `dex`, `int` (all `number`)
2. Define a `Hero` interface with: `name: string`, `class: string`, `level: number`,
   `hp: number`, `maxHp: number`, `mp: number`, `maxMp: number`, `stats: Stats`
3. Define a `Weapon` interface with: `name: string`, `type: string`, `minDamage: number`,
   `maxDamage: number`, `range: number`, `twoHanded: boolean`
4. Define a `Spell` interface with: `name: string`, `school: string`, `costMP: number`,
   `costAP: number`, `cooldown: number`, `target: string`, `description: string`
5. Define a `Quest` interface with: `title: string`, `reward: { gold: number; xp: number }`,
   `status: string`, `objectives: string[]`
6. Create one object for each interface and print as shown

## 💡 Hints

- Interfaces can have nested objects: `reward: { gold: number; xp: number }`
- Interfaces can have arrays: `objectives: string[]`
- The interface name is the type: `const hero: Hero = { ... }`
- You can nest interfaces: `stats: Stats` inside `Hero`

## 🔗 Project Connection

The project's `shared/types.ts` defines interfaces just like this:
```typescript
export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
}
```
The game data files (`spells.json`, `weapons.json`) follow the exact same shapes.

## How to Run
```bash
npx tsx main.ts
```
